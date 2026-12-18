// «قبل وبعد: الكابشن» — Risograph Print, 1080×1920
// Plates: R = blue (structure, always on), G = yellow (the "after" plate), B = fluorescent pink (the "prompt" plate)
import { makeRiso, INK } from './riso.js';
import { W, H, plate, g, clear, rrect, line, circle, over, PAPERINK } from './draw.js';
import { clamp, lerp, seg, ss, eio, eo, hash } from '/core/lib.js';

const out = document.getElementById('c');
const print = makeRiso(out, W, H);
await Promise.all(['800 60px Almarai', '700 60px Almarai', '600 40px Plex'].map(f => document.fonts.load(f, 'ابجد abc #')));
const logo = new Image(); logo.src = 'logo-mark.png'; await logo.decode();
// logo alpha → blue-plate density
const logoC = document.createElement('canvas'); logoC.width = logo.width; logoC.height = logo.height;
{ const c = logoC.getContext('2d'); c.drawImage(logo, 0, 0); const d = c.getImageData(0, 0, logoC.width, logoC.height);
  for (let i = 0; i < d.data.length; i += 4) { const a = d.data[i + 3]; d.data[i] = a; d.data[i + 1] = 0; d.data[i + 2] = 0; d.data[i + 3] = a; }
  c.putImageData(d, 0, 0); }

// ───────── Timeline (re-timed from the voice later) ─────────
const T = window.T_OVERRIDE || { H: 0, S1: 4, S2: 13, S3: 26, S4: 36, S5: 42, END: 45.5 };
const DUR = T.END;
const SHOTS = [['hook', T.H, T.S1], ['before', T.S1, T.S2], ['prompt', T.S2, T.S3], ['after', T.S3, T.S4], ['shot', T.S4, T.S5], ['end', T.S5, T.END]];
const shotAt = t => SHOTS.findIndex(s => t >= s[1] && t < s[2]) < 0 ? SHOTS.length - 1 : SHOTS.findIndex(s => t >= s[1] && t < s[2]);

// hashtags struck in "before", in order
const BEFORE_TAGS = ['#ذكاء_اصطناعي', '#fyp', '#viral', '#explore', '#foryou', '#tiktok', '#ترند', '#اكسبلور'];
const STRUCK = [1, 2, 3, 4, 5, 6, 7];
const PROMPT = ['أول سطر يوقف التمرير', 'ثاني سطر: وش يستفيد المشاهد', 'سؤال واحد للتعليقات', '٥ هاشتاقات: ٢ عامة و٣ للموضوع', 'بلهجة سعودية'];
const AFTER = ['١٠ أدوات تستاهل… ووحدة لا تقرب منها', 'احفظ القائمة وارجع لها وأنت تختار أداتك الجاية', 'وش الأداة اللي ما تستغني عنها؟'];
const AFTER_TAGS = ['#ذكاء_اصطناعي', '#تقنية', '#أدوات_الذكاء_الاصطناعي', '#صناعة_محتوى', '#كلود'];
const STAMPS = ['فضول', 'حفظ', 'نقاش'];

// times inside shots (fractions of the shot, so a re-time keeps the choreography)
const at = (a, b, f) => a + (b - a) * f;
const tStrike = i => at(T.S1, T.S2, .38 + i * .075);
const tPrompt = i => at(T.S2, T.S3, .16 + i * .15);
const tAfter = i => at(T.S3, T.S4, .08 + i * .1);
const tStamp = i => at(T.S3, T.S4, .42 + i * .16);

