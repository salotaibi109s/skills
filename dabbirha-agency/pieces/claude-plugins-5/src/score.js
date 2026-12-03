  // =====================================================================
  //  SCORE BODY — a soft bed under the voice, one pluck motif per station, ticks for the typewriter, hits on the stamps.
  // =====================================================================
  const T = TIMELINE;
  to = 'm';
  pad(0.0, T.duration, ['D3', 'A3', 'Fs4'], 0.02, { type: 'triangle', cut: 900, att: 0.6, rel: 1.0 });
  LINES.forEach((l, i) => { [['D5', 0], ['A5', 0.12], ['Fs5', 0.24]].forEach(([n, dt]) => pluck(l.t0 - 0.1 + dt, nz(n), 0.06, 0.2 - i * 0.05, 0.5, 3200, 0.3)); });
  to = 's';
  T.cuts.forEach((t) => sweep(t - 0.15, t + 0.08, 0.008, 600, 2400, 0));
  for (let i = 1; i <= 5; i++) { const t0 = LN('p' + i).t0; for (let k = 0; k < 8; k++) blip(t0 + 0.2 + k * 0.05, 1800 + (k % 3) * 300, 1600, 0.02, 0.025); }
  [WD('p0', 'ببلاش'), WD('p1', 'الامان'), WD('p3', 'سطر'), WD('p4', 'رسوم'), WD('p5', 'رسميه')].forEach((t) => { noiseHit(t, 0.12, 'bandpass', 900, 1.2, 0.05, 0); sub(t, 0.08); });
  chime(WD('p6', 'وتابع'), [nz('D5'), nz('A5'), nz('D6')], 0.06);
