const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  p.on('pageerror', e => console.log('pageerror', e.message));
  await p.goto('http://127.0.0.1:9000/', { waitUntil: 'load' });
  await p.waitForTimeout(4000);
  await p.evaluate(() => document.fonts.ready);
  const dur = await p.evaluate(() => document.body.innerText.match(/\[(\d+)\]\s+\d\d:\d\d:\d\d:\d\d\s*$/m)?.[1]);
  console.log('frames', dur);
  await p.screenshot({path: '/tmp/claude-0/-home-user-skills/63d7dfa5-92d7-5e2d-b5df-acf60649d238/scratchpad/mcr/before.png'}); await p.mouse.click(310, 594);
  const t0 = Date.now();
  let last = -1, still = 0;
  while (Date.now() - t0 < 1500000) {
    await p.waitForTimeout(5000);
    const dir = process.argv[2];
    const n = fs.existsSync(dir) ? fs.readdirSync(dir).length : 0;
    if (n === last && n > 0) { if (++still >= 3) break; } else still = 0;
    last = n; console.log('files', n);
  }
  await b.close();
})();
