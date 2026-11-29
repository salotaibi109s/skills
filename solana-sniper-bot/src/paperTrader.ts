import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Config, Source } from './config';
import { LAMPORTS_PER_SOL, WSOL_MINT } from './constants';
import type { Jupiter, Quote } from './jupiter';
import { appendJsonl, DATA_DIR, log } from './logger';
import type { TradeEvent } from './notifier';
import type { TokenMetrics } from './shield';
import { canOpen, decideExit, utcDay, type AccountState, type PositionState } from './strategy';

export interface Position extends PositionState {
  mint: string;
  source: Source;
  /** Raw token amount still held (string because it can exceed JS number precision) */
  tokenAmount: string;
  /** Total SOL spent to open, fees included */
  entrySol: number;
  /** SOL received from sells so far, fees deducted */
  realizedSol: number;
  failedQuotes: number;
  score: number;
  metrics: TokenMetrics;
  exitReasons: string[];
}

interface State {
  balanceSol: number;
  positions: Position[];
  daily: { day: string; pnlSol: number };
}

const STATE_FILE = join(DATA_DIR, 'state.json');
const KILL_FILE = join(DATA_DIR, 'STOP');

export class PaperTrader {
  private state: State;
  private checking = false;

  constructor(
    private readonly cfg: Config,
    private readonly jup: Jupiter,
    /** Called on every buy / sell / close (e.g. to send a Telegram alert) */
    private readonly onEvent: (e: TradeEvent) => void = () => {},
  ) {
    this.state = existsSync(STATE_FILE)
      ? (JSON.parse(readFileSync(STATE_FILE, 'utf8')) as State)
      : { balanceSol: cfg.paperStartBalanceSol, positions: [], daily: { day: utcDay(Date.now()), pnlSol: 0 } };
  }

  get balanceSol(): number {
    return this.state.balanceSol;
  }
  get openCount(): number {
    return this.state.positions.length;
  }
  get dailyPnlSol(): number {
    this.rollDay();
    return this.state.daily.pnlSol;
  }

  accountState(): AccountState {
    this.rollDay();
    return {
      balanceSol: this.state.balanceSol,
      openPositions: this.state.positions.length,
      dailyPnlSol: this.state.daily.pnlSol,
      killSwitch: existsSync(KILL_FILE),
    };
  }

  hasPosition(mint: string): boolean {
    return this.state.positions.some((p) => p.mint === mint);
  }

  /** Virtual buy at the quoted price, made slightly worse to stay pessimistic. */
  buy(mint: string, source: Source, quote: Quote, score: number, metrics: TokenMetrics): boolean {
    const gate = canOpen(this.accountState(), this.cfg);
    if (!gate.ok) {
      log('warn', `skip buy ${mint}: ${gate.reason}`);
      return false;
    }
    const penalty = 1 - this.cfg.paperFillPenaltyPct / 100;
    const tokens = BigInt(Math.floor(Number(quote.outAmount) * penalty));
    const cost = this.cfg.tradeSizeSol + this.cfg.feePerTxSol;

    this.state.balanceSol -= cost;
    this.state.positions.push({
      mint,
      source,
      tokenAmount: tokens.toString(),
      entrySol: cost,
      costSol: cost,
      realizedSol: 0,
      openedAt: Date.now(),
      tpHit: 0,
      peakMultiple: 1,
      failedQuotes: 0,
      score,
      metrics,
      exitReasons: [],
    });
    this.save();
    appendJsonl('trades.jsonl', { t: Date.now(), type: 'buy', mint, source, costSol: cost, tokens: tokens.toString(), score, metrics });
    log('buy', `BUY ${mint}`, { sol: cost, score, balance: round(this.state.balanceSol) });
    this.onEvent({
      type: 'buy',
      mint,
      source,
      costSol: cost,
      score,
      priceImpactPct: metrics.priceImpactPct,
      roundTripLossPct: metrics.roundTripLossPct,
      top10Pct: metrics.top10Pct,
      devPct: metrics.devPct,
      balanceSol: this.state.balanceSol,
    });
    return true;
  }

  /** Re-price every open position and apply the exit rules. Called on a timer. */
  async checkExits(): Promise<void> {
    if (this.checking) return;
    this.checking = true;
    try {
      for (const pos of [...this.state.positions]) await this.checkOne(pos);
    } finally {
      this.checking = false;
    }
  }

