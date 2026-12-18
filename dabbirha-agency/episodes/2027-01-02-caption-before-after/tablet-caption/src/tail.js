
// ---------- render ----------
let LOGO = null;
window.DUR = TO - FROM;
function renderFull(t) {
  const c = cam(t);
  renderMarks(t);
  const [x0, y0, w, h] = composite(c);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, W / 2, H / 2); ctx.rotate(c.r); ctx.scale(c.z / S, c.z / S); ctx.translate(-(c.x - X0) * S, -(c.y - Y0) * S);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(WC, x0, y0, w, h, x0, y0, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (const d of DYN) if (t >= d.t0 && t < d.t1) d.draw(t, c);
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.85);
  g.addColorStop(0, 'rgba(120,100,80,0)'); g.addColorStop(1, 'rgba(120,100,80,0.10)');
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over';
  if (CLEAN) return;
  drawStylus(t);
}
window.render = t => renderFull(FROM + t);
window.CAMAT = cam;
window.TEXTS = t => {
  t += FROM; const c = cam(t), out = [];
  EL.forEach((e, i) => { if (e.kind !== 'write' || t < e.t0) return; const [a, b, cc, d] = e.T.box;
    const cs = [[a, b], [cc, b], [a, d], [cc, d]].map(([x, y]) => toScreen(c, x, y)), bb = bbox(cs);
    out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }); });
  return out;
};
async function boot() {
  await Promise.all(['600', '500'].map(w => document.fonts.load(`${w} 40px MH`, 'وش الفرق #fyp')));
  LOGO = await new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = 'logo-mark.png'; });
  buildGrain();
  CACHE = mkTarget(); WORK = mkTarget(); TG = CACHE;
  buildPage();
  // design time → voice time
  for (const e of EL) { const t1 = warp(e.t0 + e.d); e.t0 = warp(e.t0); e.d = Math.max(t1 - e.t0, 1 / FPS); }
  for (const k of CAM) k.t = warp(k.t);
  for (const s of SFX) { const t1 = warp(s.t + s.d); s.t = warp(s.t); s.d = t1 - s.t; }
  for (const d of DYN) { d.t0 = warp(d.t0); d.t1 = warp(Math.min(d.t1, T.END)) + 1; }
  CUE.logoT = warp(CUE.logoT);
  EL.sort((a, b) => a.t0 + a.d - (b.t0 + b.d));
  NIBS = EL.filter(e => e.nib);
  const ev = [];
  for (const e of EL) { if (e.kind === 'occ' || e.kind === 'none') continue; const tm = e.t0 + e.d / 2, c = cam(tm), p = e.nib ? e.nib(0.5) : e.wx;
    ev.push({ t: e.t0, type: e.kind, d: e.d, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); }
  NIBS.forEach((e, i) => { const prev = NIBS.slice(0, i).reduce((m, q) => Math.max(m, q.t0 + q.d), -1); if (e.t0 - prev > 0.1) { const c = cam(e.t0), p = e.nib(0); ev.push({ t: e.t0, type: 'tap', d: 0, pan: clamp(toScreen(c, p[0], p[1])[0] / W * 2 - 1, -1, 1) }); } });
  ev.push(...SFX);
  window.EV = ev.filter(e => e.t >= FROM && e.t < TO).map(e => ({ ...e, t: +(e.t - FROM).toFixed(4), d: +e.d.toFixed(4), pan: +e.pan.toFixed(3) }));
  window.CUE = CUE;
  window.READY = true;
}
boot();
</script>
</body></html>
