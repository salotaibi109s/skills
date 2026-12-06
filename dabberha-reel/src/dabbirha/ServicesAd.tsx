import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { colors, fonts } from "../theme";

/* Wordless kinetic showcase of dabbirha.online services (AI · e-stores · YouTube).
 * Timing is on a 17-frame beat grid (≈106 BPM music). */
const B = 17;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Svc = { e: string; name: string; desc: string; price: number; unit?: string };
type Section = { key: string; title: string; sub: string; icon: string; accent: string; bg: [string, string]; perBeats: number; hero?: Svc; items: Svc[] };

const SECTIONS: Section[] = [
  {
    key: "ai",
    title: "خدمات الذكاء الاصطناعي",
    sub: "خلّ الذكاء الاصطناعي يشتغل عنك",
    icon: "🤖",
    accent: "#2bc4c4",
    bg: ["#071a33", "#0e3b5c"],
    perBeats: 4,
    items: [
      { e: "🧠", name: "إعداد فريق ذكاء اصطناعي لمشروعك", desc: "فريق مساعد يشتغل عنك في ردود العملاء والمحتوى والأوصاف.", price: 299 },
      { e: "🎓", name: "جلسة تدريب فردية (60 دقيقة)", desc: "جلسة تطبيقية على عملك أنت، لا على أمثلة عامة.", price: 199 },
      { e: "📸", name: "صور إعلانية لمنتجاتك (5 صور)", desc: "أرسل صورة منتجك، ونرسل لك 5 صور إعلانية جاهزة.", price: 99 },
      { e: "✍️", name: "أوامر مخصصة لنشاطك (5 أوامر)", desc: "5 أوامر مكتوبة ومجربة على مهامك المتكررة.", price: 49 },
      { e: "🛍️", name: "حزمة أوامر إعلانات المنتجات", desc: "حوّل صورة منتجك العادية إلى صور إعلانية بأنماط مختلفة.", price: 29 },
      { e: "🎬", name: "حزمة أوامر صانع المحتوى", desc: "أوامر جاهزة ومرتبة لصناعة محتوى قناتك بأدوات الذكاء الاصطناعي.", price: 29 },
    ],
  },
  {
    key: "store",
    title: "خدمات المتاجر الإلكترونية",
    sub: "متجرك جاهز للبيع… مو بس مفتوح",
    icon: "🏪",
    accent: "#e3a63a",
    bg: ["#0b1d3d", "#21649b"],
    perBeats: 3,
    hero: { e: "🚀", name: "إنشاء متجر إلكتروني متكامل", desc: "نجهز متجرك على زد أو سلة من الإعدادات حتى المراجعة النهائية قبل الإطلاق.", price: 999 },
    items: [
      { e: "⚙️", name: "فتح المتجر وتهيئة إعداداته", desc: "متجر مفتوح بالباقة والنطاق والإعدادات الصحيحة.", price: 199 },
      { e: "🏠", name: "إعداد الصفحة الرئيسية", desc: "صفحة رئيسية تقود الزائر إلى الشراء.", price: 149 },
      { e: "💳", name: "ربط وسائل الدفع والشحن", desc: "مدفوعات وشحن يعملان من أول طلب.", price: 149 },
      { e: "📦", name: "رفع المنتجات", desc: "بالصور والأسعار والخيارات والمخزون.", price: 49, unit: "لكل 10 منتجات" },
      { e: "📝", name: "كتابة أوصاف المنتجات", desc: "أوصاف تجيب عن أسئلة المشتري وتقلل الاستفسارات.", price: 99, unit: "لكل 10 منتجات" },
      { e: "🖼️", name: "تصميم بنرات المتجر (3 بنرات)", desc: "بمقاسات الجوال والكمبيوتر، للمواسم والعروض.", price: 49 },
      { e: "✅", name: "توثيق المتجر في المركز السعودي للأعمال", desc: "شهادة توثيق ترفع ثقة المشتري في متجرك.", price: 49 },
      { e: "📅", name: "إدارة المتجر الشهرية", desc: "متجرك محدّث كل شهر بدون ما تشيل همه.", price: 399, unit: "شهرياً" },
    ],
  },
  {
    key: "yt",
    title: "خدمات اليوتيوب وصناع المحتوى",
    sub: "قناتك من الفكرة… لين النمو",
    icon: "▶️",
    accent: "#ff4d5a",
    bg: ["#1a0b1f", "#5a1730"],
    perBeats: 3,
    items: [
      { e: "💡", name: "اسم القناة وفكرتها", desc: "5 أسماء مقترحة متاحة، مع وصف المجال والجمهور.", price: 49 },
      { e: "🎨", name: "شعار وبانر القناة", desc: "صورة القناة والغلاف بالمقاسات الصحيحة.", price: 99 },
      { e: "🛠️", name: "إعداد القناة", desc: "الوصف والكلمات والإعدادات والروابط… قبل أول فيديو.", price: 49 },
      { e: "🗓️", name: "خطة محتوى 30 فيديو", desc: "شهر من المحتوى مخطط مسبقاً.", price: 149 },
      { e: "📜", name: "كتابة سكربت فيديو", desc: "سكربت فيديو واحد، شورت أو حتى 10 دقائق.", price: 49 },
      { e: "🖌️", name: "تصميم صور مصغرة (3 صور)", desc: "3 صور مصغرة تجذب النقر.", price: 49 },
      { e: "📊", name: "مراجعة أداء القناة", desc: "تقرير بأهم مؤشرات قناتك، وما تعدّله أولاً.", price: 99 },
      { e: "🎵", name: "تهيئة حساب تيك توك للأعمال", desc: "النبذة والرابط والصورة والإعدادات.", price: 49 },
    ],
  },
];

