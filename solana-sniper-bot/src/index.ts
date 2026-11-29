import { Connection } from '@solana/web3.js';
import { loadConfig } from './config';
import { Jupiter } from './jupiter';
import { appendJsonl, log } from './logger';
import { PaperTrader } from './paperTrader';
import { Radar, type DetectedToken } from './radar';
import { scoreToken } from './score';
import { runShield, type TokenMetrics } from './shield';
import { canOpen } from './strategy';

const cfg = loadConfig();
const conn = new Connection(cfg.rpcUrl, { wsEndpoint: cfg.wsUrl, commitment: 'confirmed' });
const jup = new Jupiter(cfg);
const trader = new PaperTrader(cfg, jup);

const stats = { detected: 0, dropped: 0, analyzed: 0, rejected: 0, bought: 0 };

// ── Pipeline: radar -> wait -> shield -> score -> paper buy ───────────────
// Each new token waits ANALYZE_DELAY_SEC, then joins a queue that runs at most
// ANALYZE_CONCURRENCY analyses at once. This keeps RPC/API usage under control.

let pending = 0;
let running = 0;
const ready: DetectedToken[] = [];

function onToken(t: DetectedToken): void {
  stats.detected++;
  if (pending >= cfg.maxPending) {
    stats.dropped++;
    return;
  }
  pending++;
  setTimeout(() => {
    ready.push(t);
    pump();
  }, cfg.analyzeDelaySec * 1000);
}

function pump(): void {
  while (running < cfg.analyzeConcurrency && ready.length) {
    const t = ready.shift()!;
    running++;
    analyze(t)
      .catch((err) => reject(t, [`error: ${String(err).slice(0, 120)}`], {}))
      .finally(() => {
        running--;
        pending--;
        pump();
      });
  }
}

async function analyze(t: DetectedToken): Promise<void> {
  // If we couldn't buy anyway (limits hit), don't spend API calls on it
  const gate = canOpen(trader.accountState(), cfg);
  if (!gate.ok) return reject(t, [`risk:${gate.reason}`], {});
  if (trader.hasPosition(t.mint)) return;

  stats.analyzed++;
  const shield = await runShield(conn, jup, cfg, t);
  if (!shield.pass) return reject(t, shield.reasons, shield.metrics);

  const { score, breakdown } = scoreToken(shield.metrics);
  if (score < cfg.minScore) return reject(t, [`low-score:${score}`], { ...shield.metrics, breakdown } as TokenMetrics);

  if (trader.buy(t.mint, t.source, shield.buyQuote!, score, shield.metrics)) stats.bought++;
}

function reject(t: DetectedToken, reasons: string[], metrics: TokenMetrics): void {
  stats.rejected++;
  appendJsonl('rejections.jsonl', { t: Date.now(), mint: t.mint, source: t.source, reasons, metrics });
  log('reject', `${t.source} ${t.mint.slice(0, 8)}… ${reasons.join(', ')}`);
}

// ── Start ─────────────────────────────────────────────────────────────────

const radar = new Radar(conn, cfg, onToken);
log('info', 'starting in PAPER mode (no real transactions are ever sent)', {
  balance: trader.balanceSol,
  open: trader.openCount,
  tradeSize: cfg.tradeSizeSol,
});
radar.start();

const exitTimer = setInterval(() => {
  trader.checkExits().catch((err) => log('error', 'exit check failed', { err: String(err) }));
}, cfg.exitCheckSec * 1000);

const statsTimer = setInterval(() => {
  log('info', 'heartbeat', { ...stats, queue: pending, balance: Math.round(trader.balanceSol * 1e4) / 1e4, open: trader.openCount });
}, 60_000);

async function shutdown(): Promise<void> {
  log('info', 'shutting down, saving state');
  clearInterval(exitTimer);
  clearInterval(statsTimer);
  await radar.stop();
  trader.save();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
