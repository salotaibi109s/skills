import type { Config } from './config';

export interface PositionState {
  openedAt: number;
  /** Cost (SOL, fees included) of the tokens we still hold */
  costSol: number;
  /** How many take-profit levels already fired */
  tpHit: number;
  /** Highest value/cost multiple seen so far (1.0 = break-even) */
  peakMultiple: number;
}

export type ExitDecision =
  | { action: 'hold'; peakMultiple: number }
  | { action: 'sell'; fraction: number; reason: string; peakMultiple: number };

/**
 * Decide what to do with an open position given its current sell value.
 * Order matters: protect capital first (stop-loss), then lock gains
 * (trailing stop), then take profit, then give up on dead trades (time limit).
 */
export function decideExit(pos: PositionState, valueSol: number, now: number, cfg: Config): ExitDecision {
  // Tiny tolerance: in floating point 0.15 / 0.1 = 1.4999999999999998, not 1.5
  const EPS = 1e-9;
  const multiple = pos.costSol > 0 ? valueSol / pos.costSol : 0;
  const peakMultiple = Math.max(pos.peakMultiple, multiple);

  if (multiple <= 1 - cfg.stopLossPct / 100 + EPS) {
    return { action: 'sell', fraction: 1, reason: 'stop-loss', peakMultiple };
  }
  if (pos.tpHit > 0 && multiple <= peakMultiple * (1 - cfg.trailingStopPct / 100) + EPS) {
    return { action: 'sell', fraction: 1, reason: 'trailing-stop', peakMultiple };
  }
  const next = cfg.takeProfitLevels[pos.tpHit];
  if (next && multiple >= 1 + next.at - EPS) {
    return { action: 'sell', fraction: next.sell, reason: `take-profit-${pos.tpHit + 1}`, peakMultiple };
  }
  if (pos.tpHit === 0 && now - pos.openedAt > cfg.maxHoldMin * 60_000) {
    return { action: 'sell', fraction: 1, reason: 'time-limit', peakMultiple };
  }
  return { action: 'hold', peakMultiple };
}

export interface AccountState {
  balanceSol: number;
  openPositions: number;
  /** Realized profit/loss today (UTC), in SOL */
  dailyPnlSol: number;
  killSwitch: boolean;
}

/** Account-level brakes. Checked before every new buy. */
export function canOpen(s: AccountState, cfg: Config): { ok: true } | { ok: false; reason: string } {
  if (s.killSwitch) return { ok: false, reason: 'kill-switch' };
  if (s.dailyPnlSol <= -cfg.maxDailyLossSol) return { ok: false, reason: 'daily-loss-limit' };
  if (s.openPositions >= cfg.maxOpenPositions) return { ok: false, reason: 'max-positions' };
  if (s.balanceSol < cfg.tradeSizeSol + 2 * cfg.feePerTxSol) return { ok: false, reason: 'insufficient-balance' };
  return { ok: true };
}

export function utcDay(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}
