import { Connection } from '@solana/web3.js';
import { loadConfig } from './config';
import { Jupiter } from './jupiter';
import { appendJsonl, log } from './logger';
import { formatEvent, formatSummary, Notifier } from './notifier';
import { PaperTrader } from './paperTrader';
import { Radar, type DetectedToken } from './radar';
import { scoreToken } from './score';
import { runShield, type TokenMetrics } from './shield';
import { canOpen } from './strategy';

const cfg = loadConfig();
const conn = new Connection(cfg.rpcUrl, { wsEndpoint: cfg.wsUrl, commitment: 'confirmed' });
const jup = new Jupiter(cfg);
const notifier = new Notifier(cfg.telegramBotToken, cfg.telegramChatId);
const trader = new PaperTrader(cfg, jup, (e) => notifier.send(formatEvent(e)));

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
  alertRisk(gate.ok ? null : gate.reason);
  if (!gate.ok) return reject(t, [`risk:${gate.reason}`], {});
  if (trader.hasPosition(t.mint)) return;

  stats.analyzed++;
  const shield = await runShield(conn, jup, cfg, t);
  if (!shield.pass) return reject(t, shield.reasons, shield.metrics);

  const { score, breakdown } = scoreToken(shield.metrics);
  if (score < cfg.minScore) return reject(t, [`low-score:${score}`], { ...shield.metrics, breakdown } as TokenMetrics);

  if (trader.buy(t.mint, t.source, shield.buyQuote!, score, shield.metrics)) stats.bought++;
}

// Tell the user once when buying stops for an important reason, and once when it resumes.
// "max-positions" is normal and frequent, so it is not alerted.
const RISK_ALERTS: Record<string, string> = {
  'daily-loss-limit': '⛔️ <b>وصلنا حد الخسارة اليومية</b>. توقف الشراء حتى بداية اليوم الجديد (UTC). البيع مستمر.',
  'kill-switch': '⛔️ <b>زر الطوارئ مفعّل</b> (ملف data/STOP). توقف الشراء، والبيع مستمر.',
  'insufficient-balance': '⛔️ <b>الرصيد لا يكفي لصفقة جديدة</b>. توقف الشراء.',
};
let activeAlert: string | null = null;
function alertRisk(reason: string | null): void {
  const key = reason && RISK_ALERTS[reason] ? reason : null;
  if (key === activeAlert) return;
  if (key) notifier.send(RISK_ALERTS[key]!);
  else if (activeAlert) notifier.send('▶️ <b>استؤنف الشراء</b>');
  activeAlert = key;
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
if (notifier.enabled) {
  log('info', 'telegram alerts on');
  notifier.send(
    `🤖 <b>البوت اشتغل</b> (وضع وهمي)\nالرصيد: ${trader.balanceSol.toFixed(4)} SOL · صفقات مفتوحة: ${trader.openCount}`,
  );
} else {
  log('info', 'telegram alerts off (set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to enable)');
}

const exitTimer = setInterval(() => {
  trader.checkExits().catch((err) => log('error', 'exit check failed', { err: String(err) }));
}, cfg.exitCheckSec * 1000);

const statsTimer = setInterval(() => {
  log('info', 'heartbeat', { ...stats, queue: pending, balance: Math.round(trader.balanceSol * 1e4) / 1e4, open: trader.openCount });
}, 60_000);

const summaryTimer =
  notifier.enabled && cfg.telegramSummaryMin > 0
    ? setInterval(() => {
        notifier.send(
          formatSummary({
            balanceSol: trader.balanceSol,
            startBalanceSol: cfg.paperStartBalanceSol,
            open: trader.openCount,
            dailyPnlSol: trader.dailyPnlSol,
            ...stats,
          }),
        );
      }, cfg.telegramSummaryMin * 60_000)
    : undefined;

async function shutdown(): Promise<void> {
  log('info', 'shutting down, saving state');
  clearInterval(exitTimer);
  clearInterval(statsTimer);
  clearInterval(summaryTimer);
  await radar.stop();
  trader.save();
  notifier.send('⏹ <b>البوت توقف</b>. الحالة محفوظة.');
  await notifier.flush();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
