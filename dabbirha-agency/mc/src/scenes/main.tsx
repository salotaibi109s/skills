import {Circle, Layout, Line, makeScene2D, Node, Rect, Txt} from '@motion-canvas/2d';
import {all, chain, createRef, createSignal, delay, range, sequence, waitFor, Vector2, Color} from '@motion-canvas/core';
import {gsap} from 'gsap';
import anime from 'animejs';

// ---------------------------------------------------------------- palette & eases
const INK = '#0A1521', BONE = '#E9EEF0', HAIR = 'rgba(233,238,240,0.14)', MUTE = 'rgba(233,238,240,0.45)';
// GSAP curves feed Motion Canvas tweens
const ease = (name: string) => gsap.parseEase(name) as (t: number) => number;
const EXPO_OUT = ease('expo.out'), BACK_OUT = ease('back.out(1.6)'), P2_IN = ease('power2.in'), P3_INOUT = ease('power3.inOut'), CIRC_OUT = ease('circ.out');

// ---------------------------------------------------------------- data (dabbirha.online, read 2026-12-06)
type Item = {t: string; d: string; p: number; unit?: string};
type Section = {key: string; title: string; sub: string; color: string; items: Item[]};
const SECTIONS: Section[] = [
  {key: 'AI', title: 'خدمات الذكاء الاصطناعي', sub: 'خلّ الذكاء الاصطناعي يشتغل معك', color: '#3CC2BB', items: [
    {t: 'إعداد فريق ذكاء اصطناعي لمشروعك', d: 'فريق مساعد يشتغل عنك في ردود العملاء والمحتوى والأوصاف', p: 299},
    {t: 'جلسة تدريب فردية على أدوات الذكاء الاصطناعي', d: 'ساعة تطبيقية على شغلك أنت، مو أمثلة عامة', p: 199},
    {t: 'صور إعلانية لمنتجاتك بالذكاء الاصطناعي', d: 'أرسل صورة منتجك، ونرسل لك ٥ صور إعلانية جاهزة', p: 99},
    {t: 'أوامر مخصصة لنشاطك', d: '٥ أوامر مكتوبة ومجرّبة على مهامك المتكررة', p: 49},
    {t: 'حزمة أوامر إعلانات المنتجات', d: 'حوّل صورة منتجك العادية لصور إعلانية بأنماط مختلفة', p: 29},
    {t: 'حزمة أوامر صانع المحتوى', d: 'أوامر جاهزة ومرتبة لصناعة محتوى قناتك', p: 29},
  ]},
  {key: 'STORE', title: 'المتاجر الإلكترونية', sub: 'متجرك جاهز للبيع، مو بس مفتوح', color: '#E6B65C', items: [
    {t: 'إنشاء متجر إلكتروني متكامل', d: 'نجهّز متجرك على زد أو سلة من الإعدادات لين المراجعة النهائية', p: 999},
    {t: 'فتح المتجر وتهيئة إعداداته', d: 'متجر مفتوح بالباقة والنطاق والإعدادات الصحيحة', p: 199},
    {t: 'إدارة المتجر الشهرية', d: 'متجرك محدّث كل شهر بدون ما تشيل همّه', p: 399, unit: 'شهرياً'},
    {t: 'ربط وسائل الدفع والشحن', d: 'مدفوعات وشحن يشتغلون من أول طلب', p: 149},
    {t: 'إعداد الصفحة الرئيسية للمتجر', d: 'صفحة رئيسية تقود الزائر للشراء', p: 149},
    {t: 'كتابة أوصاف المنتجات', d: 'أوصاف تجاوب أسئلة المشتري وتقلل الاستفسارات', p: 99, unit: 'لكل ١٠ منتجات'},
  ]},
  {key: 'YOUTUBE', title: 'خدمات اليوتيوب', sub: 'قناتك من الفكرة… لين أول فيديو', color: '#FF6B5E', items: [
    {t: 'اسم القناة وفكرتها', d: '٥ أسماء مقترحة متاحة، مع وصف المجال والجمهور', p: 49},
    {t: 'إعداد القناة', d: 'الوصف والكلمات والإعدادات والروابط، قبل أول فيديو', p: 49},
    {t: 'شعار وبانر القناة', d: 'صورة القناة والغلاف بالمقاسات الصحيحة', p: 99},
    {t: 'خطة محتوى ٣٠ فيديو', d: 'شهر كامل من المحتوى مخطط مسبقاً', p: 149},
    {t: 'كتابة سكربت فيديو', d: 'سكربت واحد، شورت أو لين ١٠ دقايق', p: 49},
    {t: 'تصميم صور مصغرة', d: '٣ صور مصغرة تجذب النقر', p: 49},
    {t: 'مراجعة أداء القناة', d: 'تقرير بأهم مؤشرات قناتك، ووش تعدّل أول', p: 99},
  ]},
];

