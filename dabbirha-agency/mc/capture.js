// deterministic frame capture: page exposes window.renderAt(t) -> dataURL
const { chromium } = require('playwright'); const fs = require('fs');
const [url, out, secs] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('pageerror', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text()));
  await p.goto(url, { waitUntil: 'load' });
  await p.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  fs.mkdirSync(out, { recursive: true });
  const n = Math.round(parseFloat(secs) * 30);
  for (let i = 0; i < n; i++) {
    const d = await p.evaluate((t) => window.renderAt(t), i / 30);
    const f = `${out}/${String(i).padStart(5, '0')}.jpg`;
    if (typeof d === 'string') fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
    else await p.screenshot({ path: f, type: 'jpeg', quality: 95 });
  }
  console.log('frames', n); await b.close();
})();