  private async checkOne(pos: Position): Promise<void> {
    const held = BigInt(pos.tokenAmount);
    const q = await this.jup.quote(pos.mint, WSOL_MINT, held);
    if (!q.ok) {
      pos.failedQuotes++;
      log('warn', `no sell quote for ${pos.mint} (${pos.failedQuotes}/${this.cfg.rugFails})`, { reason: q.reason });
      // Repeatedly unsellable: assume liquidity was pulled. Count it as a total loss.
      if (pos.failedQuotes >= this.cfg.rugFails) this.applySell(pos, held, 0, 'rugged-or-no-route', true);
      this.save();
      return;
    }
    pos.failedQuotes = 0;

    const penalty = 1 - this.cfg.paperFillPenaltyPct / 100;
    const valueSol = (Number(q.quote.outAmount) / LAMPORTS_PER_SOL) * penalty;
    const d = decideExit(pos, valueSol, Date.now(), this.cfg);
    pos.peakMultiple = d.peakMultiple;
    if (d.action === 'hold') {
      this.save();
      return;
    }

    let amount = held;
    let proceeds = valueSol;
    if (d.fraction < 1) {
      // A partial sell has less price impact, so quote that exact amount
      amount = (held * BigInt(Math.round(d.fraction * 10_000))) / 10_000n;
      const pq = await this.jup.quote(pos.mint, WSOL_MINT, amount);
      if (!pq.ok) return; // try again on the next tick
      proceeds = (Number(pq.quote.outAmount) / LAMPORTS_PER_SOL) * penalty;
    }
    this.applySell(pos, amount, Math.max(0, proceeds - this.cfg.feePerTxSol), d.reason, amount >= held);
    this.save();
  }

  private applySell(pos: Position, amount: bigint, proceedsSol: number, reason: string, closeAll: boolean): void {
    const held = BigInt(pos.tokenAmount);
    const portion = closeAll || held === 0n ? 1 : Number(amount) / Number(held);
    const costPortion = pos.costSol * portion;
    const pnl = proceedsSol - costPortion;

    this.rollDay();
    this.state.balanceSol += proceedsSol;
    this.state.daily.pnlSol += pnl;
    pos.realizedSol += proceedsSol;
    pos.costSol -= costPortion;
    pos.tokenAmount = closeAll ? '0' : (held - amount).toString();
    pos.exitReasons.push(reason);
    if (reason.startsWith('take-profit')) pos.tpHit++;

    appendJsonl('trades.jsonl', { t: Date.now(), type: 'sell', mint: pos.mint, reason, proceedsSol, pnlSol: pnl });
    log('sell', `SELL ${round(portion * 100)}% ${pos.mint} (${reason})`, { pnl: round(pnl), balance: round(this.state.balanceSol) });
    // A full exit is reported once, as "close", to avoid two messages for one action
    if (!closeAll) {
      this.onEvent({
        type: 'sell',
        mint: pos.mint,
        reason,
        soldPct: portion * 100,
        proceedsSol,
        pnlSol: pnl,
        balanceSol: this.state.balanceSol,
      });
    }

    if (closeAll) {
      this.state.positions = this.state.positions.filter((p) => p !== pos);
      const total = pos.realizedSol - pos.entrySol;
      const holdMin = (Date.now() - pos.openedAt) / 60_000;
      appendJsonl('trades.jsonl', {
        t: Date.now(),
        type: 'close',
        mint: pos.mint,
        source: pos.source,
        entrySol: pos.entrySol,
        exitSol: pos.realizedSol,
        pnlSol: total,
        pnlPct: (total / pos.entrySol) * 100,
        holdMin,
        reasons: pos.exitReasons,
        score: pos.score,
      });
      log(total >= 0 ? 'buy' : 'error', `CLOSED ${pos.mint}`, { pnl: round(total), reasons: pos.exitReasons });
      this.onEvent({
        type: 'close',
        mint: pos.mint,
        pnlSol: total,
        pnlPct: (total / pos.entrySol) * 100,
        holdMin,
        reasons: pos.exitReasons,
        balanceSol: this.state.balanceSol,
      });
    }
  }

  private rollDay(): void {
    const today = utcDay(Date.now());
    if (this.state.daily.day !== today) this.state.daily = { day: today, pnlSol: 0 };
  }

  /** Write to a temp file then rename, so a crash never leaves a half-written state. */
  save(): void {
    const tmp = STATE_FILE + '.tmp';
    writeFileSync(tmp, JSON.stringify(this.state, null, 2));
    renameSync(tmp, STATE_FILE);
  }
}

function round(n: number): number {
  return Math.round(n * 10_000) / 10_000;
}
