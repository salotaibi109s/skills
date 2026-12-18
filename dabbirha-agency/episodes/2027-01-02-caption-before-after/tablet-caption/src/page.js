
const mctx = mkCanvas(10, 10).getContext("2d");
// ---------- Arabic lettering: the shaped line is drawn whole, then revealed right to left by the pencil's sweep ----------
function AR(s, xr, y, size, o, t0, d) {
  const wt = o.wt || 600, lay = o.layer || 'graph', k = o.k ?? 0.9, align = o.align || 'right';
  mctx.font = `${wt} ${size}px MH`; let wd = mctx.measureText(s).width;
  if (o.maxW && wd > o.maxW) { size *= o.maxW / wd; mctx.font = `${wt} ${size}px MH`; wd = mctx.measureText(s).width; }
  if (align === 'center') xr += wd / 2; else if (align === 'left') xr += wd;
  const ltr = !/[\u0600-\u06FF]/.test(s);
  const bx = xr - wd - size * 0.15, by = y - size * 1.15, bw = wd + size * 0.3, bh = size * 1.75;
  const x0 = Math.max(0, Math.floor(PX(bx))), y0 = Math.max(0, Math.floor(PY(by))), x1 = Math.min(BW, Math.ceil(PX(bx + bw))), y1 = Math.min(BH, Math.ceil(PY(by + bh))), w = x1 - x0, h = y1 - y0;
  const cvs = mkCanvas(w, h), g = cvs.getContext('2d', { willReadFrequently: true });
  g.setTransform(S, 0, 0, S, -X0 * S - x0, -Y0 * S - y0);
  g.font = `${wt} ${size}px MH`; g.direction = ltr ? 'ltr' : 'rtl'; g.textAlign = ltr ? 'left' : 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
  g.fillText(s, ltr ? xr - wd : xr, y);
  const id = g.getImageData(0, 0, w, h).data, M = new Float32Array(w * h); for (let i = 0; i < w * h; i++) M[i] = id[i * 4 + 3] / 255;
  const seed = rnd(0, 99), box = [xr - wd, y - size * 0.95, xr, y + size * 0.35];
  const front = p => xr - p * (wd + size * 0.2);
  const e = { t0, d: d ?? Math.max(0.35, wd / (o.cps || 620)), kind: 'write', T: { s, box }, wx: [xr - wd / 2, y],
    nib: p => [front(p) + size * 0.05, y - size * (0.28 + 0.22 * Math.sin(p * wd / size * 7 + seed))],
    apply(prog) {
      const fx = PX(front(clamp(prog))), soft = size * 0.12 * S, buf = TG.L[lay];
      for (let yy = 0; yy < h; yy++) { const row = yy * w, o2 = (yy + y0) * BW + x0, jit = (vn(yy / 9, seed) - 0.5) * size * 0.1 * S;
        for (let xx = 0; xx < w; xx++) { const m = M[row + xx]; if (!m) continue; const gx = xx + x0;
          const a = prog >= 1 ? 1 : clamp((gx - fx + jit) / soft); if (a <= 0) continue; const v = m * a * k, q = o2 + xx; buf[q] = buf[q] + v - buf[q] * v; } }
    } };
  addEl(e); e.w = wd; e.size = size; return e;
}
// eraser: clears pencil and colour inside a shape, top to bottom, the stylus scrubbing side to side
function ERASE(poly, t0, d, names = ['light', 'graph', 'coral']) {
  const P = poly.map(([x, y]) => [PX(x), PY(y)]), [a, b, c, dd] = bbox(P);
  const x0 = Math.max(0, Math.floor(a) - 1), y0 = Math.max(0, Math.floor(b) - 1), x1 = Math.min(BW, Math.ceil(c) + 1), y1 = Math.min(BH, Math.ceil(dd) + 1), w = x1 - x0, h = y1 - y0;
  const cvs = mkCanvas(w, h), g = cvs.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.beginPath(); polyPath(g, P, 1, -x0, -y0); g.fill();
  const id = g.getImageData(0, 0, w, h).data, M = new Float32Array(w * h); for (let i = 0; i < w * h; i++) M[i] = id[i * 4 + 3] / 255;
  const [wa, wb, wc, wd] = bbox(poly), rows = 7;
  return addEl({ t0, d, kind: 'erase', wx: [(wa + wc) / 2, (wb + wd) / 2],
    nib: p => { const r = p * rows, k = Math.floor(r), u = r - k, dir = k % 2 ? -1 : 1; return [lerp(dir > 0 ? wc : wa, dir > 0 ? wa : wc, u), lerp(wb, wd, Math.min(1, (k + 0.5) / rows))]; },
    apply(prog) {
      const lim = Math.floor(clamp(prog) * h);
      for (const nm of names) { const buf = TG.L[nm]; for (let y = 0; y < lim; y++) for (let x = 0; x < w; x++) { const m = M[y * w + x]; if (m) buf[(y + y0) * BW + x + x0] *= 1 - m; } }
      TG.fx.save(); TG.fx.globalCompositeOperation = 'destination-out'; TG.fx.beginPath(); TG.fx.rect(x0, y0, w, lim); TG.fx.clip(); TG.fx.beginPath(); polyPath(TG.fx, P); TG.fx.fill(); TG.fx.restore();
    } });
}
function rrect(x0, y0, x1, y1, r, n = 6) {   // rounded rectangle as a closed outline, starting top right going anticlockwise (RTL hand)
  const P = [], q = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + Math.PI / 2 * i / n; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  q(x1 - r, y0 + r, -Math.PI / 2); q(x1 - r, y1 - r, 0); q(x0 + r, y1 - r, Math.PI / 2); q(x0 + r, y0 + r, Math.PI);
  return P.map(([x, y]) => [x, y]).reverse().reverse();
}
function wobblyLine(x0, y, x1, amp = 1.2) { const P = []; for (let i = 0; i <= 8; i++) P.push([lerp(x0, x1, i / 8), y + rnd(-amp, amp)]); return P; }
// hashtags flowing right to left, wrapping
function tagFlow(tags, xr, xl, y, size, gap, lh) {
  mctx.font = `500 ${size}px MH`; let x = xr, yy = y; const out = [];
  for (const s of tags) { const w = mctx.measureText(s).width; if (x - w < xl) { x = xr; yy += lh; } out.push({ s, xr: x, y: yy, w }); x -= w + gap; }
  return out;
}

