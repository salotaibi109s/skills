import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA_DIR } from './logger';

function readJsonl<T>(file: string): T[] {
  const path = join(DATA_DIR, file);
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => JSON.parse(l) as T);
}

interface Close { type: string; pnlSol: number; pnlPct: number; holdMin: number; reasons: string[]; source: string }
interface Rejection { reasons: string[]; source: string }

const r = (n: number, d = 4) => Math.round(n * 10 ** d) / 10 ** d;

const closes = readJsonl<Close>('trades.jsonl').filter((t) => t.type === 'close');
const wins = closes.filter((c) => c.pnlSol > 0);
const losses = closes.filter((c) => c.pnlSol <= 0);
const sum = (xs: Close[]) => xs.reduce((s, c) => s + c.pnlSol, 0);

console.log('\n=== Closed trades ===');
if (closes.length === 0) {
  console.log('No closed trades yet. Let the bot run longer.');
} else {
  const grossWin = sum(wins);
  const grossLoss = Math.abs(sum(losses));
  console.table({
    trades: closes.length,
    wins: wins.length,
    losses: losses.length,
    'win rate %': r((wins.length / closes.length) * 100, 1),
    'total PnL SOL': r(sum(closes)),
    'avg win SOL': wins.length ? r(grossWin / wins.length) : 0,
    'avg loss SOL': losses.length ? r(-grossLoss / losses.length) : 0,
    'worst trade SOL': r(Math.min(...closes.map((c) => c.pnlSol))),
    // > 1 means winners outweigh losers in total. Below ~1.3 is not a real edge yet.
    'profit factor': grossLoss ? r(grossWin / grossLoss, 2) : 'n/a',
    'avg hold min': r(closes.reduce((s, c) => s + c.holdMin, 0) / closes.length, 1),
  });

  const byExit: Record<string, { n: number; pnl: number }> = {};
  for (const c of closes) {
    const k = c.reasons.at(-1) ?? '?';
    byExit[k] ??= { n: 0, pnl: 0 };
    byExit[k].n++;
    byExit[k].pnl = r(byExit[k].pnl + c.pnlSol);
  }
  console.log('\nBy final exit reason:');
  console.table(byExit);
}

const rejections = readJsonl<Rejection>('rejections.jsonl');
console.log(`\n=== Rejections (${rejections.length}) ===`);
const counts: Record<string, number> = {};
for (const x of rejections) {
  const k = (x.reasons[0] ?? '?').split(':')[0]!;
  counts[k] = (counts[k] ?? 0) + 1;
}
console.table(
  Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 15)),
);

const statePath = join(DATA_DIR, 'state.json');
if (existsSync(statePath)) {
  const s = JSON.parse(readFileSync(statePath, 'utf8'));
  console.log(`\nBalance: ${r(s.balanceSol)} SOL · open positions: ${s.positions.length}\n`);
}
