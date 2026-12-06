// Dabbirha carousel — "Cartographic Calm". Renders 6 plates at 1080x1350.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2];
const FONTS = '/root/.claude/skills/synced/49948da2-ad92-401a-ab1f-4e14d5048650_b94fa830-e2db-4e04-b533-28f49c06b081/canvas-design/canvas-fonts';
const LOCAL = '/root/.local/share/fonts/dabbirha';
const LOGO = '/home/user/skills/dabbirha-agency/reel/public/brand/logo-badge-round.png';
const b64 = (p) => fs.readFileSync(p).toString('base64');

const C = { ink: '#0A1521', ink2: '#0E1C2B', teal: '#3CC2BB', gold: '#E6B65C', bone: '#E9EEF0', mute: 'rgba(233,238,240,0.38)', hair: 'rgba(233,238,240,0.16)' };

// grid: 12 cols x 8 rows = 96 positions; 92 cells are "services", last 4 left as voids
const COLS = 12, ROWS = 8, STEP = 68, R = 9;
const GX = (1080 - (COLS - 1) * STEP) / 2, GY = 452;
const idx = (r, c) => r * COLS + c;
// regions (row, col ranges) — abstract territories, not counts
const region = (r0, r1, c0, c1) => { const s = new Set(); for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) s.add(idx(r, c)); return s; };
const REG = {
  gov: region(0, 2, 6, 11),
  biz: region(3, 5, 7, 11),
  creator: region(0, 2, 0, 5),
  ai: region(3, 7, 0, 6),
};

const PLATES = [
  { n: '01', kicker: '', head: 'عندك شغلة؟', sub: '٩٢ خدمة… وحدة منها لك', lit: new Set(), gold: idx(4, 7), tags: [] },
  { n: '02', kicker: 'خدمات حكومية', head: 'معاملتك؟ نتابعها معك', sub: 'من غير ما تدوّر في كل مكان', lit: REG.gov, gold: idx(1, 8), tags: ['معاملات', 'تجديد', 'توثيق', 'دعم وتمويل'] },
  { n: '03', kicker: 'التجارة والأعمال', head: 'تبي تبدأ مشروعك؟', sub: 'من السجل… لين أول طلب في متجرك', lit: REG.biz, gold: idx(4, 9), tags: ['سجل تجاري', 'عمل حر', 'متجر إلكتروني'] },
  { n: '04', kicker: 'صنّاع المحتوى', head: 'قناتك تستاهل خطة', sub: 'نبنيها معك خطوة بخطوة', lit: REG.creator, gold: idx(1, 3), tags: ['إنشاء قناة', 'خطة ٣٠ فيديو', 'مراجعة أداء'] },
  { n: '05', kicker: 'الذكاء الاصطناعي والإبداع', head: 'خلّ الذكاء الاصطناعي يشتغل معك', sub: 'فريق جاهز لمشروعك… وهوية تليق فيه', lit: REG.ai, gold: idx(5, 3), tags: ['فريق ذكاء اصطناعي', 'تدريب', 'هوية', 'موشن جرافيك'] },
  { n: '06', final: true },
];

function grid(p) {
  let s = '';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = idx(r, c), x = GX + c * STEP, y = GY + r * STEP;
    if (i >= 92) { s += `<circle cx="${x}" cy="${y}" r="2" fill="${C.hair}"/>`; continue; }
    if (p.final) { s += `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${C.teal}" stroke-opacity="0.55" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2.6" fill="${C.teal}" fill-opacity="0.8"/>`; continue; }
    if (i === p.gold) continue;
    if (p.lit.has(i)) s += `<circle cx="${x}" cy="${y}" r="${R}" fill="${C.teal}" fill-opacity="0.14" stroke="${C.teal}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="3" fill="${C.teal}"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${C.hair}" stroke-width="1.2"/>`;
  }
  // registration marks at the four corners of the field
  const x0 = GX - 46, x1 = GX + (COLS - 1) * STEP + 46, y0 = GY - 46, y1 = GY + (ROWS - 1) * STEP + 46;
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) s += `<path d="M${x - 10} ${y}H${x + 10}M${x} ${y - 10}V${y + 10}" stroke="${C.mute}" stroke-width="1"/>`;
  if (!p.final) {
    const r = Math.floor(p.gold / COLS), c = p.gold % COLS, x = GX + c * STEP, y = GY + r * STEP;
    s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y - 22}" stroke="${C.gold}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 5"/>`;
    s += `<line x1="${x1}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="${C.gold}" stroke-opacity="0.45" stroke-width="1" stroke-dasharray="2 5"/>`;
    s += `<circle cx="${x}" cy="${y}" r="34" fill="url(#glow)"/>`;
    s += `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="${C.gold}" stroke-width="1.2" stroke-opacity="0.7"/>`;
    s += `<circle cx="${x}" cy="${y}" r="${R + 1}" fill="${C.gold}"/>`;
    s += `<text x="${x}" y="${y0 - 14}" text-anchor="middle" class="mono" fill="${C.gold}" fill-opacity="0.85">C${String(c + 1).padStart(2, '0')}</text>`;
    s += `<text x="${x1 + 14}" y="${y + 5}" class="mono" fill="${C.gold}" fill-opacity="0.85">R${String(r + 1).padStart(2, '0')}</text>`;
  }
  return s;
}