// ───────── Events (sound) ─────────
const EV = [];
const ev = (t, type, o = {}) => EV.push({ t: +t.toFixed(3), type, ...o });
ev(0.05, 'feed'); ev(0.45, 'feed'); ev(0.85, 'feed'); ev(1.2, 'drum', { plate: 'all' });
ev(T.S1, 'drum', { plate: 'blue' });
STRUCK.forEach((k, i) => ev(tStrike(i), 'cut'));
ev(T.S2, 'roller', { plate: 'pink' }); PROMPT.forEach((_, i) => ev(tPrompt(i), 'tick'));
ev(T.S3 - .65, 'silence', { t1: T.S3 });
ev(T.S3, 'drum', { plate: 'yellow' }); STAMPS.forEach((_, i) => ev(tStamp(i), 'stamp'));
ev(T.S4, 'sheet'); ev(T.S5, 'lift'); ev(T.S5 + .5, 'lift');
const KICKS = [[1.2, 14], [T.S1, 9], [T.S2, 10], [T.S3, 16], ...STAMPS.map((_, i) => [tStamp(i), 7]), [T.S4, 6], [T.S5 + 1.2, 6]];

// ───────── Print parameters ─────────
function regist(t) {
  const st = shotAt(t) * 10 + 3;
  const base = [[0, 0], [3, -2], [-3, 2.5]];
  const off = base.map((b, i) => [b[0] + (hash(st * 3 + i) - .5) * (i ? 3 : 1), b[1] + (hash(st * 7 + i + 50) - .5) * (i ? 3 : 1)]);
  for (const [tk, amp] of KICKS) {
    const x = t - tk; if (x < 0 || x > .5) continue;
    const e = Math.exp(-x * 11) * Math.cos(x * 34);
    for (let i = 0; i < 3; i++) { const a = hash(tk * 13 + i * 5) * 6.283; off[i][0] += Math.cos(a) * amp * e * (i ? 1 : .5); off[i][1] += Math.sin(a) * amp * e * (i ? 1 : .5); }
  }
  // hook: three ghosts converge and snap at 1.2
  if (t < 1.2) { const d = 1 - eio(seg(t, 0, 1.2)); const dv = [[-40, -70], [60, 40], [-30, 80]]; for (let i = 0; i < 3; i++) { off[i][0] += dv[i][0] * d; off[i][1] += dv[i][1] * d; } }
  // the held moment before the yellow plate: drift apart, snap on the downbeat
  if (t >= T.S3 - .65 && t < T.S3) { const d = ss(seg(t, T.S3 - .65, T.S3 - .05)); const dv = [[-4, 3], [16, -10], [-14, 11]]; for (let i = 0; i < 3; i++) { off[i][0] += dv[i][0] * d; off[i][1] += dv[i][1] * d; } }
  // "screenshot" breath shot: slow drift
  if (t >= T.S4 && t < T.S5) { const d = Math.sin(seg(t, T.S4, T.S5) * Math.PI) * .8; const dv = [[0, 0], [10, -6], [-9, 7]]; for (let i = 0; i < 3; i++) { off[i][0] += dv[i][0] * d; off[i][1] += dv[i][1] * d; } }
  return off;
}
function plates(t) {
  const sw = a => lerp(-60, W + 200, eio(seg(t, a, a + .5)));
  const hook = t < T.S1;
  const lift = i => 1 - eio(seg(t, T.S5 + i * .5, T.S5 + .4 + i * .5));
  return {
    gate: [1, hook || t >= T.S3 ? (t >= T.S5 ? lift(0) : 1) : 0, hook || t >= T.S2 ? (t >= T.S5 ? lift(1) : 1) : 0],
    sweep: [1e5, t >= T.S3 && t < T.S3 + 1 ? sw(T.S3) : 1e5, t >= T.S2 && t < T.S2 + 1 ? sw(T.S2) : 1e5],
  };
}

