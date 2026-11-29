import { Connection, PublicKey, type ParsedAccountData } from '@solana/web3.js';
import type { Config } from './config';
import { DANGEROUS_EXTENSIONS, LAMPORTS_PER_SOL, WSOL_MINT } from './constants';
import type { Jupiter, Quote } from './jupiter';
import type { DetectedToken } from './radar';

export interface TokenMetrics {
  tokenProgram?: string;
  decimals?: number;
  top10Pct?: number;
  maxHolderPct?: number;
  /** Share of supply in program-owned accounts (pools, bonding curves, lockers) */
  programHeldPct?: number;
  holders?: number;
  devPct?: number;
  priceImpactPct?: number;
  roundTripLossPct?: number;
  route?: string[];
}

export interface ShieldResult {
  pass: boolean;
  /** Why it failed (empty when it passed) */
  reasons: string[];
  metrics: TokenMetrics;
  /** The buy quote we already fetched, reused by the trader to save an API call */
  buyQuote?: Quote;
}

// ── Pure checks (unit-tested) ─────────────────────────────────────────────

interface MintInfo {
  mintAuthority: string | null;
  freezeAuthority: string | null;
  supply: string;
  decimals: number;
  extensions?: { extension: string; state?: Record<string, unknown> }[];
}

/** Checks on the mint account itself: who can print, freeze, or tax the token. */
export function checkMint(info: MintInfo, cfg: Config): string[] {
  const reasons: string[] = [];
  if (cfg.requireMintRevoked && info.mintAuthority) reasons.push('mint-authority-active');
  if (cfg.requireFreezeRevoked && info.freezeAuthority) reasons.push('freeze-authority-active');

  for (const ext of info.extensions ?? []) {
    if (DANGEROUS_EXTENSIONS.has(ext.extension)) reasons.push(`token2022-${ext.extension}`);
    if (ext.extension === 'transferFeeConfig') {
      const s = ext.state ?? {};
      const bps = [s.newerTransferFee, s.olderTransferFee].map(
        (f) => Number((f as { transferFeeBasisPoints?: number } | undefined)?.transferFeeBasisPoints ?? 0),
      );
      // A fee now, or an authority that can add one later
      if (bps.some((b) => b > 0) || s.transferFeeConfigAuthority) reasons.push('token2022-transfer-fee');
    }
  }
  return reasons;
}

export interface HolderAccount {
  /** Raw token amount */
  amount: bigint;
  /** Wallet that owns the token account; null if unknown */
  owner: string | null;
}

/**
 * Concentration among normal wallets. Accounts owned by programs (pools,
 * bonding curves, lockers) are not people, so they are counted separately.
 * A normal wallet's address is "on the ed25519 curve"; program-derived
 * addresses (PDAs) are deliberately off it.
 */
export function holderStats(accounts: HolderAccount[], supply: bigint, isProgramOwned: (owner: string) => boolean) {
  const byOwner = new Map<string, bigint>();
  let programHeld = 0n;
  for (const a of accounts) {
    if (a.amount <= 0n) continue;
    if (!a.owner || isProgramOwned(a.owner)) {
      programHeld += a.amount;
      continue;
    }
    byOwner.set(a.owner, (byOwner.get(a.owner) ?? 0n) + a.amount);
  }
  const people = [...byOwner.values()].sort((x, y) => (y > x ? 1 : y < x ? -1 : 0));
  const pct = (v: bigint) => (supply > 0n ? Number((v * 1_000_000n) / supply) / 10_000 : 0);
  return {
    top10Pct: pct(people.slice(0, 10).reduce((s, v) => s + v, 0n)),
    maxHolderPct: pct(people[0] ?? 0n),
    programHeldPct: pct(programHeld),
    holders: people.length,
  };
}

export function isOffCurve(owner: string): boolean {
  try {
    return !PublicKey.isOnCurve(new PublicKey(owner).toBytes());
  } catch {
    return true;
  }
}