function plate(p) {
  const field = `<svg width="1080" height="1350" style="position:absolute;inset:0"><defs><radialGradient id="glow"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.35"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient></defs>${grid(p)}</svg>`;
  const head = `<div class="top"><span class="mono">DABBIRHA&nbsp;&nbsp;/&nbsp;&nbsp;INDEX OF 92</span><span class="mono">${p.n}&nbsp;/&nbsp;06</span></div>`;
  if (p.final) {
    return `${head}${field}
      <div class="halo"></div>
      <img class="logo" src="data:image/png;base64,${b64(LOGO)}"/>
      <div class="final-head">عندك شغلة؟ <span style="color:${C.teal}">دبّرها!</span></div>
      <div class="foot"><span class="mono url">dabbirha.online</span><span class="ar-thin">خدمات تقنيّة · في مكان واحد</span></div>`;
  }
  const tags = p.tags.length
    ? `<div class="tags">${p.tags.map((t, i) => `<div class="tag"><span class="mono tn">${String(i + 1).padStart(2, '0')}</span><span>${t}</span></div>`).join('')}</div>`
    : '';
  return `${head}
    ${p.kicker ? `<div class="kicker">${p.kicker}</div>` : ''}
    <div class="headline ${p.n === '01' ? 'mega' : ''}">${p.head}</div>
    ${field}
    <div class="sub">${p.sub}</div>
    ${tags}
    <div class="foot"><span class="mono url">dabbirha.online</span><span class="ar-thin">اسحب&nbsp;&nbsp;←</span></div>`;
}

const css = `
@font-face{font-family:Cairo;font-weight:200;src:url(file://${LOCAL}/cairo-arabic-200-normal.ttf)}
@font-face{font-family:Cairo;font-weight:300;src:url(file://${LOCAL}/cairo-arabic-300-normal.ttf)}
@font-face{font-family:Cairo;font-weight:800;src:url(file://${LOCAL}/cairo-arabic-800-normal.ttf)}
@font-face{font-family:Cairo;font-weight:900;src:url(file://${LOCAL}/cairo-arabic-900-normal.ttf)}
@font-face{font-family:Mono;src:url(file://${FONTS}/GeistMono-Regular.ttf)}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;background:${C.ink};color:${C.bone};font-family:Cairo}
.plate{position:relative;width:1080px;height:1350px;background:radial-gradient(120% 80% at 50% 45%, ${C.ink2} 0%, ${C.ink} 70%)}
.mono{font-family:Mono;font-size:15px;letter-spacing:0.22em;color:${C.mute}}
svg .mono{font-size:13px;letter-spacing:0.18em}
.top{position:absolute;top:64px;left:80px;right:80px;display:flex;justify-content:space-between;direction:ltr;padding-bottom:18px;border-bottom:1px solid ${C.hair}}
.kicker{position:absolute;top:142px;right:80px;direction:rtl;font-weight:300;font-size:30px;color:${C.teal};letter-spacing:0.02em}
.headline{position:absolute;top:186px;right:80px;left:80px;direction:rtl;text-align:right;font-weight:800;font-size:84px;line-height:1.25}
.headline.mega{top:150px;font-size:150px;font-weight:900;line-height:1.15}
.sub{position:absolute;top:1004px;right:80px;left:80px;direction:rtl;text-align:right;font-weight:300;font-size:36px;color:rgba(233,238,240,0.78)}
.tags{position:absolute;top:1080px;right:80px;left:80px;direction:rtl;display:flex;flex-wrap:wrap;gap:14px 40px}
.tag{display:flex;align-items:baseline;gap:10px;font-weight:300;font-size:30px;color:${C.bone}}
.tn{font-size:12px;color:${C.teal};letter-spacing:0.1em}
.foot{position:absolute;bottom:64px;left:80px;right:80px;display:flex;justify-content:space-between;align-items:center;padding-top:20px;border-top:1px solid ${C.hair}}
.url{color:${C.bone};letter-spacing:0.16em;font-size:16px}
.ar-thin{direction:rtl;font-weight:300;font-size:24px;color:${C.mute}}
.halo{position:absolute;left:540px;top:690px;width:520px;height:520px;margin:-260px 0 0 -260px;border-radius:50%;background:radial-gradient(circle, ${C.ink} 48%, rgba(10,21,33,0.85) 62%, rgba(10,21,33,0) 72%)}
.logo{position:absolute;left:540px;top:690px;width:330px;height:330px;margin:-165px 0 0 -165px;filter:drop-shadow(0 0 40px rgba(60,194,187,0.45))}
.final-head{position:absolute;top:1046px;left:80px;right:80px;direction:rtl;text-align:center;font-weight:900;font-size:82px}
`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  for (const p of PLATES) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="plate">${plate(p)}</div></body></html>`;
    const f = path.join(OUT, `plate-${p.n}.html`);
    fs.writeFileSync(f, html);
    await pg.goto('file://' + f);
    await pg.evaluate(async () => {
      await document.fonts.ready;
      const h = document.querySelector('.headline');
      if (h) { h.style.whiteSpace = 'nowrap'; let fs = parseFloat(getComputedStyle(h).fontSize); while (h.scrollWidth > h.clientWidth && fs > 56) { fs -= 2; h.style.fontSize = fs + 'px'; } }
    });
    await pg.waitForTimeout(300);
    await pg.screenshot({ path: path.join(OUT, `slide-${p.n}.png`) });
    fs.unlinkSync(f);
  }
  await b.close();
  console.log('done');
})();