// ---------------------------------------------------------------- RTL-safe text: measure and break lines ourselves
const _ctx = document.createElement('canvas').getContext('2d')!;
const measure = (t: string, w: number, px: number) => { _ctx.font = `${w} ${px}px Cairo`; return _ctx.measureText(t).width; };
function wrapLines(t: string, w: number, px: number, max: number) {
  const words = t.split(' '); const lines: string[] = []; let cur = '';
  for (const wd of words) { const tryL = cur ? cur + ' ' + wd : wd; if (measure(tryL, w, px) > max && cur) { lines.push(cur); cur = wd; } else cur = tryL; }
  if (cur) lines.push(cur); return lines;
}
const fit = (t: string, w: number, px: number, max: number) => { while (px > 40 && measure(t, w, px) > max) px -= 2; return px; };
function Para(props: {text: string; weight: number; size: number; max: number; fill: string; lh: number}) {
  const col = <Layout direction={'column'} alignItems={'end'} gap={0} /> as Layout;
  for (const ln of wrapLines(props.text, props.weight, props.size, props.max))
    col.add(<Txt fontFamily={'Cairo'} fontWeight={props.weight} fontSize={props.size} lineHeight={props.size * props.lh} fill={props.fill} text={ln} />);
  return col;
}

// ---------------------------------------------------------------- timing (seconds)
const CARD = 2.2, OPENER = 1.5;