// ── The full shield (needs network) ───────────────────────────────────────

export async function runShield(
  conn: Connection,
  jup: Jupiter,
  cfg: Config,
  token: DetectedToken,
): Promise<ShieldResult> {
  const metrics: TokenMetrics = {};
  const fail = (...reasons: string[]): ShieldResult => ({ pass: false, reasons, metrics });
  const mintPk = new PublicKey(token.mint);

  // 1) Mint account: authorities and Token-2022 traps
  const mintAcc = await conn.getParsedAccountInfo(mintPk, 'confirmed');
  const data = mintAcc.value?.data as ParsedAccountData | undefined;
  if (!data || data.parsed?.type !== 'mint') return fail('not-a-mint');
  const info = data.parsed.info as MintInfo;
  metrics.tokenProgram = data.program;
  metrics.decimals = info.decimals;
  const mintReasons = checkMint(info, cfg);
  if (mintReasons.length) return fail(...mintReasons);
  const supply = BigInt(info.supply);
  if (supply === 0n) return fail('zero-supply');

  // 2) Who holds the supply
  const largest = await conn.getTokenLargestAccounts(mintPk, 'confirmed');
  const owners = await conn.getMultipleParsedAccounts(
    largest.value.map((a) => a.address),
    { commitment: 'confirmed' },
  );
  const accounts: HolderAccount[] = largest.value.map((a, i) => {
    const d = owners.value[i]?.data as ParsedAccountData | undefined;
    return { amount: BigInt(a.amount), owner: (d?.parsed?.info?.owner as string | undefined) ?? null };
  });
  Object.assign(metrics, holderStats(accounts, supply, isOffCurve));
  const holderReasons: string[] = [];
  if (metrics.top10Pct! > cfg.maxTop10Pct) holderReasons.push('top10-concentrated');
  if (metrics.maxHolderPct! > cfg.maxSingleHolderPct) holderReasons.push('whale-holder');
  if (metrics.holders! < cfg.minHolders) holderReasons.push('too-few-holders');
  if (holderReasons.length) return fail(...holderReasons);

  // 3) How much the creator still holds (skipped when the creator is unknown)
  if (token.creator) {
    const devAccs = await conn.getParsedTokenAccountsByOwner(new PublicKey(token.creator), { mint: mintPk }, 'confirmed');
    const devAmount = devAccs.value.reduce(
      (s, a) => s + BigInt((a.account.data.parsed?.info?.tokenAmount?.amount as string | undefined) ?? '0'),
      0n,
    );
    metrics.devPct = Number((devAmount * 1_000_000n) / supply) / 10_000;
    if (metrics.devPct > cfg.maxDevPct) return fail('dev-holds-too-much');
  }

  // 4) Can we actually buy AND sell, and at what cost?
  const size = BigInt(Math.round(cfg.tradeSizeSol * LAMPORTS_PER_SOL));
  const buy = await jup.quote(WSOL_MINT, token.mint, size);
  if (!buy.ok) return fail(`no-buy-route:${buy.reason}`);
  metrics.priceImpactPct = buy.quote.priceImpactPct;
  metrics.route = buy.quote.route;
  if (buy.quote.priceImpactPct > cfg.maxPriceImpactPct) return fail('low-liquidity');

  // Simulated round trip: buy then immediately sell. A big loss = sell tax or honeypot.
  const sell = await jup.quote(token.mint, WSOL_MINT, buy.quote.outAmount);
  if (!sell.ok) return fail(`cannot-sell:${sell.reason}`);
  metrics.roundTripLossPct = (1 - Number(sell.quote.outAmount) / Number(size)) * 100;
  if (metrics.roundTripLossPct > cfg.maxRoundTripLossPct) return fail('round-trip-loss');

  return { pass: true, reasons: [], metrics, buyQuote: buy.quote };
}