const INTRO = 6 * B;
const TITLE = 3 * B;
const HERO = 6 * B;
const OUTRO = 10 * B;
const sectionLen = (s: Section) => TITLE + (s.hero ? HERO : 0) + s.items.length * s.perBeats * B;
const starts = SECTIONS.reduce<number[]>((a, s, i) => [...a, i === 0 ? INTRO : a[i - 1] + sectionLen(SECTIONS[i - 1])], []);
export const SERVICES_AD_FRAMES = INTRO + SECTIONS.reduce((n, s) => n + sectionLen(s), 0) + OUTRO;

/* ------------------------------------------------------------------ shared visuals */

/** Beat pulse 0..1 that peaks on every beat. */
const pulse = (f: number) => Math.pow(1 - (f % B) / B, 3);

const Backdrop: React.FC<{ c: [string, string]; accent: string }> = ({ c, accent }) => {
  const f = useCurrentFrame();
  const p = pulse(f);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${c[0]} 0%, ${c[1]} 100%)`, overflow: "hidden" }}>
      {/* moving grid */}
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)", backgroundSize: "90px 90px", backgroundPosition: `0 ${(f * 2) % 90}px` }} />
      {/* glow blobs */}
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: 450, left: -300, top: 200 + Math.sin(f / 40) * 80, background: accent, opacity: 0.16 + 0.06 * p, filter: "blur(120px)" }} />
      <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 350, right: -250, bottom: 200 + Math.cos(f / 50) * 80, background: colors.primary, opacity: 0.25, filter: "blur(120px)" }} />
      {/* floating particles */}
      {Array.from({ length: 22 }).map((_, i) => {
        const y = 1920 - ((f * (1.2 + (i % 4) * 0.6) + i * 211) % 2100);
        return <div key={i} style={{ position: "absolute", left: (i * 149) % 1080, top: y, width: 6 + (i % 3) * 4, height: 6 + (i % 3) * 4, borderRadius: 6, background: i % 3 ? "#ffffff" : accent, opacity: 0.25 }} />;
      })}
    </AbsoluteFill>
  );
};

const Logo: React.FC<{ w: number; white?: boolean }> = ({ w, white = true }) => <Img src={staticFile(`brand/logo-${white ? "white" : "color"}.png`)} style={{ width: w }} />;

const PriceTag: React.FC<{ price: number; unit?: string; accent: string; k: number; big?: boolean }> = ({ price, unit, accent, k, big }) => (
  <div style={{ display: "inline-flex", alignItems: "baseline", gap: 12, direction: "rtl", padding: big ? "16px 44px" : "12px 34px", borderRadius: 60, background: accent, color: "#0a1a38", fontFamily: fonts.display, fontWeight: 800, transform: `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -12}deg)`, opacity: Math.min(1, k * 1.5), boxShadow: `0 12px 30px ${accent}66` }}>
    <span style={{ fontSize: big ? 110 : 86, lineHeight: 1 }}>{price}</span>
    <span style={{ fontSize: big ? 46 : 38 }}>ر.س</span>
    {unit && <span style={{ fontSize: 30, fontWeight: 700, opacity: 0.8 }}>/ {unit}</span>}
  </div>
);

/** One service in the spotlight: card slides in from the left (RTL reading), price pops on the next beat. */
const ServiceCard: React.FC<{ s: Svc; accent: string; dur: number; idx: number; total: number; big?: boolean }> = ({ s, accent, dur, idx, total, big }) => {
  const l = useCurrentFrame();
  const inK = spring({ frame: l, fps: 30, config: { damping: 15, stiffness: 170 } });
  const priceK = spring({ frame: l - (big ? 14 : 8), fps: 30, config: { damping: 9, stiffness: 180 } });
  const outK = interpolate(l, [dur - 7, dur], [0, 1], clamp);
  const p = pulse(l);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div dir="rtl" style={{ width: 900, padding: big ? "70px 60px 64px" : "56px 56px 50px", borderRadius: 56, background: "rgba(255,255,255,0.97)", boxShadow: `0 40px 90px rgba(0,0,0,0.45), 0 0 0 ${6 + p * 6}px ${accent}55`, transform: `translateX(${(1 - inK) * -900 + outK * 1100}px) rotate(${(1 - inK) * -6 + outK * 8}deg) scale(${1 + p * 0.012})`, textAlign: "center" }}>
        <div style={{ width: big ? 190 : 150, height: big ? 190 : 150, margin: "0 auto", borderRadius: "50%", background: `${accent}26`, display: "grid", placeItems: "center", fontSize: big ? 110 : 88, transform: `rotate(${Math.sin(l / 6) * 6}deg) scale(${1 + p * 0.08})` }}>{s.e}</div>
        {big && <div style={{ marginTop: 20, display: "inline-block", padding: "8px 30px", borderRadius: 40, background: colors.navy, color: "#fff", fontFamily: fonts.display, fontWeight: 800, fontSize: 40 }}>⭐ الباقة الكاملة</div>}
        <div style={{ marginTop: 26, fontFamily: fonts.display, fontWeight: 800, fontSize: big ? 76 : 62, lineHeight: 1.25, color: colors.textOnLight }}>{s.name}</div>
        <div style={{ marginTop: 18, fontFamily: fonts.text, fontWeight: 500, fontSize: big ? 44 : 40, lineHeight: 1.5, color: "#41546e" }}>{s.desc}</div>
        <div style={{ marginTop: 34 }}>
          <PriceTag price={s.price} unit={s.unit} accent={accent} k={priceK} big={big} />
        </div>
      </div>
      {!big && (
        <div style={{ position: "absolute", bottom: 300, display: "flex", gap: 14, direction: "rtl" }}>
          {Array.from({ length: total }).map((_, i) => (
            <div key={i} style={{ width: i === idx ? 46 : 16, height: 16, borderRadius: 8, background: i === idx ? accent : "rgba(255,255,255,0.35)" }} />
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

const SectionTitle: React.FC<{ s: Section; n: number }> = ({ s, n }) => {
  const l = useCurrentFrame();
  const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
  const k2 = spring({ frame: l - 8, fps: 30, config: { damping: 14 } });
  const out = interpolate(l, [TITLE - 6, TITLE], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: out }}>
      <div dir="rtl" style={{ textAlign: "center", transform: `scale(${0.5 + 0.5 * k})` }}>
        <div style={{ fontSize: 190, transform: `rotate(${(1 - k) * 90}deg)` }}>{s.icon}</div>
        <div style={{ marginTop: 10, fontFamily: fonts.display, fontWeight: 800, fontSize: 40, color: s.accent, letterSpacing: 2 }}>0{n}</div>
        <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 92, lineHeight: 1.15, color: "#fff", padding: "0 60px" }}>{s.title}</div>
        <div style={{ marginTop: 20, display: "inline-block", padding: "10px 34px", borderRadius: 40, background: s.accent, color: "#0a1a38", fontFamily: fonts.display, fontWeight: 800, fontSize: 46, transform: `translateY(${(1 - k2) * 60}px)`, opacity: k2 }}>{s.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Persistent top bar: logo + section label. */
const TopBar: React.FC<{ s: Section }> = ({ s }) => (
  <div dir="rtl" style={{ position: "absolute", top: 120, left: 60, right: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <div style={{ padding: "10px 28px", borderRadius: 40, background: "rgba(255,255,255,0.12)", border: `3px solid ${s.accent}`, color: "#fff", fontFamily: fonts.display, fontWeight: 800, fontSize: 38 }}>
      {s.icon} {s.title}
    </div>
    <Logo w={170} />
  </div>
);

/* ------------------------------------------------------------------ main */

export const ServicesAd: React.FC = () => {
  const f = useCurrentFrame();
  const total = SERVICES_AD_FRAMES;
  return (
    <AbsoluteFill style={{ background: colors.ink }}>
      {/* INTRO */}
      <Sequence durationInFrames={INTRO + 6}>
        <Intro />
      </Sequence>
      {SECTIONS.map((s, si) => {
        const st = starts[si];
        const len = sectionLen(s);
        const itemStart = TITLE + (s.hero ? HERO : 0);
        const per = s.perBeats * B;
        return (
          <Sequence key={s.key} from={st} durationInFrames={len}>
            <Backdrop c={s.bg} accent={s.accent} />
            <Sequence durationInFrames={TITLE}>
              <SectionTitle s={s} n={si + 1} />
            </Sequence>
            <Sequence from={TITLE} durationInFrames={len - TITLE}>
              <TopBar s={s} />
            </Sequence>
            {s.hero && (
              <Sequence from={TITLE} durationInFrames={HERO}>
                <ServiceCard s={s.hero} accent={s.accent} dur={HERO} idx={0} total={1} big />
              </Sequence>
            )}
            {s.items.map((it, i) => (
              <Sequence key={i} from={itemStart + i * per} durationInFrames={per}>
                <ServiceCard s={it} accent={s.accent} dur={per} idx={i} total={s.items.length} />
              </Sequence>
            ))}
            {/* flash on section change */}
            <Sequence durationInFrames={8}>
              <Flash />
            </Sequence>
          </Sequence>
        );
      })}
      <Sequence from={total - OUTRO}>
        <Outro />
      </Sequence>
      <Audio src={staticFile("audio/studio/music/tech.mp3")} volume={(fr) => interpolate(fr, [0, 6, total - 40, total], [0, 0.85, 0.85, 0], clamp)} />
      {/* subtle whoosh on each card */}
      {SECTIONS.flatMap((s, si) => {
        const itemStart = starts[si] + TITLE + (s.hero ? HERO : 0);
        const marks = [starts[si], ...(s.hero ? [starts[si] + TITLE] : []), ...s.items.map((_, i) => itemStart + i * s.perBeats * B)];
        return marks.map((m, j) => (
          <Sequence key={`${s.key}-${j}`} from={m} durationInFrames={20}>
            <Audio src={staticFile("audio/motion/sfx/sweep.mp3")} volume={0.28} />
          </Sequence>
        ));
      })}
      {f < 0 && null}
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const l = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(l, [0, 8], [0.5, 0], clamp) }} />;
};

const Intro: React.FC = () => {
  const l = useCurrentFrame();
  const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
  const words = ["ذكاء اصطناعي", "متاجر إلكترونية", "يوتيوب"];
  return (
    <AbsoluteFill>
      <Backdrop c={[colors.ink, colors.navy]} accent={colors.tealBright} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div dir="rtl" style={{ textAlign: "center" }}>
          <div style={{ transform: `scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 1.5) }}>
            <Logo w={520} />
          </div>
          <div style={{ marginTop: 30, fontFamily: fonts.display, fontWeight: 800, fontSize: 78, color: "#fff" }}>خدماتنا الرقمية</div>
          <div style={{ marginTop: 28, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
            {words.map((w, i) => {
              const wk = spring({ frame: l - 14 - i * 8, fps: 30, config: { damping: 12 } });
              return (
                <div key={w} style={{ padding: "10px 40px", borderRadius: 40, background: [colors.tealBright, colors.gold, "#ff4d5a"][i], color: "#0a1a38", fontFamily: fonts.display, fontWeight: 800, fontSize: 52, transform: `translateX(${(1 - wk) * (i % 2 ? 700 : -700)}px)` }}>
                  {w}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro: React.FC = () => {
  const l = useCurrentFrame();
  const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
  const k2 = spring({ frame: l - 12, fps: 30, config: { damping: 12 } });
  return (
    <AbsoluteFill>
      <Backdrop c={[colors.ink, colors.primary]} accent={colors.gold} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div dir="rtl" style={{ textAlign: "center" }}>
          <div style={{ transform: `scale(${0.5 + 0.5 * k})` }}>
            <Logo w={560} />
          </div>
          <div style={{ marginTop: 30, fontFamily: fonts.display, fontWeight: 800, fontSize: 70, color: "#fff", opacity: k2 }}>اطلب خدمتك وإزهلها..</div>
          <div style={{ fontFamily: fonts.display, fontWeight: 800, fontSize: 70, color: colors.gold, opacity: k2 }}>ندبرها لك</div>
          <div style={{ marginTop: 50, display: "inline-block", padding: "20px 56px", borderRadius: 60, background: "#fff", color: colors.navy, fontFamily: fonts.display, fontWeight: 800, fontSize: 64, direction: "ltr", transform: `scale(${0.6 + 0.4 * k2})`, boxShadow: `0 0 0 ${8 + pulse(l) * 10}px rgba(255,255,255,0.18)` }}>
            dabbirha.online
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
