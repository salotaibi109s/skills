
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
const CUE = {}; let CAM = [], DYN = [], SFX = [];
function buildPage() {
  R = mulberry(20270102);
  const CX = 540;
  // ================= H hook (0–4): «نفس الفيديو، ونفس الموضوع… وش الفرق؟» =================
  AR('نفس الفيديو، ونفس الموضوع…', 860, 190, 54, { wt: 500 }, 0.25, 1.35);
  const q = AR('وش الفرق؟', 760, 320, 104, {}, 1.85, 0.9);
  circleStroke(760 - q.w / 2, 290, q.w * 0.62, { layer: 'coral', w: 4, ry: 82, turn: 1.12, a0: -0.4 }, 2.85, 0.55);
  CUE.hook = [760 - q.w / 2, 285];

  // ================= S1 before (4–13): the dull caption =================
  const cx0 = 300, cx1 = 960, cy0 = 470, cy1 = 1060;
  const card = rrect(cx0, cy0, cx1, cy1, 34);
  AR('قبل', cx1, 440, 50, { layer: 'graph' }, T.S1 + 0.1, 0.35);
  PEN(card.concat([card[0], card[1]]), { w: 3.0, ta: 0.04, tb: 0.04, wob: 0.6 }, T.S1 + 0.5, 1.0);
  PEN(wobblyLine(cx0 + 40, cy0 + 92, cx1 - 40), { layer: 'light', w: 1.6, p: 0.6 }, T.S1 + 1.55, 0.25);
  // a little play triangle + bars, the post's header
  circleStroke(cx1 - 70, cy0 + 48, 22, { w: 2.2 }, T.S1 + 1.85, 0.25);
  PEN([[cx1 - 64, cy0 + 37], [cx1 - 82, cy0 + 48], [cx1 - 64, cy0 + 59], [cx1 - 64, cy0 + 37]], { w: 2.0, smooth: false }, T.S1 + 2.1, 0.15);
  PEN(wobblyLine(cx1 - 260, cy0 + 48, cx1 - 115), { layer: 'light', w: 5, p: 0.7 }, T.S1 + 2.25, 0.2);
  BLOB(rrect(cx0 + 6, cy0 + 6, cx1 - 6, cy1 - 6, 30), C.dull, { dx: 8, dy: 6, a: 0.55, ang: -0.35, sp: 13, stop: 0.86 }, T.S1 + 2.5, 1.3);
  const capB = AR('فيديو عن أدوات الذكاء الاصطناعي', cx1 - 44, cy0 + 190, 46, { maxW: 560 }, T.S1 + 3.0, 1.2);
  const tagsB = ['#ذكاء_اصطناعي', '#fyp', '#viral', '#explore', '#foryou', '#tiktok', '#ترند', '#اكسبلور'];
  const flowB = tagFlow(tagsB, cx1 - 44, cx0 + 40, cy0 + 300, 38, 26, 72);
  flowB.forEach((f, i) => AR(f.s, f.xr, f.y, 38, { wt: 500, layer: 'light', k: 1 }, T.S1 + 4.3 + i * 0.22, 0.2));
  // strike the generic tags, keep only the one that names the topic
  flowB.slice(1).forEach((f, i) => PEN(wobblyLine(f.xr + 4, f.y - 13, f.xr - f.w - 4, 2), { layer: 'coral', w: 3.6, ta: 0.05, tb: 0.05 }, T.S1 + 6.6 + i * 0.22, 0.17));
  const keep = flowB[0];
  PEN(wobblyLine(keep.xr, keep.y + 12, keep.xr - keep.w, 1.5), { layer: 'coral', w: 3, ta: 0.1, tb: 0.1 }, T.S1 + 8.4, 0.3);
  AR('٨ هاشتاقات… وتيك توك ما يدري وش موضوعك', cx1 - 40, cy1 - 42, 34, { layer: 'coral', maxW: cx1 - cx0 - 80 }, T.S1 + 8.9, 1.1);
  CUE.card = [(cx0 + cx1) / 2, (cy0 + cy1) / 2];

  // ================= S2 the prompt (13–26) =================
  const py0 = 1145, rules = ['أول سطر يوقف التمرير', 'ثاني سطر: وش يستفيد المشاهد', 'سؤال واحد للتعليقات', '٥ هاشتاقات: ٢ عامة و٣ عن الموضوع', 'بلهجة سعودية'];
  const hdr = AR('الأمر لكلود:', 900, py0, 58, {}, T.S2 + 0.2, 0.7);
  PEN(wobblyLine(900, py0 + 18, 900 - hdr.w, 1.5), { layer: 'coral', w: 3.2 }, T.S2 + 0.95, 0.3);
  const rt = [1.6, 3.6, 5.6, 7.6, 9.8];
  rules.forEach((r, i) => {
    const y = py0 + 100 + i * 84;
    circleStroke(870, y - 16, 27, { layer: 'coral', w: 2.6, turn: 1.1 }, T.S2 + rt[i], 0.3);
    AR('١٢٣٤٥'[i], 870, y - 2, 36, { layer: 'coral', align: 'center' }, T.S2 + rt[i] + 0.2, 0.2);
    AR(r, 820, y, 42, { maxW: 620 }, T.S2 + rt[i] + 0.4, 1.05);
  });
  CUE.prompt = [540, py0 + 250];

  // ================= S3 after (26–36): erase, re-register mustard, write the new caption =================
  const t3 = T.S3 + 0.6;
  AR('بعد', cx1 - 135, 440, 50, { layer: 'coral' }, t3 - 0.45, 0.35);
  PEN(wobblyLine(cx1 + 4, 426, cx1 - 92, 2), { layer: 'coral', w: 3.4 }, t3 - 0.6, 0.15);
  ERASE(rrect(cx0 + 14, cy0 + 120, cx1 - 14, cy1 - 14, 24), t3, 0.7);
  BLOB(rrect(cx0 + 6, cy0 + 6, cx1 - 6, cy1 - 6, 30), C.mustard, { dx: 8, dy: 6, a: 0.85, ang: -0.35, sp: 15, replace: true }, t3 + 0.75, 0.9);
  const a1 = AR('١٠ أدوات تستاهل… ووحدة لا تقرب منها', cx1 - 44, cy0 + 190, 44, { maxW: 560 }, t3 + 1.7, 1.2);
  const a2 = AR('احفظ القائمة وارجع لها', cx1 - 44, cy0 + 275, 40, { wt: 500 }, t3 + 3.0, 0.8);
  const a2b = AR('وأنت تختار أداتك الجاية', cx1 - 44, cy0 + 335, 40, { wt: 500 }, t3 + 3.8, 0.8);
  const a3 = AR('وش الأداة اللي ما تستغني عنها؟', cx1 - 44, cy0 + 425, 42, { maxW: 560 }, t3 + 4.7, 1.0);
  const tagsA = ['#ذكاء_اصطناعي', '#تقنية', '#أدوات_الذكاء_الاصطناعي', '#صناعة_محتوى', '#كلود'];
  tagFlow(tagsA, cx1 - 44, cx0 + 24, cy0 + 500, 27, 14, 46).forEach((f, i) => AR(f.s, f.xr, f.y, 27, { wt: 500, layer: 'light', k: 1 }, t3 + 5.8 + i * 0.2, 0.2));
  // notes in the margin, with leaders
  const notes = [['فضول', a1, cy0 + 175], ['حفظ', a2, cy0 + 290], ['نقاش', a3, cy0 + 410]];
  notes.forEach(([s, el, y], i) => {
    const t = t3 + 7.0 + i * 0.6;
    AR(s, 250, y + 14, 44, { layer: 'coral' }, t, 0.35);
    arrow([[258, y], [282, y - 6], [cx0 + 30, y + 2]], { layer: 'coral', w: 3.4, head: 14 }, t + 0.36, 0.22);
  });

  // ================= S4 (36–42): the whole page + «صوّرها» =================
  const camY = 1690;
  const body = rrect(640, camY - 52, 840, camY + 70, 18);
  PEN(body.concat([body[0]]), { w: 3 }, T.S4 + 0.9, 0.55);
  PEN([[700, camY - 52], [712, camY - 78], [768, camY - 78], [780, camY - 52]], { w: 2.6, smooth: false }, T.S4 + 1.45, 0.2);
  circleStroke(740, camY + 8, 40, { w: 2.8 }, T.S4 + 1.65, 0.3);
  circleStroke(740, camY + 8, 18, { w: 2, layer: 'light' }, T.S4 + 1.95, 0.15);
  BLOB(ell(740, camY + 8, 40, 40, 0, 0, TAU, 30), C.blush, { dx: 5, dy: 4, a: 0.8, sp: 8 }, T.S4 + 2.1, 0.3);
  AR('صوّرها', 600, camY + 10, 64, {}, T.S4 + 2.5, 0.6);
  AR('وجرّبه على فيديوك الجاي', 600, camY + 82, 38, { wt: 500, layer: 'graph' }, T.S4 + 3.1, 0.8);

  // ================= S5 (42–45.5): the title, written last =================
  const ty = 1895;
  BLOB([[300, ty - 90], [800, ty - 96], [806, ty + 22], [296, ty + 26]], C.mustard, { dx: 10, dy: 8, a: 0.9, sp: 12, ang: -0.2 }, T.S5 + 0.35, 0.55);
  AR('أمر واحد', 540, ty, 120, { align: 'center' }, T.S5 + 0.95, 0.75);
  CUE.title = [540, ty - 40];
  CUE.logoT = T.S5 + 1.8;

  // ================= camera: world 1080×1920 = whole page at z 1 =================
  CAM = [
    { t: 0, x: 600, y: 255, z: 1.5, r: -0.6, k: 'd' },
    { t: 2.75, x: 600, y: 260, z: 1.58, r: -0.4, k: 'd' },
    { t: 2.95, x: CUE.hook[0], y: CUE.hook[1] + 10, z: 1.95, r: -0.4, k: 'p' },
    { t: 3.7, x: CUE.hook[0], y: CUE.hook[1] + 10, z: 2.0, r: -0.4, k: 'd' },
    { t: 4.6, x: 640, y: 720, z: 1.4, r: 0.6, k: 'g' },
    { t: 12.5, x: 630, y: 740, z: 1.45, r: 0.4, k: 'd' },
    { t: 13.4, x: 560, y: 1345, z: 1.45, r: -0.5, k: 'g' },
    { t: 25.4, x: 560, y: 1355, z: 1.5, r: -0.4, k: 'd' },
    { t: 26.3, x: 560, y: 760, z: 1.22, r: 0.5, k: 'g' },
    { t: 35.4, x: 565, y: 765, z: 1.26, r: 0.3, k: 'd' },
    { t: 36.5, x: 540, y: 1010, z: 0.97, r: 0.0, k: 'g' },
    { t: 41.6, x: 540, y: 1010, z: 1.0, r: 0.0, k: 'd' },
    { t: 42.4, x: 540, y: 1870, z: 1.9, r: -0.5, k: 'g' },
    { t: T.END, x: 540, y: 1880, z: 2.0, r: -0.3, k: 'd' }];
  CAM.forEach((b, i) => { if (i && (b.k === 'g' || b.k === 'p') && b.t > CAM[i - 1].t) SFX.push({ t: CAM[i - 1].t, type: b.k === 'p' ? 'punch' : 'gesture', d: b.t - CAM[i - 1].t, pan: 0 }); });
  SFX.push({ t: T.S3 + 0.5, type: 'hush', d: 0.3, pan: 0 }, { t: CUE.logoT, type: 'done', d: 0, pan: 0 });

  // brand mark, set down beside the title like a sticker
  DYN.push({ t0: CUE.logoT, t1: T.END + 1, draw(t, c) {
    if (!LOGO) return; const u = eo((t - CUE.logoT) / 0.35), [X, Y] = toScreen(c, 540, 1995);
    const w = 260 * c.z * (0.9 + 0.1 * u), h = w * LOGO.height / LOGO.width;
    ctx.save(); ctx.globalAlpha = u; ctx.translate(X, Y); ctx.rotate(c.r - 0.03); ctx.drawImage(LOGO, -w / 2, -h / 2, w, h);
    ctx.font = `500 ${30 * c.z}px MH`; ctx.fillStyle = '#6a5a4e'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillText('Dabbirah.online', 0, h / 2 + 34 * c.z); ctx.restore(); } });
}
