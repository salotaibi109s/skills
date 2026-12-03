// =====================================================================
//  styles/dabbirha-cream/kit.js — a clean flat "tech explainer" look, made from the owner's reference (new-style.md):
//  near-white ground with a faint plus grid, one coral accent, near-black ink, white cards with soft shadows,
//  icons inside coral-ringed badges with number chips, typewriter titles, captions with serif-italic accent words.
//  Arabic first: every text helper sets the direction and uses local system fonts (IBM Plex Sans Arabic, Noto Naskh Arabic).
//  Built on kit/core.js. Helpers are prefixed `dc`. Needs from the head: CX.
// =====================================================================
const DC = {
  ground: '#fdfdfd', grid: '#e8e6e5', ink: '#141413', ink2: '#5f5a53', muted: '#a39b90',
  coral: '#d97757', coralD: '#c4664a', tint: '#f6ebe7', tint2: '#f5ece9', card: '#ffffff', line: '#ebe5dc',
  ok: '#3e9b6e', gold: '#e8b23a', grey: '#b9b3ab', grey2: '#d7cfc5',
};
const DC_SANS = '"Cairo", "IBM Plex Sans Arabic", "IBM Plex Sans", "DejaVu Sans", sans-serif';
const DC_SERIF = DC_SANS;   // Arabic has no true italic: accents are weight + colour, not a slanted serif
const DC_MONO = '"IBM Plex Mono", "DejaVu Sans Mono", monospace';

