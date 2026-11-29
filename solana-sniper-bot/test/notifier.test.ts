import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const dir = mkdtempSync(join(tmpdir(), 'notify-'));
process.env.DATA_DIR = dir;
const { escapeHtml, formatEvent, formatSummary, Notifier, reasonAr } = await import('../src/notifier');

const TOKEN = '123456:SECRET-TOKEN';

/** Fake fetch that replays scripted responses and records what was sent. */
function fakeFetch(script: (Response | Error)[]) {
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: JSON.parse(String(init.body)) });
    const next = script.shift() ?? new Response('{"ok":true}', { status: 200 });
    if (next instanceof Error) throw next;
    return next;
  }) as unknown as typeof fetch;
  return { fn, calls };
}
const json = (status: number, body: object) => new Response(JSON.stringify(body), { status });

test('format: html is escaped and reasons are translated', () => {
  assert.equal(escapeHtml('<b>&'), '&lt;b&gt;&amp;');
  assert.equal(reasonAr('take-profit-2'), 'جني أرباح 2');
  assert.equal(reasonAr('stop-loss'), 'وقف خسارة');
  assert.equal(reasonAr('something-new'), 'something-new');

  const buy = formatEvent({
    type: 'buy', mint: 'Mint<x>', source: 'pumpfun', costSol: 0.0502, score: 87,
    priceImpactPct: 0.52, roundTripLossPct: 3.1, top10Pct: 12, devPct: undefined, balanceSol: 0.9498,
  });
  assert.match(buy, /شراء \(وهمي\)/);
  assert.match(buy, /<code>Mint&lt;x&gt;<\/code>/);
  assert.match(buy, /0\.0502 SOL/);
  assert.match(buy, /المطوّر: —/);
  assert.match(buy, /solscan\.io\/token\/Mint%3Cx%3E/);

  const loss = formatEvent({ type: 'close', mint: 'M', pnlSol: -0.0253, pnlPct: -25.1, holdMin: 3.2, reasons: ['stop-loss'], balanceSol: 0.97 });
  assert.match(loss, /^❌/);
  assert.match(loss, /−0\.0253 SOL \(-25\.1%\)/);

  const win = formatEvent({ type: 'close', mint: 'M', pnlSol: 0.086, pnlPct: 85.1, holdMin: 9, reasons: ['take-profit-1', 'trailing-stop'], balanceSol: 1.08 });
  assert.match(win, /^✅/);
  assert.match(win, /جني أرباح 1 ← وقف متحرك/);

  const sum = formatSummary({ balanceSol: 1.05, startBalanceSol: 1, open: 2, dailyPnlSol: -0.01, detected: 300, analyzed: 40, bought: 3 });
  assert.match(sum, /\+0\.0500 SOL/);
  assert.match(sum, /−0\.0100 SOL/);
});

test('notifier: disabled without token or chat id', async () => {
  const { fn, calls } = fakeFetch([]);
  const n = new Notifier('', '42', fn, 0);
  assert.equal(n.enabled, false);
  n.send('hi');
  await n.flush(200);
  assert.equal(calls.length, 0);
});

test('notifier: sends in order with HTML mode', async () => {
  const { fn, calls } = fakeFetch([]);
  const n = new Notifier(TOKEN, '42', fn, 0);
  n.send('one');
  n.send('two');
  await n.flush();
  assert.deepEqual(calls.map((c) => c.body.text), ['one', 'two']);
  assert.equal(calls[0]!.body.chat_id, '42');
  assert.equal(calls[0]!.body.parse_mode, 'HTML');
  assert.equal(calls[0]!.url, `https://api.telegram.org/bot${TOKEN}/sendMessage`);
});

test('notifier: 429 waits retry_after then resends; 5xx and network errors retry', async () => {
  const { fn, calls } = fakeFetch([
    json(429, { ok: false, parameters: { retry_after: 0 } }),
    json(502, { ok: false }),
    new Error('ECONNRESET'),
    json(200, { ok: true }),
  ]);
  const n = new Notifier(TOKEN, '42', fn, 0);
  n.send('important');
  await n.flush(15_000);
  assert.equal(calls.length, 4);
  assert.ok(calls.every((c) => c.body.text === 'important'));
});

test('notifier: wrong token/chat is not retried and the token never reaches the log', async () => {
  const { fn, calls } = fakeFetch([json(401, { ok: false, description: `Unauthorized for ${TOKEN}` })]);
  const n = new Notifier(TOKEN, '42', fn, 0);
  n.send('a');
  n.send('b');
  await n.flush();
  assert.equal(calls.length, 2); // each message tried once, no retry loop
  const events = readFileSync(join(dir, 'events.jsonl'), 'utf8');
  assert.match(events, /telegram rejected the message \(401\)/);
  assert.ok(!events.includes('SECRET-TOKEN'), 'token leaked into log');
});