// ───────── Helpers ─────────
const B = (v = 1) => [v, 0, 0], Y = (v = 1) => [0, v, 0], P = (v = 1) => [0, 0, v];
const PAPER = PAPERINK;
const RIGHT = W - 90, LEFT = 90;
const step = t => Math.floor(t * 12) / 12;
function txt(s, x, y, size, c, { w = 800, fam = 'Almarai', align = 'right', base = 'alphabetic' } = {}) {
  g.font = `${w} ${size}px ${fam}`; g.direction = /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr'; g.textAlign = align; g.textBaseline = base;
  g.fillStyle = Array.isArray(c) ? `rgb(${c.map(v => Math.round(clamp(v, 0, 1) * 255)).join(',')})` : c;
  g.fillText(s, x, y);
  g.direction = 'ltr';
}
function tw(s, size, w = 800, fam = 'Almarai') { g.font = `${w} ${size}px ${fam}`; g.direction = 'rtl'; const m = g.measureText(s).width; g.direction = 'ltr'; return m; }
function fit(s, size, maxW, w = 800) { let z = size; while (z > 30 && tw(s, z, w) > maxW) z -= 2; return z; }
// roller wipe from the right (RTL reading direction): reveal 0..1
function wipe(p, y0, y1, fn) { if (p <= 0) return; g.save(); const w = W * eo(clamp(p, 0, 1)); g.beginPath(); g.rect(W - w, y0, w, y1 - y0); g.clip(); fn(); g.restore(); }
// hashtag pill: solid ink with paper-white text
function pill(s, xr, y, size, c, o = {}) {
  const w = tw(s, size, 700) + size * 1.1, h = size * 1.7;
  rrect(xr - w, y, w, h, h / 2, c);
  txt(s, xr - size * .55, y + h * .68, size, o.tc || PAPER, { w: 700 });
  return w;
}
function flow(tags, xr, xl, y, size, gap, cb) {   // lays pills right→left, wrapping
  let x = xr, yy = y; const pos = [];
  for (let i = 0; i < tags.length; i++) {
    const w = tw(tags[i], size, 700) + size * 1.1;
    if (x - w < xl) { x = xr; yy += size * 1.7 + gap; }
    pos.push([x, yy, w]); x -= w + gap;
  }
  pos.forEach((p, i) => cb(tags[i], p[0], p[1], p[2], i));
  return yy + size * 1.7;
}
const cam = (z, px, py, dy = 0) => g.setTransform(z, 0, 0, z, px * (1 - z), py * (1 - z) + dy);