// ---------------------------------------------------------------- ground
function dcGround(o = {}) {
  ctx.save(); screen();
  ctx.fillStyle = DC.ground; ctx.fillRect(0, 0, W, H);
  const step = 72, s = 7, off = (TT * 6) % step;
  ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let y = -step; y < H + step; y += step) for (let x = 36; x < W + step; x += step) {
    const yy = y + off, k = hash('pg', x, y) % 17;
    ctx.strokeStyle = k === 0 ? 'rgba(217,119,87,0.45)' : DC.grid;
    ctx.beginPath(); ctx.moveTo(x - s, yy); ctx.lineTo(x + s, yy); ctx.moveTo(x, yy - s); ctx.lineTo(x, yy + s); ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- shapes
function dcRR(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function dcCard(x, y, w, h, o = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,20,0.14)'; ctx.shadowBlur = o.blur ?? 40; ctx.shadowOffsetY = o.dy ?? 16;
  dcRR(x, y, w, h, o.r ?? 26); ctx.fillStyle = o.fill ?? DC.card; ctx.fill();
  ctx.shadowColor = 'transparent';
  if (o.stroke) { ctx.lineWidth = o.lw ?? 3; ctx.strokeStyle = o.stroke; ctx.stroke(); }
  ctx.restore();
}
function dcBars(x, y, w, n, o = {}) {   // text lines on a card: ink, grey and one coral
  const widths = [0.92, 0.7, 0.84, 0.58, 0.76, 0.66, 0.88, 0.5];
  for (let i = 0; i < n; i++) {
    const k = o.reveal == null ? 1 : clamp(o.reveal * n - i);
    if (k <= 0) continue;
    const c = (o.red || []).includes(i) ? DC.coral : i % 3 === 2 ? '#cfc7bc' : DC.ink;
    ctx.fillStyle = c; dcRR(x, y + i * (o.gap ?? 30), w * widths[i % 8] * k, o.h ?? 11, 6); ctx.fill();
    if (o.dots) { ctx.fillStyle = (o.red || []).includes(i) ? DC.coral : '#cfc7bc'; ctx.beginPath(); ctx.arc(x - 22, y + i * (o.gap ?? 30) + 5, 5, 0, TAU); ctx.fill(); }
  }
}
function dcText(str, x, y, size, color, o = {}) {
  ctx.save();
  ctx.font = `${o.italic && o.dir === 'ltr' ? 'italic ' : ''}${o.weight ?? 700} ${size}px ${o.font ?? DC_SANS}`;
  ctx.direction = o.dir ?? 'rtl'; ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = o.base ?? 'alphabetic';
  ctx.fillStyle = color; if (o.alpha != null) ctx.globalAlpha = o.alpha;
  ctx.fillText(str, x, y); const w = ctx.measureText(str).width; ctx.restore(); return w;
}
function dcW(str, size, o = {}) { ctx.save(); ctx.font = `${o.italic && o.dir === 'ltr' ? 'italic ' : ''}${o.weight ?? 700} ${size}px ${o.font ?? DC_SANS}`; ctx.direction = o.dir ?? 'rtl'; const w = ctx.measureText(str).width; ctx.restore(); return w; }
function dcPill(str, x, y, size, o = {}) {   // centred pill
  const pad = size * 0.7, w = dcW(str, size, o) + pad * 2, h = size * 1.7;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.s ?? 1, o.s ?? 1); if (o.rot) ctx.rotate(o.rot);
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(60,40,20,0.18)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8; }
  dcRR(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = o.bg ?? DC.ink; ctx.fill(); ctx.shadowColor = 'transparent';
  if (o.border) { ctx.lineWidth = 3; ctx.strokeStyle = o.border; ctx.stroke(); }
  dcText(str, 0, size * 0.36, size, o.fg ?? '#fff', o);
  ctx.restore(); return w;
}
function dcStamp(str, x, y, size, rot, k = 1, color = DC.coral) {   // a rotated ink stamp that slams in
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = 1.8 - 0.8 * k; ctx.scale(s, s); ctx.globalAlpha = clamp(k * 1.6);
  const w = dcW(str, size) + size, h = size * 1.6;
  dcRR(-w / 2, -h / 2, w, h, 12); ctx.lineWidth = size * 0.12; ctx.strokeStyle = color; ctx.stroke();
  dcText(str, 0, size * 0.36, size, color);
  ctx.restore();
}
function dcCheck(x, y, r, k = 1) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-r * 0.45, 0); ctx.lineTo(-r * 0.1, r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35); ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- icons (drawn in a 100x100 box centred on 0,0)
function dcIcon(kind, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 100, s / 100);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = DC.ink; ctx.lineWidth = 6;
  const circ = (cx, cy, r, f, st = true) => { ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); if (f) { ctx.fillStyle = f; ctx.fill(); } if (st) ctx.stroke(); };
  if (kind === 'ponytail') {        // a head seen from behind with a long tail
    circ(0, -14, 24, DC.ink, false);
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(2, 8); ctx.bezierCurveTo(10, 26, -8, 34, -2, 46); ctx.stroke();
    circ(2, 9, 6, DC.coral, false);
  } else if (kind === 'wand') {     // a roller / wand with sparkle
    ctx.save(); ctx.rotate(-0.75);
    ctx.fillStyle = DC.ink; dcRR(-7, -6, 14, 52, 6); ctx.fill();
    ctx.fillStyle = DC.coral; dcRR(-12, -40, 24, 36, 8); ctx.fill(); ctx.stroke();
    ctx.restore(); star4(26, -26, 12, DC.coral);
  } else if (kind === 'elephant') {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(-26, -4, 18, 22, 0, 0, TAU); ctx.fillStyle = DC.grey2; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(26, -4, 18, 22, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 2, 26, 24, 0, 0, TAU); ctx.fillStyle = DC.grey; ctx.fill(); ctx.stroke();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(0, 14); ctx.quadraticCurveTo(2, 34, -8, 40); ctx.stroke();
    ctx.fillStyle = DC.ink; circ(-9, -2, 3.5, DC.ink, false); circ(9, -2, 3.5, DC.ink, false);
  } else if (kind === 'reach') {    // a jointed reaching arm
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-32, 34); ctx.lineTo(24, -22); ctx.stroke();
    circ(-12, 14, 6, DC.coral, false); circ(6, -4, 6, DC.coral, false);
    ctx.lineWidth = 5; circ(30, -28, 11, DC.coral);
  } else if (kind === 'gear') {
    ctx.fillStyle = DC.ink;
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i / 8 * TAU + TT * 0.6); dcRR(-7, -40, 14, 16, 3); ctx.fill(); ctx.restore(); }
    circ(0, 0, 28, DC.ink, false); circ(0, 0, 13, DC.coral, false); circ(0, 0, 5, '#fff', false);
  } else if (kind === 'claude') {   // a 12-ray burst
    ctx.strokeStyle = DC.coral; ctx.lineWidth = 7;
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + TT * 0.25; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44); ctx.stroke(); }
  } else if (kind === 'lock') {
    ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -10, 16, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#fff'; dcRR(-24, -10, 48, 38, 8); ctx.fill();
    ctx.fillStyle = DC.ink; circ(0, 6, 5, DC.ink, false);
  }
  ctx.restore();
}