export default makeScene2D(function* (view) {
  view.fill(INK);

  // ------------------------------------------------ background: ring field + anime.js grid stagger
  const COLS = 11, ROWS = 20, STEP = 96;
  const stag = anime.stagger(1, {grid: [COLS, ROWS], from: 'center'}) as unknown as (el: unknown, i: number, n: number) => number;
  const dist = range(COLS * ROWS).map(i => stag(null, i, COLS * ROWS));
  const maxD = Math.max(...dist);
  const rings: Circle[] = [];
  const field = <Node /> as Node;
  view.add(field);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const ring = <Circle x={(c - (COLS - 1) / 2) * STEP} y={(r - (ROWS - 1) / 2) * STEP} size={14} lineWidth={1.4} stroke={HAIR} scale={0} /> as Circle;
    rings.push(ring); field.add(ring);
  }
  // glow halo that tracks the section colour
  const halo = createRef<Circle>();
  view.add(<Circle ref={halo} size={1300} y={60} opacity={0} fill={'#3CC2BB'} filters={[]} />);
  halo().filters.blur(220);

  // ------------------------------------------------ header / footer chrome
  const secLabel = createSignal('');
  const counter = createSignal('');
  view.add(<Txt x={-470} y={-860} offset={[-1, 0]} fontFamily={'GMono'} fontSize={22} letterSpacing={5} fill={MUTE} text={'DABBIRHA.ONLINE'} />);
  view.add(<Txt x={470} y={-860} offset={[1, 0]} fontFamily={'GMono'} fontSize={22} letterSpacing={5} fill={MUTE} text={() => counter()} />);
  view.add(<Line points={[[-470, -825], [470, -825]]} stroke={HAIR} lineWidth={1.5} />);
  view.add(<Line points={[[-470, 840], [470, 840]]} stroke={HAIR} lineWidth={1.5} />);
  view.add(<Txt x={-470} y={880} offset={[-1, 0]} fontFamily={'GMono'} fontSize={22} letterSpacing={5} fill={MUTE} text={() => secLabel()} />);
  view.add(<Txt x={470} y={880} offset={[1, 0]} fontFamily={'Cairo'} fontWeight={300} fontSize={30} fill={MUTE} text={'الأسعار بالريال السعودي'} />);

  // ------------------------------------------------ helpers
  function* rippleTo(color: string, dur = 1.0) {
    // anime.js grid stagger → delay per ring, rippling out from the centre
    yield* all(...rings.map((ring, i) => delay((dist[i] / maxD) * dur * 0.7,
      all(ring.stroke(new Color(color).alpha(0.32), 0.3), chain(ring.scale(1.6, 0.15, CIRC_OUT), ring.scale(1, 0.25))))));
  }
  function burst(host: Layout, color: string) {
    // mo.js-style burst: radial strokes + expanding ring, centred on the price
    const g = <Layout layout={false} /> as Layout;
    const ring = <Circle size={40} lineWidth={4} stroke={color} opacity={0.9} /> as Circle;
    g.add(ring);
    const rays = range(12).map(i => {
      const a = (i / 12) * Math.PI * 2;
      const l = <Line points={[[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 60, Math.sin(a) * 60]]} stroke={color} lineWidth={5} lineCap={'round'} /> as Line;
      g.add(l); return {l, a};
    });
    host.insert(g, 0); g.opacity(0.75);
    return chain(all(
      ring.size(360, 0.6, EXPO_OUT), ring.opacity(0, 0.6),
      ...rays.map(({l, a}) => all(
        l.points([[Math.cos(a) * 150, Math.sin(a) * 150], [Math.cos(a) * 210, Math.sin(a) * 210]], 0.55, EXPO_OUT),
        l.lineWidth(0, 0.55, P2_IN))),
    ), function* () { g.remove(); }());
  }

  // ------------------------------------------------ intro of the field
  yield* all(...rings.map((ring, i) => delay((dist[i] / maxD) * 0.8, ring.scale(1, 0.4, BACK_OUT))));

  let n = 0;
  const total = SECTIONS.reduce((s, x) => s + x.items.length, 0);
  for (const [si, sec] of SECTIONS.entries()) {
    secLabel(`${String(si + 1).padStart(2, '0')} / 03 — ${sec.key}`);
    // ---------------- section opener
    const opener = <Layout direction={'column'} alignItems={'center'} gap={18} layout y={-20} opacity={0} /> as Layout;
    const ttl = <Txt fontFamily={'Cairo'} fontWeight={900} fontSize={fit(sec.title, 900, 112, 900)} fill={BONE} text={sec.title} /> as Txt;
    const sub = <Txt fontFamily={'Cairo'} fontWeight={300} fontSize={46} fill={sec.color} text={sec.sub} /> as Txt;
    const cnt = <Txt fontFamily={'GMono'} fontSize={26} letterSpacing={6} fill={MUTE} text={`${sec.items.length} SERVICES`} marginTop={26} /> as Txt;
    opener.add([ttl, sub, cnt]);
    view.add(opener);
    halo().fill(sec.color);
    yield* all(
      rippleTo(sec.color, 1.0),
      halo().opacity(0.10, 0.8),
      opener.opacity(1, 0.45, EXPO_OUT), opener.y(0, 0.7, EXPO_OUT),
      ttl.scale(0.9).scale(1, 0.8, EXPO_OUT),
      sub.opacity(0).opacity(1, 0.6),
    );
    yield* waitFor(OPENER - 0.95);
    yield* all(opener.opacity(0, 0.25, P2_IN), opener.y(-60, 0.25, P2_IN));
    opener.remove();

    // ---------------- service cards
    for (const [ii, it] of sec.items.entries()) {
      n++;
      counter(`${sec.key} · ${String(ii + 1).padStart(2, '0')}/${String(sec.items.length).padStart(2, '0')}`);
      const price = createSignal(0);
      const card = <Rect y={140} opacity={0} width={940} radius={40} fill={'rgba(255,255,255,0.035)'} stroke={new Color(sec.color).alpha(0.45)} lineWidth={2}
        layout direction={'column'} alignItems={'end'} padding={[64, 64, 56, 64]} gap={26} /> as Rect;
      const kick = <Txt fontFamily={'Cairo'} fontWeight={500} fontSize={34} fill={sec.color} text={sec.title} /> as Txt;
      const title = Para({text: it.t, weight: 800, size: it.t.length > 26 ? 68 : 80, max: 812, fill: BONE, lh: 1.3});
      const desc = Para({text: it.d, weight: 300, size: 42, max: 812, fill: 'rgba(233,238,240,0.78)', lh: 1.5});
      const rule = <Rect width={812} height={2} fill={HAIR} marginTop={10} /> as Rect;
      const priceRow = <Layout direction={'row'} alignItems={'end'} gap={18} width={812} justifyContent={'space-between'} /> as Layout;
      const unit = <Txt fontFamily={'Cairo'} fontWeight={300} fontSize={34} fill={MUTE} text={it.unit ?? 'سعر الخدمة'} marginBottom={22} /> as Txt;
      const pr = <Layout direction={'row'} alignItems={'end'} gap={16} /> as Layout;
      const sar = <Txt fontFamily={'Cairo'} fontWeight={800} fontSize={52} fill={sec.color} text={'ر.س'} marginBottom={24} /> as Txt;
      const num = <Txt fontFamily={'Cairo'} fontWeight={900} fontSize={156} lineHeight={'110%'} fill={sec.color} text={() => String(Math.round(price()))} /> as Txt;
      pr.add([sar, num]);
      priceRow.add([unit, pr]);
      card.add([kick, title, desc, rule, priceRow]);
      view.add(card);

      yield* all(
        card.opacity(1, 0.35, EXPO_OUT), card.y(0, 0.6, EXPO_OUT),
        sequence(0.07,
          kick.opacity(0).opacity(1, 0.3),
          title.opacity(0).opacity(1, 0.35),
          desc.opacity(0).opacity(1, 0.4),
          rule.width(0).width(812, 0.5, P3_INOUT),
        ),
        delay(0.25, price(it.p, 0.55, EXPO_OUT)),
        delay(0.55, chain(num.scale(1.12, 0.12, CIRC_OUT), num.scale(1, 0.3, BACK_OUT))),
        delay(0.55, burst(pr, sec.color)),
      );
      yield* waitFor(CARD - 1.15 - 0.3);
      const last = ii === sec.items.length - 1;
      yield* all(card.opacity(0, 0.3, P2_IN), card.x(last ? 0 : -120, 0.3, P2_IN), last ? card.scale(0.94, 0.3, P2_IN) : waitFor(0));
      card.remove();
    }
  }
  // fade everything for the hand-off to the outro
  yield* all(field.opacity(0, 0.6), halo().opacity(0, 0.6));
  void total;
});
