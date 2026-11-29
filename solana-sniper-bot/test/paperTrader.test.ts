import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

// Isolated data folder for this test (must be set before importing the logger)
const dir = mkdtempSync(join(tmpdir(), 'paper-'));
process.env.DATA_DIR = dir;

const { loadConfig } = await import('../src/config');
const { PaperTrader } = await import('../src/paperTrader');
type JupiterT = import('../src/jupiter').Jupiter;
type QuoteResult = import('../src/jupiter').QuoteResult;

test('full paper trade: buy -> take-profit -> trailing stop -> closed in profit', async () => {
  const cfg = loadConfig({ PAPER_FILL_PENALTY_PCT: '0', FEE_PER_TX_SOL: '0.001', TRADE_SIZE_SOL: '0.1' });

  // Fake Jupiter: 1 token = `price` lamports, linear (no price impact)
  let price = 1;
  let broken = false;
  const fake = {
    async quote(_in: string, _out: string, amount: bigint): Promise<QuoteResult> {
      if (broken) return { ok: false, reason: 'COULD_NOT_FIND_ANY_ROUTE' };
      const out = BigInt(Math.floor(Number(amount) * price));
      return { ok: true, quote: { inAmount: amount, outAmount: out, priceImpactPct: 0, route: [] } };
    },
  } as unknown as JupiterT;

  const events: { type: string; reason?: string }[] = [];
  const trader = new PaperTrader(cfg, fake, (e) => events.push(e as { type: string; reason?: string }));
  const tokens = 100_000_000n; // 0.1 SOL worth at price 1
  assert.ok(trader.buy('MINT_A', 'pumpfun', { inAmount: 0n, outAmount: tokens, priceImpactPct: 0, route: [] }, 90, {}));
  assert.ok(Math.abs(trader.balanceSol - 0.899) < 1e-9); // 1 - 0.1 - fee

  price = 1.0; await trader.checkExits();
  assert.equal(trader.openCount, 1);

  price = 1.6; await trader.checkExits(); // +60% -> TP1 sells half
  assert.equal(trader.openCount, 1);

  // The buy fee is part of the cost (0.101), so 2.0 is only +98%: TP2 not yet
  price = 2.0; await trader.checkExits();
  price = 2.5; await trader.checkExits(); // +147% -> TP2 sells half of what's left
  price = 1.9; await trader.checkExits(); // -24% from the 2.475x peak -> trailing stop closes
  assert.equal(trader.openCount, 0);

  const closes = readFileSync(join(dir, 'trades.jsonl'), 'utf8')
    .trim().split('\n').map((l) => JSON.parse(l)).filter((t) => t.type === 'close');
  assert.equal(closes.length, 1);
  assert.deepEqual(closes[0].reasons, ['take-profit-1', 'take-profit-2', 'trailing-stop']);
  // Alerts: one buy, two partial sells, then a single "close" for the final full exit
  assert.deepEqual(
    events.map((e) => (e.type === 'sell' ? `sell:${e.reason}` : e.type)),
    ['buy', 'sell:take-profit-1', 'sell:take-profit-2', 'close'],
  );
  // Sold 50M @1.6 + 25M @2.5 + 25M @1.9 = 0.08 + 0.0625 + 0.0475 = 0.19 SOL,
  // minus 3 sell fees = 0.187; cost was 0.101 -> profit 0.086
  assert.ok(Math.abs(closes[0].pnlSol - 0.086) < 1e-6, `pnl=${closes[0].pnlSol}`);

  // Rug: token becomes unsellable for RUG_FAILS checks -> closed as total loss
  assert.ok(trader.buy('MINT_B', 'pumpfun', { inAmount: 0n, outAmount: tokens, priceImpactPct: 0, route: [] }, 90, {}));
  broken = true;
  for (let i = 0; i < cfg.rugFails; i++) await trader.checkExits();
  assert.equal(trader.openCount, 0);
  const last = readFileSync(join(dir, 'trades.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l)).at(-1);
  assert.equal(last.type, 'close');
  assert.deepEqual(last.reasons, ['rugged-or-no-route']);
  assert.ok(Math.abs(last.pnlSol + 0.101) < 1e-9);

  // State survives a restart
  const reloaded = new PaperTrader(cfg, fake);
  assert.ok(Math.abs(reloaded.balanceSol - trader.balanceSol) < 1e-12);
});
