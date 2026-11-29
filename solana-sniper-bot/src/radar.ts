import { Connection, PublicKey, type Logs, type ParsedTransactionWithMeta } from '@solana/web3.js';
import type { Config, Source } from './config';
import { QUOTE_MINTS, SOURCES } from './constants';
import { log } from './logger';

export interface DetectedToken {
  mint: string;
  /** The wallet that signed (paid for) the launch transaction */
  creator: string;
  source: Source;
  signature: string;
  detectedAt: number;
}

/**
 * Pull the new token mint(s) and the creator out of a launch transaction.
 * Pure function (no network) so it can be unit-tested.
 * A pool launch can also create an LP-token mint; that one gets rejected later
 * by the shield because the pool program still holds its mint authority.
 */
export function extractLaunch(tx: ParsedTransactionWithMeta): { mints: string[]; creator: string } | null {
  if (!tx.meta || tx.meta.err) return null;
  const keys = tx.transaction.message.accountKeys;
  const signer = keys.find((k) => k.signer) ?? keys[0];
  if (!signer) return null;

  const mints = new Set<string>();
  for (const b of tx.meta.postTokenBalances ?? []) {
    if (!QUOTE_MINTS.has(b.mint)) mints.add(b.mint);
  }
  if (mints.size === 0) return null;
  return { mints: [...mints], creator: signer.pubkey.toBase58() };
}

/** A Set that forgets its oldest entries, so memory stays flat over days. */
export class BoundedSet {
  private items = new Set<string>();
  constructor(private readonly max: number) {}
  /** Returns true if the value was new. */
  add(v: string): boolean {
    if (this.items.has(v)) return false;
    this.items.add(v);
    if (this.items.size > this.max) {
      const oldest = this.items.values().next().value;
      if (oldest !== undefined) this.items.delete(oldest);
    }
    return true;
  }
}

export class Radar {
  private subs: number[] = [];
  private seenSigs = new BoundedSet(5_000);
  private seenMints = new BoundedSet(50_000);

  constructor(
    private readonly conn: Connection,
    private readonly cfg: Config,
    private readonly onToken: (t: DetectedToken) => void,
  ) {}

  start(): void {
    for (const source of this.cfg.sources) {
      const { programId, logMatch } = SOURCES[source];
      const id = this.conn.onLogs(
        new PublicKey(programId),
        (logs) => this.onLogs(source, logMatch, logs),
        'confirmed',
      );
      this.subs.push(id);
      log('info', `radar watching ${source}`, { programId });
    }
  }

  async stop(): Promise<void> {
    await Promise.all(this.subs.map((id) => this.conn.removeOnLogsListener(id).catch(() => {})));
    this.subs = [];
  }

  private onLogs(source: Source, logMatch: string, logs: Logs): void {
    if (logs.err) return;
    if (!logs.logs.some((l) => l.includes(logMatch))) return;
    if (!this.seenSigs.add(logs.signature)) return;
    this.handle(source, logs.signature).catch((err) =>
      log('warn', 'radar could not read launch tx', { signature: logs.signature, err: String(err) }),
    );
  }

  private async handle(source: Source, signature: string): Promise<void> {
    // Right after "confirmed", some RPCs don't serve the tx yet: retry a few times
    let tx: ParsedTransactionWithMeta | null = null;
    for (let i = 0; i < 4 && !tx; i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, 1000 * i));
      tx = await this.conn.getParsedTransaction(signature, {
        commitment: 'confirmed',
        maxSupportedTransactionVersion: 0,
      });
    }
    if (!tx) return;

    const launch = extractLaunch(tx);
    if (!launch) return;
    for (const mint of launch.mints) {
      if (!this.seenMints.add(mint)) continue;
      this.onToken({ mint, creator: launch.creator, source, signature, detectedAt: Date.now() });
    }
  }
}