// ───────── Shots ─────────
const SHOT = {
  hook(t) {
    // big «أمر واحد» on all three plates (ghosts converge via registration), «قبل» solid vs «بعد» knockout
    txt('نفس الفيديو، نفس الموضوع', W / 2, 520, 62, B(), { w: 700, align: 'center' });
    // title double-hit: blue + pink overprint, yellow block behind
    rrect(120, 650, W - 240, 330, 40, Y(1));
    txt('أمر واحد', W / 2, 890, 230, B(), { align: 'center' });
    over(() => txt('أمر واحد', W / 2 - 6, 884, 230, P(.9), { align: 'center' }));
    // before / after chips
    const yb = 1180;
    rrect(W / 2 + 30, yb, 360, 170, 30, B());
    txt('قبل', W / 2 + 210, yb + 118, 96, PAPER, { align: 'center' });
    rrect(W / 2 - 390, yb, 360, 170, 30, B(.35));
    rrect(W / 2 - 382, yb + 8, 344, 154, 24, PAPER);
    txt('بعد', W / 2 - 210, yb + 118, 96, B(), { align: 'center' });
    // arrow between
    const k = eo(seg(t, 1.3, 1.9));
    line([[W / 2 + 18, yb + 85], [W / 2 + 18 - 40 * k, yb + 85]], 10, B());
    txt('الفرق كله هنا', W / 2, 1540, 58, B(), { w: 700, align: 'center' });
    over(() => line([[300, 1565], [780, 1565]], 14, P(.85)));
  },
  before(t) {
    const p = seg(t, T.S1, T.S2);
    cam(1 + .05 * ss(p), W / 2, 900);
    txt('قبل', RIGHT, 330, 180, B());
    txt('كابشن عادي', RIGHT, 420, 54, B(), { w: 700 });
    // the caption card: blue 15% tint
    rrect(LEFT, 520, W - 180, 1020, 44, B(.16));
    txt('فيديو عن أدوات الذكاء الاصطناعي', RIGHT - 50, 660, fit('فيديو عن أدوات الذكاء الاصطناعي', 60, RIGHT - LEFT - 140), B(), { w: 800 });
    line([[RIGHT - 50, 720], [LEFT + 50, 720]], 4, B(.4));
    const yEnd = flow(BEFORE_TAGS, RIGHT - 50, LEFT + 50, 780, 46, 22, (s, xr, y, w, i) => {
      const k = STRUCK.indexOf(i), ts = k >= 0 ? tStrike(k) : 1e9;
      const struck = t >= ts;
      pill(s, xr, y, 46, struck ? PAPER : B(), { tc: struck ? B() : PAPER });
      if (t >= ts - .12) {   // knockout knife line crosses the pill
        const q = eo(seg(t, ts - .12, ts));
        const h = 46 * 1.7, a = [xr + 10, y + h * .75], b2 = [xr - w - 10, y + h * .25];
        line([a, [lerp(a[0], b2[0], q), lerp(a[1], b2[1], q)]], 7, t >= ts ? B(.9) : PAPER, 'butt');
      }
    });
    // what's wrong, in one line
    const n = STRUCK.filter((_, i) => t >= tStrike(i)).length;
    if (n > 0) {
      wipe(seg(t, tStrike(0), tStrike(0) + .4), yEnd + 60, yEnd + 260, () => {
        txt('وش موضوعك بالضبط؟', RIGHT - 50, yEnd + 140, 70, B(), { w: 800 });
        txt(`${['٠','١','٢','٣','٤','٥','٦','٧'][n]} هاشتاقات عامة ما تقول لتيك توك`, RIGHT - 50, yEnd + 220, 42, B(), { w: 700 });
      });
    }
  },
  prompt(t) {
    const p = seg(t, T.S2, T.S3);
    cam(1, W / 2, 960, -60 * ss(p));
    // header, pink with a blue double-hit
    txt('الأمر', RIGHT, 330, 180, P());
    over(() => txt('الأمر', RIGHT - 7, 324, 180, B()));
    txt('حطيته في كلود', RIGHT, 420, 54, B(), { w: 700 });
    // card: pink tint
    rrect(LEFT, 500, W - 180, 1180, 44, P(.18));
    txt('اكتب كابشن تيك توك لهالفيديو:', RIGHT - 50, 610, 52, B(), { w: 800 });
    PROMPT.forEach((s, i) => {
      const t0 = tPrompt(i), y = 720 + i * 180;
      wipe(seg(t, t0, t0 + .45), y - 20, y + 150, () => {
        circle(RIGHT - 95, y + 60, 48, P());
        txt(['١', '٢', '٣', '٤', '٥'][i], RIGHT - 95, y + 82, 58, PAPER, { align: 'center' });
        over(() => txt(s, RIGHT - 170, y + 80, fit(s, 54, RIGHT - 170 - LEFT - 40), B(), { w: 800 }));
      });
    });
  },
  after(t) {
    // the yellow plate: header on a solid yellow band, blue text overprints to green
    rrect(0, 170, W, 340, 0, Y());
    txt('بعد', RIGHT, 370, 180, B());
    over(() => txt('بعد', RIGHT - 8, 363, 180, P(.7)));
    txt('نفس الفيديو، بعد الأمر', RIGHT, 460, 54, B(), { w: 700 });
    // caption card: yellow tint, blue text
    rrect(LEFT, 540, W - 180, 1140, 44, Y(.45));
    AFTER.forEach((s, i) => {
      const t0 = tAfter(i), y = 680 + i * 230;
      const size = i === 0 ? 62 : 50;
      wipe(seg(t, t0, t0 + .5), y - 80, y + 90, () => {
        // wrap the long middle line
        if (tw(s, size) > W - 470) {
          const words = s.split(' '); let a = '', b = ''; for (const w of words) { if (tw((a + ' ' + w).trim(), size) < W - 470 && !b) a = (a + ' ' + w).trim(); else b = (b + ' ' + w).trim(); }
          txt(a, RIGHT - 50, y, size, B(), { w: 800 }); txt(b, RIGHT - 50, y + size * 1.3, size, B(), { w: 800 });
        } else txt(s, RIGHT - 50, y, size, B(), { w: 800 });
      });
      // stamp: pink disc, rotated, lands with a kick
      const ts = tStamp(i);
      if (t >= ts) {
        const k = 1 + .25 * Math.exp(-(t - ts) * 14);
        g.save(); const sx = LEFT + 120, sy = y + 10; g.translate(sx, sy); g.rotate(-.18 + i * .12); g.scale(k, k);
        over(() => { g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.lineWidth = 12; g.strokeStyle = 'rgb(0,0,230)'; g.stroke(); });
        over(() => txt(STAMPS[i], 0, 18, 50, P(.95), { align: 'center' }));
        g.restore();
      }
    });
    const y0 = 1360;
    flow(AFTER_TAGS, RIGHT - 50, LEFT + 50, y0, 42, 18, (s, xr, y, w, i) => {
      const t0 = tAfter(3) + i * .12;
      if (t >= t0) { const k = eo(seg(t, t0, t0 + .2)); g.save(); g.translate(xr - w / 2, y + 36); g.scale(k, k); g.translate(-(xr - w / 2), -(y + 36)); pill(s, xr, y, 42, P()); g.restore(); }
    });
  },
  shot(t) {
    const p = seg(t, T.S4, T.S5);
    const z = lerp(1.12, .96, eio(p));
    cam(z, W / 2, 900);
    txt('صوّرها', W / 2, 360, 170, B(), { align: 'center' });
    over(() => txt('صوّرها', W / 2 - 7, 353, 170, P(.85), { align: 'center' }));
    // a printed card with the whole prompt
    rrect(LEFT + 20, 470, W - 220, 980, 40, P(.16));
    txt('اكتب كابشن تيك توك لهالفيديو: [وصف الفيديو]', RIGHT - 70, 570, 40, B(), { w: 800 });
    PROMPT.forEach((s, i) => { const y = 680 + i * 120; circle(RIGHT - 100, y - 14, 30, P()); txt(['١','٢','٣','٤','٥'][i], RIGHT - 100, y + 2, 38, PAPER, { align: 'center' }); txt(s, RIGHT - 150, y, fit(s, 44, RIGHT - 150 - LEFT - 60, 700), B(), { w: 700 }); });
    // camera pictogram (blue body, paper lens, pink flash on the beat)
    const cx = W / 2, cy = 1640;
    rrect(cx - 130, cy - 80, 260, 170, 28, B()); rrect(cx - 60, cy - 110, 120, 40, 10, B());
    circle(cx, cy + 5, 58, PAPER); circle(cx, cy + 5, 34, B(.5));
    const fl = Math.exp(-Math.max(0, t - (T.S4 + .9)) * 6) * (t >= T.S4 + .9 ? 1 : 0);
    if (fl > .05) over(() => circle(cx + 90, cy - 50, 30 + 40 * (1 - fl), P(fl)));
  },
  end(t) {
    txt('وقل لي وش طلع معك', W / 2, 520, 76, B(), { w: 800, align: 'center' });
    over(() => rrect(W / 2 - 300, 560, 600, 20, 10, P(.85)));
    const s = 760, x = W / 2 - s / 2, y = 760;
    g.drawImage(logoC, x, y, s, s * logoC.height / logoC.width);
    txt('Dabbirah.online', W / 2, 1420, 56, B(), { w: 700, align: 'center' });
  },
};

function renderFilm(t) {
  clear();
  g.setTransform(1, 0, 0, 1, 0, 0);
  const i = shotAt(t), name = SHOTS[i][0];
  SHOT[name](t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  return { ...plates(t), off: regist(t), seed: step(t) * 37.1, sheet: i * 3.7 + 1, period: 7, boil: .35 };
}

window.DUR = DUR; window.EV = EV;
window.render = t => print(plate, renderFilm(t));
window.TEXTS = () => [];
window.READY = true;
