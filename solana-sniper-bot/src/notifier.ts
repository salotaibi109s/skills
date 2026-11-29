import { log } from './logger';

/** Events the trader reports. The notifier turns them into Telegram messages. */
export type TradeEvent =
  | {
      type: 'buy';
      mint: string;
      source: string;
      costSol: number;
      score: number;
      priceImpactPct?: number;
      roundTripLossPct?: number;
      top10Pct?: number;
      devPct?: number;
      balanceSol: number;
    }
  | { type: 'sell'; mint: string; reason: string; soldPct: number; proceedsSol: number; pnlSol: number; balanceSol: number }
  | {
      type: 'close';
      mint: string;
      pnlSol: number;
      pnlPct: number;
      holdMin: number;
      reasons: string[];
      balanceSol: number;
    };

// ── Message formatting (pure, unit-tested) ────────────────────────────────

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const REASONS: Record<string, string> = {
  'stop-loss': 'وقف خسارة',
  'trailing-stop': 'وقف متحرك',
  'time-limit': 'انتهى الوقت',
  'rugged-or-no-route': '🚨 سحب سيولة / تعذّر البيع',
};

export function reasonAr(reason: string): string {
  const tp = /^take-profit-(\d+)$/.exec(reason);
  if (tp) return `جني أرباح ${tp[1]}`;
  return REASONS[reason] ?? reason;
}

const sol = (n: number) => `${n >= 0 ? '' : '−'}${Math.abs(n).toFixed(4)} SOL`;
const signed = (n: number) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(4)} SOL`;
const pct = (n: number | undefined) => (n === undefined ? '—' : `${n.toFixed(1)}%`);

function links(mint: string): string {
  const m = encodeURIComponent(mint);
  return `<a href="https://solscan.io/token/${m}">Solscan</a> · <a href="https://dexscreener.com/solana/${m}">DexScreener</a>`;
}

export function formatEvent(e: TradeEvent): string {
  const mint = `<code>${escapeHtml(e.mint)}</code>`;
  switch (e.type) {
    case 'buy':
      return [
        '🟢 <b>شراء (وهمي)</b>',
        mint,
        `المصدر: ${escapeHtml(e.source)} · التقييم: <b>${e.score}</b>`,
        `المبلغ: ${sol(e.costSol)}`,
        `تأثير السعر: ${pct(e.priceImpactPct)} · ذهاب وعودة: ${pct(e.roundTripLossPct)}`,
        `أكبر 10 محافظ: ${pct(e.top10Pct)} · المطوّر: ${pct(e.devPct)}`,
        `الرصيد: ${sol(e.balanceSol)}`,
        links(e.mint),
      ].join('\n');
    case 'sell':
      return [
        `🟡 <b>بيع ${Math.round(e.soldPct)}%</b>: ${escapeHtml(reasonAr(e.reason))}`,
        mint,
        `المستلم: ${sol(e.proceedsSol)} · ربح/خسارة هذا الجزء: <b>${signed(e.pnlSol)}</b>`,
        `الرصيد: ${sol(e.balanceSol)}`,
      ].join('\n');
    case 'close':
      return [
        `${e.pnlSol >= 0 ? '✅' : '❌'} <b>إغلاق صفقة</b>: ${signed(e.pnlSol)} (${e.pnlPct >= 0 ? '+' : ''}${e.pnlPct.toFixed(1)}%)`,
        mint,
        `المدة: ${e.holdMin.toFixed(1)} دقيقة`,
        `المراحل: ${e.reasons.map((r) => escapeHtml(reasonAr(r))).join(' ← ')}`,
        `الرصيد: ${sol(e.balanceSol)}`,
        links(e.mint),
      ].join('\n');
  }
}

export function formatSummary(s: {
  balanceSol: number;
  startBalanceSol: number;
  open: number;
  dailyPnlSol: number;
  detected: number;
  analyzed: number;
  bought: number;
}): string {
  const total = s.balanceSol - s.startBalanceSol;
  return [
    '📊 <b>ملخص</b>',
    `الرصيد: ${sol(s.balanceSol)} (منذ البداية: ${signed(total)})`,
    `ربح/خسارة اليوم: ${signed(s.dailyPnlSol)}`,
    `صفقات مفتوحة: ${s.open}`,
    `عملات مرصودة: ${s.detected} · مفحوصة: ${s.analyzed} · مشتراة: ${s.bought}`,
  ].join('\n');
}

// ── Sending ───────────────────────────────────────────────────────────────

type FetchFn = typeof fetch;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Sends messages one at a time through a queue, so:
 *  - Telegram's rate limit (~1 msg/sec per chat) is respected,
 *  - a slow or failing Telegram never blocks or crashes trading,
 *  - a 429 "too many requests" waits the time Telegram asks for, then retries.
 */
export class Notifier {
  private queue: string[] = [];
  private sending = false;
  private warnedFatal = false;

  constructor(
    private readonly token: string,
    private readonly chatId: string,
    private readonly fetchFn: FetchFn = fetch,
    private readonly minIntervalMs = 1100,
  ) {}

  get enabled(): boolean {
    return Boolean(this.token && this.chatId);
  }

  send(text: string): void {
    if (!this.enabled) return;
    this.queue.push(text);
    // If Telegram is down for a long time, keep only the newest 100 messages
    if (this.queue.length > 100) this.queue.shift();
    void this.drain();
  }

  /** Wait until queued messages are sent (used on shutdown). */
  async flush(timeoutMs = 5000): Promise<void> {
    const end = Date.now() + timeoutMs;
    while ((this.queue.length || this.sending) && Date.now() < end) await sleep(50);
  }

  private async drain(): Promise<void> {
    if (this.sending) return;
    this.sending = true;
    try {
      while (this.queue.length) {
        await this.deliver(this.queue[0]!);
        this.queue.shift();
        if (this.queue.length) await sleep(this.minIntervalMs);
      }
    } finally {
      this.sending = false;
    }
  }

  /** Try to deliver one message. Never throws: a lost alert must not stop the bot. */
  private async deliver(text: string): Promise<void> {
    for (let attempt = 1; attempt <= 5; attempt++) {
      try {
        const res = await this.fetchFn(`https://api.telegram.org/bot${this.token}/sendMessage`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ chat_id: this.chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }),
          signal: AbortSignal.timeout(10_000),
        });
        if (res.ok) return;
        const body = (await res.json().catch(() => ({}))) as {
          description?: string;
          parameters?: { retry_after?: number };
        };
        if (res.status === 429) {
          await sleep((body.parameters?.retry_after ?? 3) * 1000);
          continue;
        }
        if (res.status >= 500) {
          await sleep(1000 * attempt);
          continue;
        }
        // 400/401/403: wrong token, wrong chat id, or bot blocked. Retrying won't help.
        if (!this.warnedFatal) {
          this.warnedFatal = true;
          log('warn', `telegram rejected the message (${res.status}): ${this.redact(body.description ?? '')}`);
        }
        return;
      } catch (err) {
        if (attempt === 5) {
          log('warn', `telegram unreachable: ${this.redact(String(err))}`);
          return;
        }
        await sleep(1000 * attempt);
      }
    }
  }

  /** Never let the bot token end up in logs. */
  private redact(s: string): string {
    return this.token ? s.split(this.token).join('***') : s;
  }
}
