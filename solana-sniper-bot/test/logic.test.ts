import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Keypair, PublicKey, type ParsedTransactionWithMeta } from '@solana/web3.js';
import { loadConfig, parseTakeProfit } from '../src/config';
import { WSOL_MINT } from '../src/constants';
import { parseQuote } from '../src/jupiter';
import { extractLaunch } from '../src/radar';
import { scoreToken } from '../src/score';
import { checkMint, holderStats, isOffCurve } from '../src/shield';
import { canOpen, decideExit } from '../src/strategy';

const cfg = loadConfig({});

test('config: defaults load and live mode is refused', () => {
  assert.equal(cfg.mode, 'paper');
  assert.equal(cfg.wsUrl, 'wss://api.mainnet-beta.solana.com');
  assert.throws(() => loadConfig({ MODE: 'live' }), /Only MODE=paper/);
  assert.throws(() => loadConfig({ SOURCES: 'pumpfun,nope' }), /Unknown source/);
  assert.throws(() => loadConfig({ TRADE_SIZE_SOL: 'abc' }), /must be a number/);
});

test('config: take-profit levels parse and sort', () => {
  assert.deepEqual(parseTakeProfit('100:50, 50:25'), [
    { at: 0.5, sell: 0.25 },
    { at: 1, sell: 0.5 },
  ]);
  assert.throws(() => parseTakeProfit('50'), /must look like/);
});

test('jupiter: quote parsing converts impact to percent', () => {
  const q = parseQuote({
    inAmount: '50000000',
    outAmount: '123456789012345678',
    priceImpactPct: '0.0123',
    routePlan: [{ swapInfo: { label: 'Pump.fun Amm' } }],
  });
  assert.equal(q.outAmount, 123456789012345678n);
  assert.ok(Math.abs(q.priceImpactPct - 1.23) < 1e-9);
  assert.deepEqual(q.route, ['Pump.fun Amm']);
});

test('shield: mint authority, freeze authority and Token-2022 traps', () => {
  const base = { mintAuthority: null, freezeAuthority: null, supply: '1000', decimals: 6 };
  assert.deepEqual(checkMint(base, cfg), []);
  assert.deepEqual(checkMint({ ...base, mintAuthority: 'X', freezeAuthority: 'Y' }, cfg), [
    'mint-authority-active',
    'freeze-authority-active',
  ]);
  assert.deepEqual(checkMint({ ...base, extensions: [{ extension: 'permanentDelegate' }] }, cfg), [
    'token2022-permanentDelegate',
  ]);
  const fee = (bps: number, authority: string | null) => ({
    extension: 'transferFeeConfig',
    state: { transferFeeConfigAuthority: authority, newerTransferFee: { transferFeeBasisPoints: bps } },
  });
  assert.deepEqual(checkMint({ ...base, extensions: [fee(0, null)] }, cfg), []);
  assert.deepEqual(checkMint({ ...base, extensions: [fee(500, null)] }, cfg), ['token2022-transfer-fee']);
  assert.deepEqual(checkMint({ ...base, extensions: [fee(0, 'Auth')] }, cfg), ['token2022-transfer-fee']);
  // Harmless metadata extensions (used by pump.fun Token-2022 launches) pass
  assert.deepEqual(checkMint({ ...base, extensions: [{ extension: 'metadataPointer' }, { extension: 'tokenMetadata' }] }, cfg), []);
});

test('shield: holder stats ignore program-owned accounts (pools/curves)', () => {
  const pool = PublicKey.findProgramAddressSync([Buffer.from('pool')], new PublicKey(WSOL_MINT))[0].toBase58();
  const alice = Keypair.generate().publicKey.toBase58();
  const bob = Keypair.generate().publicKey.toBase58();
  assert.equal(isOffCurve(pool), true);
  assert.equal(isOffCurve(alice), false);

  const s = holderStats(
    [
      { amount: 800n, owner: pool },
      { amount: 50n, owner: alice },
      { amount: 30n, owner: alice }, // same wallet, two token accounts -> merged
      { amount: 20n, owner: bob },
      { amount: 0n, owner: Keypair.generate().publicKey.toBase58() },
    ],
    1000n,
    isOffCurve,
  );
  assert.deepEqual(s, { top10Pct: 10, maxHolderPct: 8, programHeldPct: 80, holders: 2 });
});

