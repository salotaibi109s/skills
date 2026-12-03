// =====================================================================
//  SCENES — one per voice line. Everything is placed in the 9:16 frame (content zone y 250–1380, captions at 1500).
//  Timed on the voice: WD(line, word) is when that word is spoken; ev / popS / springMove from kit/core.js.
// =====================================================================
const CAP_WORDS = LINES.flatMap((l) => l.words.map((w) => ({ raw: w.w, w: w.w.replace(/[«»]/g, '').replace(/[.،,:…]+$/, ''), t0: w.t0, t1: w.t1 })));
const ACCENT = (w) => /بوني|تيل|أنسلوب|انسلوب|إليفانت|قولدفش|إيجنت|ريتش|كلود|ببلاش|نص|مصمم|الخطة|الضعيفة|رسمية|احتياطي|المثبّت|المثبت|خمس|رسوم|أقوى/.test(w);
const KINDS = ['ponytail', 'wand', 'elephant', 'reach', 'gear'];
const ORD = ['', 'الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'والأخيرة'];
const NAMES = ['', 'Ponytail', 'Unslop', 'Elephant-Goldfish', 'Agent Reach', 'Claude Code Setup'];
const sp = (t) => springMove(t, 0, 1, SPRING.snappy);
const spS = (t) => springMove(t, 0, 1, SPRING.smooth);

function station(i) {   // the shared header of a plugin station: badge + ordinal + typewriter name
  const t0 = LN('p' + i).t0 - 0.1;
  dcBadge(KINDS[i - 1], 150, 330, 62, { k: sp(t0), n: i });
  dcTitle(ORD[i], NAMES[i], 240, 365, NAMES[i].length > 14 ? 60 : 72, t0 + 0.15);
}
function pushIn(t0, t1, z = 1.05, cx = 540, cy = 860) {   // a slow push through the station
  const u = EZ.io(seg(TT, t0, t1)), s = 1.1 * (1 + (z - 1) * u);
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
}

const SCENES = [
  // 0 — intro: the 5 with a crown, "Claude Code / plugins / on GitHub / LIVE", the wheel of five badges, $0 FREE
  () => {
    dcGround(); ctx.save(); pushIn(0, ERA_T[0][1], 1.04);
    const t5 = 0.2, k5 = sp(t5);
    ctx.save(); ctx.translate(250, 420); ctx.scale(k5, k5); ctx.rotate((1 - k5) * -0.3);
    dcText('5', 0, 0, 330, DC.coral, { dir: 'ltr', weight: 700 });
    ctx.save(); ctx.translate(-30, -300); ctx.rotate(-0.18);
    const cr = [[-70, 50], [-80, -20], [-35, 15], [0, -45], [35, 15], [80, -20], [70, 50]];
    ctx.beginPath(); cr.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.fillStyle = DC.gold; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = DC.ink; ctx.stroke(); ctx.restore();
    ctx.restore();
    const tc = WD('p0', 'كود') - 0.3, kc = sp(tc);
    dcPill('Claude Code', 790, 300, 40, { dir: 'ltr', s: kc });
    if (TT > tc) dcText('إضافات', 800, 420, 84, DC.ink, { alpha: clamp((TT - tc) / 0.2) });
    const tg = WD('p0', 'هب') - 0.2;
    if (TT > tg) { const a = clamp((TT - tg) / 0.2); dcPill('▢  on GitHub', 800, 480, 30, { dir: 'ltr', bg: '#fff', fg: DC.ink, border: DC.line, s: a }); dcPill('● LIVE NOW', 800, 548, 22, { dir: 'ltr', bg: DC.tint, fg: DC.coral, shadow: false, s: a, font: DC_MONO }); }
    // the wheel
    const tw = WD('p0', 'تخلي') - 0.3, ring = spS(tw);
    const cx = 540, cy = 930, R = 300 * ring;
    if (ring > 0.02) { ctx.save(); ctx.globalAlpha = 0.5 * ring; ctx.strokeStyle = DC.tint; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R + 70, 0, TAU); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy); const kb = sp(0.6); ctx.scale(kb, kb); ctx.rotate(0.2); ctx.fillStyle = DC.tint; dcRR(-110, -110, 220, 220, 46); ctx.fill(); ctx.restore();
    dcIcon('claude', cx, cy, 200 * kb);
    KINDS.forEach((k, j) => { const a = -Math.PI / 2 + j / 5 * TAU + TT * 0.08; dcBadge(k, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 78, { k: sp(tw + 0.1 + j * 0.1), n: j + 1 }); });
    const tb = WD('p0', 'اقوي') - 0.2;
    if (TT > tb) dcPill('⬆ أقوى', 880, 640, 42, { bg: DC.coral, s: sp(tb) });
    const tf = WD('p0', 'ببلاش') - 0.2, kf = sp(tf);
    if (kf > 0) { ctx.save(); ctx.translate(790, 1170); ctx.rotate(0.16); ctx.scale(kf, kf); ctx.shadowColor = 'rgba(217,119,87,0.35)'; ctx.shadowBlur = 30; dcRR(-90, -70, 180, 140, 26); ctx.fillStyle = DC.coral; ctx.fill(); ctx.shadowColor = 'transparent'; dcText('$0', 0, 10, 72, '#fff', { dir: 'ltr' }); dcText('FREE', 0, 52, 26, '#fff', { dir: 'ltr', font: DC_MONO }); ctx.restore(); }
    ctx.restore();
    dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 1 — Ponytail: a code card shrinks; "their own benchmark" bar to -54%; safety held
  () => {
    dcGround(); ctx.save(); pushIn(ERA_T[1][0], ERA_T[1][1], 1.03); station(1);
    const tCard = WD('p1', 'يكتب') - 0.3, k = sp(tCard), sh = EZ.io(seg(TT, WD('p1', 'اقل') - 0.1, WD('p1', 'اقل') + 0.8));
    if (k > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(k, k); const h = 360 - 170 * sh; dcCard(-300, -200, 600, h + 60); [DC.coral, DC.gold, DC.ok].forEach((c, j) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(-260 + j * 30, -165, 9, 0, TAU); ctx.fill(); }); ctx.save(); ctx.beginPath(); ctx.rect(-300, -140, 600, h); ctx.clip(); dcBars(-250, -120, 500, 10, { red: [1], gap: 34 }); ctx.restore(); ctx.restore(); }
    const tb = WD('p1', 'باختبارهم') - 0.3, kb = sp(tb);
    if (kb > 0) {
      ctx.save(); ctx.translate(540, 1080); ctx.scale(kb, kb);
      dcPill('⏱ باختبارهم', 0, -140, 40, {});
      dcText('LINES OF CODE', -300, -60, 26, DC.muted, { dir: 'ltr', align: 'left', font: DC_MONO, weight: 500 });
      const v = Math.round(lerp(100, 46, EZ.io(seg(TT, WD('p1', 'نص') - 0.2, WD('p1', 'نص') + 0.7))));
      ctx.fillStyle = DC.line; dcRR(-300, -30, 470, 56, 28); ctx.fill();
      ctx.fillStyle = DC.ink; dcRR(-300, -30, 470 * v / 100, 56, 28); ctx.fill();
      dcText(v + '%', -300 + 470 * v / 100 - 18, 10, 26, '#fff', { dir: 'ltr', align: 'right', font: DC_MONO, weight: 500 });
      if (v < 100) dcPill('-' + (100 - v) + '%', 250, -2, 34, { dir: 'ltr', bg: DC.coral, font: DC_MONO });
      ctx.restore();
    }
    const ts = WD('p1', 'الامان') - 0.2;
    if (TT > ts) dcStamp('🛡 الأمان ثابت', 540, 1290, 54, -0.05, sp(ts), DC.ok);
    ctx.restore(); dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 2 — Unslop: a garish app is rolled over into a clean dashboard
  () => {
    dcGround(); ctx.save(); pushIn(ERA_T[2][0], ERA_T[2][1], 1.03); station(2);
    const tA = WD('p2', 'تطبيقك') - 0.3, kA = sp(tA), sw = EZ.io(seg(TT, WD('p2', 'وتخليه') - 0.2, WD('p2', 'وتخليه') + 0.9));
    const x = 270, y = 500, w = 540, h = 700;
    if (kA > 0) {
      ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(kA, kA); ctx.translate(-(x + w / 2), -(y + h / 2));
      // ugly (left of the roller) — clipped to the part not yet rolled
      ctx.save(); ctx.beginPath(); ctx.rect(x + w * sw, y - 40, w * (1 - sw) + 40, h + 80); ctx.clip();
      ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.03); ctx.translate(-(x + w / 2), -(y + h / 2));
      const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#b54be0'); g.addColorStop(0.5, '#ff6fb1'); g.addColorStop(1, '#ffd24a');
      ctx.fillStyle = g; dcRR(x, y, w, h, 28); ctx.fill();
      dcText('MY APP!!!', x + 40, y + 110, 84, '#fff34a', { dir: 'ltr', align: 'left', font: 'Impact, "DejaVu Sans", sans-serif' });
      dcText('the BEST app EVER', x + 44, y + 160, 30, '#fff', { dir: 'ltr', align: 'left', italic: true, font: 'cursive' });
      ['#ff3b3b', '#22c55e', '#f59e0b'].forEach((c, j) => { ctx.save(); ctx.translate(x + 130 + j * 140, y + 330 + j * 40); ctx.rotate(-0.2 + j * 0.2); dcPill('CLICK!', 0, 0, 28, { dir: 'ltr', bg: c, shadow: false }); ctx.restore(); });
      star4(x + 470, y + 240, 22, '#22c55e'); star4(x + 90, y + 560, 18, '#fff');
      ctx.restore(); ctx.restore();
      // clean (rolled part)
      if (sw > 0) {
        ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - 40, w * sw + 40, h + 80); ctx.clip();
        dcCard(x, y, w, h, { r: 28 });
        dcText('Dashboard', x + 40, y + 80, 44, DC.ink, { dir: 'ltr', align: 'left' }); dcText('Good morning', x + 40, y + 118, 24, DC.muted, { dir: 'ltr', align: 'left', weight: 500 });
        ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(x + w - 50, y + 66, 16, 0, TAU); ctx.fill();
        [['2,480', DC.ink], ['96%', DC.coral]].forEach(([v, c], j) => { ctx.save(); ctx.lineWidth = 2; ctx.strokeStyle = DC.line; dcRR(x + 40 + j * 240, y + 160, 220, 140, 18); ctx.stroke(); ctx.restore(); dcText('metric', x + 60 + j * 240, y + 200, 20, DC.muted, { dir: 'ltr', align: 'left', weight: 500 }); dcText(v, x + 60 + j * 240, y + 270, 52, c, { dir: 'ltr', align: 'left' }); });
        dcBars(x + 40, y + 350, 460, 4, { gap: 34 });
        ctx.fillStyle = DC.coral; dcRR(x + 40, y + h - 120, w - 80, 72, 18); ctx.fill(); dcText('Get started', x + w / 2, y + h - 74, 28, '#fff', { dir: 'ltr' });
        ctx.restore();
      }
      if (sw > 0 && sw < 1) { const rx = x + w * sw; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 24; ctx.fillStyle = DC.coral; dcRR(rx - 34, y - 60, 68, h + 120, 34); ctx.fill(); ctx.restore(); ctx.fillStyle = DC.ink; dcRR(rx - 8, y + h + 60, 16, 120, 8); ctx.fill(); }
      ctx.restore();
    }
    const tp = WD('p2', 'مصمم') - 0.2;
    if (TT > tp) dcText('كأن مصمم سوّاه ✦', 540, 1310, 70, DC.coral, { font: DC_SERIF, italic: true, weight: 600, alpha: clamp((TT - tp) / 0.25) });
    ctx.restore(); dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 3 — Elephant-Goldfish: the google repo, then PLAN; fresh fish reviewers mark lines; code waits; a net catches it
  () => {
    dcGround(); ctx.save(); pushIn(ERA_T[3][0], ERA_T[3][1], 1.03); station(3);
    const tR = WD('p3', 'قوقل') - 0.3, tP = WD('p3', 'الخطه') - 0.3;
    if (TT < tP + 0.2) { const k = sp(tR) * (1 - clamp((TT - tP) / 0.2)); if (k > 0) { ctx.save(); ctx.translate(540, 760); ctx.scale(k, k); dcCard(-430, -60, 860, 120, { r: 22 }); dcText('▢  github.com/google/elephant-goldfish-model', 0, 14, 30, DC.ink, { dir: 'ltr', font: DC_MONO, weight: 500 }); ctx.restore(); } }
    const kP = sp(tP);
    if (kP > 0) {
      ctx.save(); ctx.translate(500, 700); ctx.scale(kP, kP); ctx.rotate(-0.03);
      dcCard(-250, -200, 500, 420);
      dcText('PLAN', -200, -130, 40, DC.ink, { dir: 'ltr', align: 'left', font: DC_MONO, weight: 600 });
      ctx.fillStyle = DC.coral; ctx.fillRect(-200, -112, 70, 5);
      dcBars(-190, -70, 380, 7, { gap: 38, dots: true, red: [2, 5] });
      const mk = EZ.io(seg(TT, WD('p3', 'يفحصونها') - 0.1, WD('p3', 'يفحصونها') + 0.8));
      [1, 4].forEach((r) => { if (mk > 0) { ctx.save(); ctx.strokeStyle = DC.coral; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(-20, -66 + r * 38, 220, 26, 0, 0, TAU * mk); ctx.stroke(); ctx.restore(); } });
      dcStamp('STEP 1', 170, -150, 30, -0.18, sp(tP + 0.3));
      ctx.restore();
      // the elephant (the one who knows everything)
      ctx.save(); ctx.translate(200, 1130); const kE = sp(tP + 0.2); ctx.scale(kE, kE); ctx.rotate(Math.sin(TT * 2.2) * 0.04); dcIcon('elephant', 0, 0, 230); ctx.restore();
    }
    // the goldfish: fresh reviewers who know nothing but the plan
    const tF = WD('p3', 'ومراجعين') - 0.3;
    [0, 1, 2].forEach((j) => { const k = sp(tF + j * 0.12); if (k <= 0) return; const fx = 900, fy = 560 + j * 200 + Math.sin(TT * 2 + j) * 8; ctx.save(); ctx.translate(fx, fy); ctx.scale(k, k); ctx.fillStyle = 'rgba(156,201,234,0.35)'; ctx.strokeStyle = '#9cc9ea'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 64, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(Math.sin(TT * 3 + j) * 10, 0, 26, 15, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(22 + Math.sin(TT * 3 + j) * 10, 0); ctx.lineTo(42 + Math.sin(TT * 3 + j) * 10, -14); ctx.lineTo(42 + Math.sin(TT * 3 + j) * 10, 14); ctx.fill(); ctx.restore(); });
    if (TT > tF) dcText('جُدد', 900, 470, 44, DC.coral, { font: DC_SERIF, italic: true, weight: 600, alpha: clamp((TT - tF) / 0.3) });
    const tL = WD('p3', 'سطر') - 0.3, kL = sp(tL);
    if (kL > 0) { ctx.save(); ctx.translate(640, 1180); ctx.scale(kL, kL); ctx.fillStyle = DC.ink; dcRR(-190, -48, 380, 96, 20); ctx.fill(); dcText('code: waiting', -40, 12, 30, '#edeae0', { dir: 'ltr', font: DC_MONO, weight: 500 }); dcIcon('lock', 130, 0, 70); ctx.restore(); }
    const tN = WD('p3', 'تنمسك') - 0.3, kN = sp(tN);
    if (kN > 0) { ctx.save(); ctx.translate(700, 860); ctx.rotate(-0.4 + (1 - kN) * 0.8); ctx.scale(kN, kN); ctx.strokeStyle = DC.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; for (let q = -3; q <= 3; q++) { ctx.beginPath(); ctx.moveTo(q * 22, -76); ctx.lineTo(q * 22, 76); ctx.moveTo(-76, q * 22); ctx.lineTo(76, q * 22); ctx.stroke(); } ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(56, 56); ctx.lineTo(190, 190); ctx.stroke(); ctx.restore(); }
    ctx.restore(); dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 4 — Agent Reach: a robot's arm reaches a search box, then the sites; API fees: zero; a spare account
  () => {
    dcGround(); ctx.save(); pushIn(ERA_T[4][0], ERA_T[4][1], 1.03); station(4);
    const kR = sp(LN('p4').t0 + 0.3), reach = springMove(WD('p4', 'يقرا') - 0.2, 0, 1, SPRING.smooth);
    const bx = 260, by = 1150, tip = [bx + 40 + reach * 400, by - 40 - reach * 430];
    ctx.save(); ctx.strokeStyle = DC.ink; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx + 40, by - 40); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
    [0.3, 0.6].forEach((q) => { ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(lerp(bx + 40, tip[0], q), lerp(by - 40, tip[1], q), 12, 0, TAU); ctx.fill(); });
    ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(tip[0], tip[1], 26, 0, TAU); ctx.fill(); ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
    // the robot
    ctx.save(); ctx.translate(bx, by); ctx.scale(kR, kR);
    ctx.shadowColor = 'rgba(60,40,20,0.2)'; ctx.shadowBlur = 20; dcRR(-100, -70, 200, 140, 44); ctx.fillStyle = '#fff'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.lineWidth = 7; ctx.strokeStyle = DC.ink; ctx.stroke();
    const blink = (Math.floor(TT * 30) % 90) < 4;
    [-34, 34].forEach((ex) => { ctx.fillStyle = DC.ink; dcRR(ex - 15, blink ? -4 : -24, 30, blink ? 8 : 48, 14); ctx.fill(); });
    ctx.fillStyle = DC.ink; ctx.fillRect(-4, -110, 8, 40); ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(0, -114, 14, 0, TAU); ctx.fill();
    ctx.restore();
    const tS = WD('p4', 'ريديت') - 0.3;
    if (TT < tS + 0.2 && reach > 0.3) { const a = clamp((reach - 0.3) / 0.4) * (1 - clamp((TT - tS) / 0.2)); ctx.save(); ctx.globalAlpha = a; dcCard(560, 470, 420, 260); ctx.strokeStyle = DC.line; ctx.lineWidth = 3; dcRR(590, 500, 360, 56, 14); ctx.stroke(); dcText('🔍  anything…', 610, 538, 28, DC.ink, { dir: 'ltr', align: 'left', weight: 500 }); dcBars(600, 590, 340, 4, { gap: 30, red: [3] }); ctx.restore(); }
    [['ريديت', 'Reddit'], ['وإكس', 'X'], ['وانستقرام', 'Instagram'], ['لينكد', 'LinkedIn']].forEach(([cue, n], j) => {
      const t = WD('p4', cue) - 0.25, k = sp(t); if (k <= 0) return;
      const px = 640 + (j % 2) * 240, py = 500 + Math.floor(j / 2) * 150;
      ctx.save(); ctx.translate(px, py); ctx.scale(k, k); dcCard(-105, -52, 210, 104, { r: 22 }); dcText(n, 0, 12, n.length > 6 ? 30 : 38, DC.ink, { dir: 'ltr' }); ctx.restore();
    });
    const tF = WD('p4', 'رسوم') - 0.3, kF = sp(tF);
    if (kF > 0) { ctx.save(); ctx.translate(780, 880); ctx.rotate(-0.06); ctx.scale(kF, kF); dcCard(-150, -110, 300, 220); ctx.setLineDash([10, 8]); ctx.strokeStyle = DC.line; ctx.lineWidth = 3; dcRR(-140, -100, 280, 200, 18); ctx.stroke(); ctx.setLineDash([]); dcText('RECEIPT', 0, -55, 22, DC.muted, { dir: 'ltr', font: DC_MONO, weight: 500 }); dcText('رسوم API', 0, -10, 40, DC.ink); dcStamp('صفر', 0, 55, 50, -0.15, sp(tF + 0.25)); ctx.restore(); }
    const tA = WD('p4', 'احتياطي') - 0.4;
    if (TT > tA) dcPill('👤 حساب احتياطي، مو حسابك الأساسي', 540, 1300, 42, { bg: DC.coral, s: sp(tA), rot: -0.02 });
    ctx.restore(); dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 5 — claude-code-setup: official seal; a read-only scan; four recommended cards tick
  () => {
    dcGround(); ctx.save(); pushIn(ERA_T[5][0], ERA_T[5][1], 1.03); station(5);
    const tO = WD('p5', 'رسميه') - 0.3, kO = sp(tO);
    if (kO > 0) { ctx.save(); ctx.translate(900, 520); ctx.rotate(-0.2 + TT * 0.15); ctx.scale(kO, kO); ctx.fillStyle = DC.coral; ctx.beginPath(); for (let q = 0; q < 24; q++) { const a = q / 24 * TAU, r = q % 2 ? 78 : 88; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.setLineDash([6, 6]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.stroke(); ctx.setLineDash([]); dcText('رسمي', 0, 12, 34, '#fff'); ctx.restore(); }
    const tT = WD('p5', 'تفحص') - 0.3, kT = sp(tT), scan = seg(TT, WD('p5', 'تفحص'), WD('p5', 'كامل') + 0.4);
    if (kT > 0) {
      ctx.save(); ctx.translate(290, 860); ctx.scale(kT, kT);
      dcCard(-200, -300, 400, 600);
      dcText('my-project', -160, -235, 32, DC.ink, { dir: 'ltr', align: 'left', font: DC_MONO, weight: 600 });
      ['src', '   app.ts', '   api.ts', 'tests', '   app.test', 'package', 'README'].forEach((r, j) => { ctx.fillStyle = j === 5 ? DC.coral : '#d9d3ca'; ctx.fillRect(-160, -185 + j * 52, 22, 22); dcText(r, -128, -166 + j * 52, 26, j === 5 ? DC.coral : DC.ink2, { dir: 'ltr', align: 'left', font: DC_MONO, weight: 500 }); });
      if (scan > 0 && scan < 1) { ctx.fillStyle = DC.coral; ctx.shadowColor = DC.coral; ctx.shadowBlur = 20; ctx.fillRect(-200, -300 + scan * 600, 400, 5); ctx.shadowColor = 'transparent'; }
      dcPill('read-only scan', 0, 330, 24, { dir: 'ltr', font: DC_MONO });
      ctx.restore();
    }
    const tRec = WD('p5', 'وتقترح') - 0.2;
    if (TT > tRec) dcText('RECOMMENDED', 770, 650, 30, DC.coral, { dir: 'ltr', font: DC_MONO, weight: 600, alpha: clamp((TT - tRec) / 0.2) });
    [['الهوكس', 'hooks'], ['والمهارات', 'skills'], ['والوكلاء', 'sub-agents'], ['وسيرفرات', 'MCP servers']].forEach(([cue, n], j) => {
      const t = WD('p5', cue) - 0.25, k = sp(t); if (k <= 0) return;
      const px = 660 + (j % 2) * 220, py = 790 + Math.floor(j / 2) * 230;
      ctx.save(); ctx.translate(px, py); ctx.scale(k, k); dcCard(-95, -95, 190, 190, { r: 26 });
      ctx.save(); ctx.translate(0, -22);
      if (j === 0) { ctx.strokeStyle = DC.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(10, -34); ctx.lineTo(10, 18); ctx.arc(-6, 18, 16, 0, Math.PI); ctx.stroke(); ctx.fillStyle = DC.coral; ctx.beginPath(); ctx.arc(10, -38, 8, 0, TAU); ctx.fill(); }
      if (j === 1) { ctx.fillStyle = DC.coral; ctx.beginPath(); [[8, -40], [-18, 6], [0, 6], [-8, 40], [20, -6], [2, -6]].forEach(([x, y], q) => (q ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); }
      if (j === 2) { [-20, 20].forEach((ox) => { ctx.fillStyle = ox < 0 ? DC.ink : DC.coral; dcRR(ox - 17, -22, 34, 30, 9); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(ox - 8, -12, 5, 7); ctx.fillRect(ox + 3, -12, 5, 7); ctx.fillStyle = ox < 0 ? DC.ink : DC.coral; dcRR(ox - 14, 12, 28, 22, 6); ctx.fill(); }); }
      if (j === 3) { [0, 1, 2].forEach((q) => { ctx.fillStyle = DC.ink; dcRR(-34, -34 + q * 24, 68, 18, 5); ctx.fill(); ctx.fillStyle = DC.ok; ctx.fillRect(-26, -28 + q * 24, 6, 6); }); }
      ctx.restore();
      dcText(n, 0, 62, n.length > 7 ? 22 : 26, DC.ink, { dir: 'ltr', weight: 600 });
      dcCheck(80, -80, 22, sp(t + 0.2));
      ctx.restore();
    });
    ctx.restore(); dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
  // 6 — ending: the five with links, the pinned comment, then the Dabbirha logo (drawn: the brand mark, no image files)
  () => {
    dcGround();
    const t0 = LN('p6').t0, tEnd = WD('p6', 'وتابع') - 0.2;
    if (TT < tEnd + 0.15) {
      const out = clamp((TT - tEnd) / 0.15);
      ctx.save(); ctx.globalAlpha = 1 - out;
      KINDS.forEach((k, j) => { const x = 160 + j * 190; dcBadge(k, x, 420, 70, { k: sp(t0 - 0.2 + j * 0.08), n: j + 1 }); if (TT > t0 + 0.3 + j * 0.08) { ctx.save(); ctx.translate(x, 540); ctx.rotate(-0.6); ctx.strokeStyle = DC.ink; ctx.lineWidth = 6; dcRR(-24, -10, 30, 20, 10); ctx.stroke(); dcRR(-6, -10, 30, 20, 10); ctx.stroke(); ctx.restore(); } });
      const tc = WD('p6', 'التعليق') - 0.3, kc = sp(tc);
      if (kc > 0) {
        ctx.save(); ctx.translate(540, 860); ctx.scale(kc, kc);
        dcCard(-400, -190, 800, 380);
        dcText('التعليقات', 340, -120, 46, DC.ink, { align: 'right' });
        ctx.fillStyle = DC.tint; dcRR(-360, -70, 720, 170, 24); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.arc(290, 15, 46, 0, TAU); ctx.clip(); drawAsset('avatar.png', 244, -31, 92, 92, { fit: 'cover' }); ctx.restore();
        dcText('dabbirha2 · 📌 مثبّت', 220, -5, 36, DC.ink, { align: 'right' });
        dcText('روابط الإضافات الخمس 👇', 220, 55, 38, DC.ink2, { align: 'right', weight: 600 });
        ctx.restore();
      }
      ctx.restore();
    }
    if (TT >= tEnd) {
      const k = springMove(tEnd, 0, 1, SPRING.heavy);
      for (let q = 0; q < 22; q++) { const R = RNG('conf', q), a = R.r(0, TAU), v = R.r(8, 20), e = (TT - tEnd) * 30, d = v * e * Math.exp(-e / 34); ctx.fillStyle = q % 2 ? DC.coral : DC.ink; ctx.globalAlpha = clamp(1 - e / 70); ctx.fillRect(540 + Math.cos(a) * d - 6, 760 + Math.sin(a) * d - 6 + e, 12, 12); ctx.globalAlpha = 1; }
      ctx.save(); ctx.translate(540, 740); ctx.scale(k, k); ctx.shadowColor = 'rgba(60,40,20,0.22)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
      drawAsset('logo.png', -260, -260, 520, 520, { fit: 'contain' }); ctx.restore();
      dcPill('+ تابع دبّرها', 540, 1110, 56, { bg: DC.coral, s: springMove(tEnd + 0.15, 0, 1, SPRING.playful) });
    }
    dcCaptions(CAP_WORDS, ACCENT, 1500);
  },
];