// ---------- the page ----------
// One slate: each section is written in the middle of the page, and erased before the next one starts,
// so the viewer only ever has one thing to read.
const CUE = {}; let CAM = [], DYN = [], SFX = [];
function buildPage() {
  R = mulberry(20270102);
  const SLATE = [[90, 330], [990, 330], [990, 1560], [90, 1560]];
  const wipe = t0 => ERASE(SLATE, t0, 0.5);

  // ================= H hook (0–4) =================
  AR('نفس الفيديو، ونفس الموضوع…', 540, 800, 52, { wt: 500, align: 'center', maxW: 680 }, 0.2, 1.35);
  const q = AR('وش الفرق؟', 540, 970, 112, { align: 'center' }, 1.75, 0.9);
  circleStroke(540, 935, q.w * 0.58, { layer: 'coral', w: 4, ry: 88, turn: 1.12, a0: -0.4 }, 2.75, 0.55);

  // ================= S1 before (4–13) =================
  const cx0 = 320, cx1 = 900, cy0 = 520, cy1 = 1150;
  wipe(T.S1);
  const t1 = T.S1 + 0.55;
  AR('قبل', cx1, 485, 52, {}, t1, 0.35);
  const card = rrect(cx0, cy0, cx1, cy1, 34);
  PEN(card.concat([card[0], card[1]]), { w: 3.0, ta: 0.04, tb: 0.04, wob: 0.6 }, t1 + 0.4, 0.9);
  circleStroke(cx1 - 62, cy0 + 48, 22, { w: 2.2 }, t1 + 1.35, 0.25);
  PEN([[cx1 - 56, cy0 + 37], [cx1 - 74, cy0 + 48], [cx1 - 56, cy0 + 59], [cx1 - 56, cy0 + 37]], { w: 2.0, smooth: false }, t1 + 1.6, 0.15);
  PEN(wobblyLine(cx1 - 240, cy0 + 48, cx1 - 105), { layer: 'light', w: 5, p: 0.7 }, t1 + 1.75, 0.2);
  PEN(wobblyLine(cx0 + 36, cy0 + 92, cx1 - 36), { layer: 'light', w: 1.6, p: 0.6 }, t1 + 1.95, 0.22);
  BLOB(rrect(cx0 + 6, cy0 + 6, cx1 - 6, cy1 - 6, 30), C.dull, { dx: 8, dy: 6, a: 0.55, ang: -0.35, sp: 13, stop: 0.86 }, t1 + 2.2, 1.2);
  AR('فيديو عن أدوات الذكاء الاصطناعي', cx1 - 40, cy0 + 185, 42, { maxW: 500 }, t1 + 2.6, 1.1);
  const tagsB = ['#ذكاء_اصطناعي', '#fyp', '#viral', '#explore', '#foryou', '#tiktok', '#ترند', '#اكسبلور'];
  const flowB = tagFlow(tagsB, cx1 - 40, cx0 + 36, cy0 + 285, 36, 22, 66);
  flowB.forEach((f, i) => AR(f.s, f.xr, f.y, 36, { wt: 500, layer: 'light', k: 1 }, t1 + 3.8 + i * 0.2, 0.18));
  flowB.slice(1).forEach((f, i) => PEN(wobblyLine(f.xr + 4, f.y - 12, f.xr - f.w - 4, 2), { layer: 'coral', w: 3.4, ta: 0.05, tb: 0.05 }, t1 + 5.8 + i * 0.2, 0.16));
  const keep = flowB[0];
  PEN(wobblyLine(keep.xr, keep.y + 12, keep.xr - keep.w, 1.5), { layer: 'coral', w: 3, ta: 0.1, tb: 0.1 }, t1 + 7.3, 0.3);
  AR('٨ هاشتاقات… وتيك توك ما يدري وش موضوعك', 540, cy1 + 95, 40, { layer: 'coral', align: 'center', maxW: 760 }, t1 + 7.7, 1.0);

  // ================= S2 the prompt (13–26) =================
  wipe(T.S2);
  const t2 = T.S2 + 0.55, py0 = 620;
  const rules = ['أول سطر يوقف التمرير', 'ثاني سطر: وش يستفيد المشاهد', 'سؤال واحد للتعليقات', '٥ هاشتاقات: ٢ عامة و٣ عن الموضوع', 'بلهجة سعودية'];
  const hdr = AR('الأمر لكلود:', 880, py0, 64, {}, t2, 0.7);
  PEN(wobblyLine(880, py0 + 20, 880 - hdr.w, 1.5), { layer: 'coral', w: 3.2 }, t2 + 0.75, 0.3);
  const rt = [1.4, 3.4, 5.4, 7.4, 9.6];
  rules.forEach((r, i) => {
    const y = py0 + 125 + i * 100;
    circleStroke(850, y - 16, 29, { layer: 'coral', w: 2.6, turn: 1.1 }, T.S2 + rt[i], 0.3);
    AR('١٢٣٤٥'[i], 850, y - 2, 38, { layer: 'coral', align: 'center' }, T.S2 + rt[i] + 0.2, 0.2);
    AR(r, 800, y, 44, { maxW: 620 }, T.S2 + rt[i] + 0.4, 1.05);
  });

  // ================= S3 after (26–36) =================
  wipe(T.S3 + 0.1);
  const t3 = T.S3 + 0.7;
  AR('بعد', cx1, 485, 52, { layer: 'coral' }, t3, 0.35);
  PEN(card.concat([card[0], card[1]]), { w: 3.0, ta: 0.04, tb: 0.04, wob: 0.6 }, t3 + 0.3, 0.6);
  BLOB(rrect(cx0 + 6, cy0 + 6, cx1 - 6, cy1 - 6, 30), C.mustard, { dx: 8, dy: 6, a: 0.85, ang: -0.35, sp: 15 }, t3 + 0.9, 0.8);
  const a1 = AR('١٠ أدوات تستاهل… ووحدة لا تقرب منها', cx1 - 36, cy0 + 120, 40, { maxW: 510 }, t3 + 1.8, 1.1);
  AR('احفظ القائمة وارجع لها', cx1 - 36, cy0 + 230, 38, { wt: 500 }, t3 + 3.0, 0.7);
  AR('وأنت تختار أداتك الجاية', cx1 - 36, cy0 + 285, 38, { wt: 500 }, t3 + 3.7, 0.7);
  AR('وش الأداة اللي ما تستغني عنها؟', cx1 - 36, cy0 + 395, 40, { maxW: 510 }, t3 + 4.5, 1.0);
  const tagsA = ['#ذكاء_اصطناعي', '#تقنية', '#أدوات_الذكاء_الاصطناعي', '#صناعة_محتوى', '#كلود'];
  tagFlow(tagsA, cx1 - 36, cx0 + 24, cy0 + 500, 28, 14, 50).forEach((f, i) => AR(f.s, f.xr, f.y, 28, { wt: 500, layer: 'light', k: 1 }, t3 + 5.6 + i * 0.18, 0.18));
  [['فضول', cy0 + 105], ['حفظ', cy0 + 245], ['نقاش', cy0 + 380]].forEach(([s, y], i) => {
    const t = t3 + 6.8 + i * 0.55;
    AR(s, 290, y + 14, 44, { layer: 'coral' }, t, 0.3);
    arrow([[296, y], [310, y - 4], [cx0 + 26, y + 2]], { layer: 'coral', w: 3.2, head: 12 }, t + 0.32, 0.2);
  });

  // ================= S4 (36–42): «صوّرها» =================
  wipe(T.S4);
  const t4 = T.S4 + 0.55, camY = 760;
  const body = rrect(390, camY - 80, 690, camY + 105, 26);
  PEN(body.concat([body[0]]), { w: 3.2 }, t4, 0.55);
  PEN([[475, camY - 80], [492, camY - 118], [588, camY - 118], [605, camY - 80]], { w: 2.8, smooth: false }, t4 + 0.55, 0.2);
  circleStroke(540, camY + 12, 62, { w: 3 }, t4 + 0.75, 0.3);
  circleStroke(540, camY + 12, 28, { w: 2, layer: 'light' }, t4 + 1.05, 0.15);
  BLOB(ell(540, camY + 12, 62, 62, 0, 0, TAU, 30), C.blush, { dx: 6, dy: 5, a: 0.8, sp: 9 }, t4 + 1.2, 0.3);
  AR('صوّرها', 540, 1050, 96, { align: 'center' }, t4 + 1.6, 0.6);
  AR('وجرّبه على فيديوك الجاي', 540, 1150, 46, { wt: 500, align: 'center' }, t4 + 2.3, 0.8);

  // ================= S5 (42–45.5): the title =================
  wipe(T.S5);
  const t5 = T.S5 + 0.5, ty = 900;
  BLOB([[270, ty - 100], [810, ty - 106], [816, ty + 26], [266, ty + 30]], C.mustard, { dx: 10, dy: 8, a: 0.9, sp: 12, ang: -0.2 }, t5, 0.5);
  AR('أمر واحد', 540, ty, 128, { align: 'center' }, t5 + 0.5, 0.7);
  CUE.logoT = t5 + 1.3;

  // ================= camera: the slate stays near the middle; small gestures between sections =================
  const M = { x: 540, y: 880 };
  CAM = [
    { t: 0, x: 540, y: 880, z: 1.3, r: -0.6, k: 'd' },
    { t: 2.7, x: 540, y: 885, z: 1.36, r: -0.4, k: 'd' },
    { t: 2.9, x: 540, y: 900, z: 1.45, r: -0.4, k: 'p' },
    { t: 3.7, x: 540, y: 900, z: 1.47, r: -0.4, k: 'd' },
    { t: 4.5, x: 560, y: 860, z: 1.3, r: 0.5, k: 'g' },
    { t: 12.5, x: 560, y: 860, z: 1.34, r: 0.3, k: 'd' },
    { t: 13.4, x: 545, y: 860, z: 1.32, r: -0.5, k: 'g' },
    { t: 25.4, x: 545, y: 860, z: 1.36, r: -0.3, k: 'd' },
    { t: 26.4, x: 590, y: 860, z: 1.3, r: 0.5, k: 'g' },
    { t: 35.4, x: 590, y: 860, z: 1.34, r: 0.3, k: 'd' },
    { t: 36.4, x: 540, y: 900, z: 1.35, r: 0.0, k: 'g' },
    { t: 41.6, x: 540, y: 900, z: 1.4, r: 0.0, k: 'd' },
    { t: 42.4, x: 540, y: 950, z: 1.45, r: -0.4, k: 'g' },
    { t: T.END, x: 540, y: 955, z: 1.5, r: -0.3, k: 'd' }];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: CUE.logoT, type: 'done', d: 0, pan: 0 });

  DYN.push({ t0: CUE.logoT, t1: T.END + 1, draw(t, c) {
    if (!LOGO) return; const u = eo((t - CUE.logoT) / 0.35), [X, Y] = toScreen(c, 540, 1090);
    const w = 300 * c.z * (0.9 + 0.1 * u), h = w * LOGO.height / LOGO.width;
    ctx.save(); ctx.globalAlpha = u; ctx.translate(X, Y); ctx.rotate(c.r - 0.03); ctx.drawImage(LOGO, -w / 2, -h / 2, w, h);
    ctx.font = `500 ${30 * c.z}px MH`; ctx.fillStyle = '#6a5a4e'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillText('Dabbirah.online', 0, h / 2 + 34 * c.z); ctx.restore(); } });
}
