import type { TokenMetrics } from './shield';

/**
 * Starts at 100 and subtracts points for each weakness.
 * These weights are a starting point, not a proven edge: tune them using
 * `npm run report` after collecting paper trades.
 */
export function scoreToken(m: TokenMetrics): { score: number; breakdown: Record<string, number> } {
  const breakdown: Record<string, number> = {
    concentration: -Math.max(0, (m.top10Pct ?? 0) - 10) * 1.5,
    whale: -Math.max(0, (m.maxHolderPct ?? 0) - 3) * 2,
    dev: -(m.devPct ?? 0) * 2,
    liquidity: -(m.priceImpactPct ?? 0) * 5,
    roundTrip: -Math.max(0, (m.roundTripLossPct ?? 0) - 3) * 3,
    // More real holders = more organic interest (top-20 accounts at most)
    holders: Math.min(m.holders ?? 0, 20) - 10,
  };
  const raw = 100 + Object.values(breakdown).reduce((s, v) => s + v, 0);
  const score = Math.round(Math.max(0, Math.min(100, raw)));
  for (const k of Object.keys(breakdown)) breakdown[k] = Math.round(breakdown[k]! * 10) / 10;
  return { score, breakdown };
}