test('radar: extracts new mint and creator, skips SOL/USDC and failed txs', () => {
  const creator = Keypair.generate().publicKey;
  const other = Keypair.generate().publicKey;
  const tx = {
    meta: {
      err: null,
      postTokenBalances: [
        { mint: WSOL_MINT, accountIndex: 1 },
        { mint: 'NewMint111', accountIndex: 2 },
        { mint: 'NewMint111', accountIndex: 3 },
      ],
    },
    transaction: {
      message: {
        accountKeys: [
          { pubkey: creator, signer: true, writable: true },
          { pubkey: other, signer: false, writable: true },
        ],
      },
    },
  } as unknown as ParsedTransactionWithMeta;
  assert.deepEqual(extractLaunch(tx), { mints: ['NewMint111'], creator: creator.toBase58() });

  const failed = { ...tx, meta: { ...tx.meta!, err: { InstructionError: [0, 'Custom'] } } } as unknown as ParsedTransactionWithMeta;
  assert.equal(extractLaunch(failed), null);
});

test('score: clean token scores high, concentrated/illiquid token scores low', () => {
  const good = scoreToken({ top10Pct: 12, maxHolderPct: 3, devPct: 0, priceImpactPct: 0.5, roundTripLossPct: 3, holders: 20 });
  const bad = scoreToken({ top10Pct: 29, maxHolderPct: 9, devPct: 8, priceImpactPct: 2.9, roundTripLossPct: 7.5, holders: 8 });
  assert.ok(good.score >= 85, `good=${good.score}`);
  assert.ok(bad.score < cfg.minScore, `bad=${bad.score}`);
});

test('exits: stop-loss, take-profit, trailing stop, time limit', () => {
  const now = 1_000_000;
  const pos = { openedAt: now, costSol: 0.1, tpHit: 0, peakMultiple: 1 };

  assert.equal(decideExit(pos, 0.1, now, cfg).action, 'hold');
  assert.deepEqual(decideExit(pos, 0.074, now, cfg), { action: 'sell', fraction: 1, reason: 'stop-loss', peakMultiple: 1 });

  const tp = decideExit(pos, 0.15, now, cfg);
  assert.equal(tp.action === 'sell' && tp.reason, 'take-profit-1');
  assert.equal(tp.action === 'sell' && tp.fraction, 0.5);

  // After TP1 the trailing stop is armed: peak 1.8x, now 1.4x (-22%) -> sell all
  const after = { ...pos, tpHit: 1, peakMultiple: 1.8 };
  const trail = decideExit(after, 0.14, now, cfg);
  assert.equal(trail.action === 'sell' && trail.reason, 'trailing-stop');
  // Same position at 1.5x is within 20% of peak -> hold
  assert.equal(decideExit(after, 0.15, now, cfg).action, 'hold');

  const late = now + 21 * 60_000;
  assert.equal(decideExit(pos, 0.11, late, cfg).action === 'sell' && 'time-limit', 'time-limit');
});

test('risk: account-level brakes', () => {
  const ok = { balanceSol: 1, openPositions: 0, dailyPnlSol: 0, killSwitch: false };
  assert.deepEqual(canOpen(ok, cfg), { ok: true });
  assert.deepEqual(canOpen({ ...ok, killSwitch: true }, cfg), { ok: false, reason: 'kill-switch' });
  assert.deepEqual(canOpen({ ...ok, dailyPnlSol: -0.2 }, cfg), { ok: false, reason: 'daily-loss-limit' });
  assert.deepEqual(canOpen({ ...ok, openPositions: 3 }, cfg), { ok: false, reason: 'max-positions' });
  assert.deepEqual(canOpen({ ...ok, balanceSol: 0.05 }, cfg), { ok: false, reason: 'insufficient-balance' });
});