// a white disc with a coral ring and soft halo, an icon inside, a number chip at the top right
function dcBadge(kind, x, y, r, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(217,119,87,0.12)'; ctx.beginPath(); ctx.arc(0, 0, r * 1.22, 0, TAU); ctx.fill();
  ctx.shadowColor = 'rgba(217,119,87,0.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.lineWidth = Math.max(4, r * 0.08); ctx.strokeStyle = DC.coral; ctx.stroke();
  dcIcon(kind, 0, 0, r * 1.25);
  if (o.n) {
    const cr = r * 0.3, cx = r * 0.72, cy = -r * 0.72;
    ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
    dcText(String(o.n), cx, cy + cr * 0.36, cr * 1.05, '#fff', { font: DC_MONO, dir: 'ltr', weight: 600 });
  }
  ctx.restore();
}

// a typewriter title (latin name, LTR) with a coral caret, and a small coral ordinal label above it
function dcTitle(label, name, x, y, size, t0, o = {}) {
  const n = Math.floor(clamp((TT - t0) / (o.dur ?? Math.max(0.4, name.length * 0.045))) * name.length);
  dcText(label, x, y - size * 1.0, size * 0.55, DC.coral, { dir: 'rtl', align: 'left', weight: 800 });
  const shown = name.slice(0, n);
  const w = dcText(shown, x, y, size, DC.ink, { dir: 'ltr', align: 'left', weight: 700 });
  if (Math.floor(TT * 2.5) % 2 === 0 || n < name.length) { ctx.fillStyle = DC.coral; ctx.fillRect(x + w + 6, y - size * 0.8, 5, size * 0.95); }
}

// ---------------------------------------------------------------- captions: 1–3 words, accent words in serif italic coral
// words = [{ w, t0, t1 }] for the whole piece; ACC = a test for accent words
function dcCaptions(words, accent, y) {
  const f = () => {
    let i = -1; for (let k = 0; k < words.length; k++) if (TT >= words[k].t0 - 0.05) i = k;
    if (i < 0) return;
    // the chunk: up to 3 words ending at a pause
    const groups = []; let g = [];
    words.forEach((w, k) => { g.push(k); if (g.length >= 3 || /[،,.؟?!…:]$/.test(w.raw || w.w) || (words[k + 1] && words[k + 1].t0 - w.t1 > 0.25)) { groups.push(g); g = []; } });
    if (g.length) groups.push(g);
    const grp = groups.find((G) => G.includes(i)); const last = words[grp[grp.length - 1]];
    if (TT > last.t1 + 0.6) return;
    const size = 86, gap = 20;
    const parts = grp.map((k) => { const w = words[k], acc = accent(w.w); const o = acc ? { weight: 900 } : { weight: 800 }; return { k, w, acc, o, width: dcW(w.w, size, o) }; });
    const total = parts.reduce((s, p) => s + p.width, 0) + gap * (parts.length - 1);
    let x = CX + total / 2;   // RTL: start at the right
    parts.forEach((p) => {
      const on = TT >= p.w.t0 - 0.05, a = on ? clamp((TT - p.w.t0 + 0.05) / 0.12) : 0.25;
      dcText(p.w.w, x, y + (1 - (on ? clamp((TT - p.w.t0 + 0.05) / 0.12) : 1)) * 10, size, p.acc ? DC.coral : DC.ink, { ...p.o, align: 'right', alpha: a });
      x -= p.width + gap;
    });
  };
  if (DEFER) DEFER.push(f); else f();
}

// =====================================================================
//  STYLE hooks
// =====================================================================
const STYLE = {
  name: 'dabbirha-cream',
  paper: '#fdfdfd',
  backdrop(c) { fillAll(c); },
  window(P, key, src) { ctx.save(); trace(P, true); ctx.clip(); ctx.drawImage(src, 0, 0); ctx.restore(); },
  blob(P, c) { ctx.save(); trace(P, true); ctx.fillStyle = c; ctx.fill(); ctx.restore(); },
  hero(x, y, r) { dcIcon('claude', x, y, r * 2); },
  heroColor: '#d97757',
  post() {},
  ones: true,
};
