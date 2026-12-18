import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import data from "../data/linkedin-timeline.json";
import type { TimelineData } from "../lib/timing";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** «٧ أوامر لكلود ترتب حسابك في لينكدإن» — dark, professional blue. Voice: Nasser. Prompts from the owner's images (2026-12-18).
 * A mock profile at the top upgrades section by section; each prompt gets a card that fills in, bullet by bullet. No brand logos. */
export const linkedinTimeline = data as TimelineData;
const TL = linkedinTimeline;
const { Sfx, SceneVoice, start, end } = makeStory(TL, "audio/linkedin");
const T = TL.durationInFrames;

const D = { bg: "#060A13", panel: "#0E1524", panel2: "#131C2F", line: "#22304A", ink: "#F2F5FA", ink2: "#9AA6BC", muted: "#56627A", blue: "#3D8BFF", sky: "#7CC4FF", gold: "#F5C451", green: "#45D49A", red: "#FF6B6B" };
const smooth = (x: number) => x * x * (3 - 2 * x);
const ease = (l: number, a: number, b: number) => smooth(interpolate(l, [a, b], [0, 1], clamp));
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => AR[Number(d)]);

type Prompt = { id: string; title: string; en: string; role: string; items: string[]; focus: number };
const PROMPTS: Prompt[] = [
  { id: "P1", title: "إعادة بناء الملف بالكامل", en: "The Profile Rebuild System", role: "تصرّف كخبير استراتيجيات LinkedIn وكاتب محتوى متخصص في العلامات الشخصية", items: ["عنوان مهني جديد وجذاب", "نبذة تعريفية مختصرة", "وصف لكل وظيفة أو منصب", "روابط قسم Featured", "عبارة صورة الغلاف", "أهم المهارات اللي تظهر أول"], focus: 0 },
  { id: "P2", title: "مختبر العناوين المهنية", en: "The Headline Lab", role: "تصرّف كخبير في تحديد الهوية والتموضع المهني", items: ["١٠ عناوين مختلفة", "زاوية تسويقية لكل عنوان", "أقل من ١٢ كلمة", "الفئة اللي يجذبها كل عنوان", "أفضل عنوانين مع السبب"], focus: 1 },
  { id: "P3", title: "قصة النبذة التعريفية", en: "The Summary Story", role: "تصرّف ككاتب محتوى محترف يكتب نيابة عن أصحاب الأعمال", items: ["افتتاحية قوية تشد الانتباه", "ثلاث فقرات قصيرة", "مثال واقعي وملموس", "لمسة إنسانية تعكس شخصيتك", "دعوة بسيطة للتواصل"], focus: 2 },
  { id: "P4", title: "إعادة كتابة الخبرات", en: "The Experience Rewrite", role: "تصرّف كمحرر سير ذاتية محترف، وعندك عين دقيقة للتفاصيل", items: ["وصف مختصر من سطر واحد", "ثلاث إنجازات واضحة", "الأدوات اللي استخدمتها", "تفصيل واحد يخلي تجربتك ما تُنسى"], focus: 3 },
  { id: "P5", title: "الغلاف والصورة الشخصية", en: "The Banner & Photo Brief", role: "تصرّف كمصمم هوية بصرية متخصص في العلامات الشخصية", items: ["النص المناسب للغلاف", "توزيع العناصر والتصميم", "لون وخلفية الغلاف", "أسلوب الصورة والإضاءة", "طريقة القص ومكان الظهور", "٣ أخطاء تخلي حسابك يبان قديم"], focus: 4 },
  { id: "P6", title: "استراتيجية التعليقات الأولى", en: "The First Comment Strategy", role: "تصرّف كخبير في بناء العلاقات المهنية والتواصل على LinkedIn", items: ["خمسة أساليب للتعليق", "مثالين لكل أسلوب", "روتين يومي ١٥ دقيقة", "رسالة تواصل بعد ما تتعرف عليه"], focus: 5 },
  { id: "P7", title: "اختبار الشخص الغريب", en: "The Stranger Test", role: "تصرّف كشخص يدخل ملفي على LinkedIn لأول مرة وما يعرف عني شي", items: ["انطباعك الأول بجملة وحدة", "أكثر ٣ أسطر سببت لك ارتباك", "أفضل عبارة لفتت انتباهك", "قيّم الوضوح من ١٠", "أعد كتابة أضعف جزء"], focus: 6 },
];
const PI = (id: string) => PROMPTS.findIndex((p) => p.id === id);

// ------------------------------------------------------------ background + chrome
const Backdrop: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${D.line}55 1px, transparent 1px), linear-gradient(90deg, ${D.line}55 1px, transparent 1px)`, backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.4) % 72}px`, maskImage: "radial-gradient(circle at 50% 35%, black 0%, transparent 70%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 90) * 220 - 750, top: 520 + Math.cos(f / 110) * 160 - 750, width: 1500, height: 1500, borderRadius: "50%", background: `radial-gradient(circle, ${D.blue}2e 0%, ${D.blue}00 60%)` }} />
    {Array.from({ length: 26 }).map((_, i) => {
      const y = (random(`py${i}`) * 2000 - f * (0.3 + random(`ps${i}`) * 0.6)) % 2000;
      return <div key={i} style={{ position: "absolute", left: random(`px${i}`) * 1080, top: y < 0 ? y + 2000 : y, width: 3, height: 3, borderRadius: 2, background: D.sky, opacity: 0.25 + random(`po${i}`) * 0.3 }} />;
    })}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

const Header: React.FC<{ f: number; step: number }> = ({ f, step }) => (
  <>
    <div style={{ position: "absolute", top: 64, left: 60, right: 60, height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 2, direction: "ltr" }}>
      <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: D.blue, boxShadow: `0 0 14px ${D.blue}`, borderRadius: 2 }} />
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 92, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: SANS }}>
      <div style={{ fontSize: 30, fontWeight: 700, color: D.ink }}>
        Claude <span style={{ color: D.muted }}>×</span> LinkedIn
      </div>
      <div style={{ display: "flex", gap: 10, direction: "rtl" }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ width: 26, height: 8, borderRadius: 4, background: i < step ? D.blue : "rgba(255,255,255,0.12)", boxShadow: i === step - 1 ? `0 0 12px ${D.blue}` : undefined }} />
        ))}
      </div>
    </div>
  </>
);

// ------------------------------------------------------------ the mock profile (upgrades with each prompt)
const Bar: React.FC<{ w: number | string; h?: number; on?: boolean; k?: number; style?: React.CSSProperties }> = ({ w, h = 18, on, k = 1, style }) => (
  <div style={{ width: w, height: h, borderRadius: h / 2, background: on ? `linear-gradient(90deg, ${D.blue}, ${D.sky})` : "rgba(255,255,255,0.09)", opacity: on ? k : 1, ...style }} />
);
const Reveal: React.FC<{ k: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k, children, style }) => (
  <div style={{ clipPath: `inset(0 0 0 ${(1 - k) * 100}%)`, ...style }}>{children}</div>
);

/** u: upgrade progress per section [rebuild, headline, about, exp, banner, comments, stranger] */
const Profile: React.FC<{ f: number; u: number[]; hl: number }> = ({ f, u, hl }) => {
  const glow = (i: number) => (hl === i ? `0 0 0 3px ${D.blue}, 0 0 40px ${D.blue}66` : "none");
  const base = u[0];
  return (
    <div dir="rtl" style={{ position: "absolute", left: 70, right: 70, top: 0, height: 650, borderRadius: 32, background: D.panel, border: `1px solid ${D.line}`, overflow: "hidden", fontFamily: SANS, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
      {/* banner */}
      <div style={{ position: "relative", height: 170, background: "#1A2234", boxShadow: glow(4) }}>
        <div style={{ position: "absolute", inset: 0, opacity: u[4], background: `linear-gradient(120deg, #0B3B8C 0%, ${D.blue} 55%, ${D.sky} 100%)` }} />
        <Reveal k={u[4]} style={{ position: "absolute", left: 40, top: 54, fontSize: 38, fontWeight: 700, color: "#fff" }}>أساعد المتاجر الصغيرة تبيع أونلاين</Reveal>
      </div>
      {/* avatar */}
      <div style={{ position: "absolute", right: 46, top: 96, width: 150, height: 150, borderRadius: "50%", background: "#25304A", border: `6px solid ${D.panel}`, boxShadow: u[4] > 0.5 ? `0 0 0 4px ${D.gold}` : undefined, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <svg width={110} height={110} viewBox="0 0 24 24">
          <circle cx={12} cy={9} r={4.2} fill={u[4] > 0.5 ? "#9FB3D9" : "#3B4763"} />
          <path d="M3.5 22c0-4.8 3.8-8.2 8.5-8.2s8.5 3.4 8.5 8.2z" fill={u[4] > 0.5 ? "#9FB3D9" : "#3B4763"} />
        </svg>
      </div>
      <div style={{ position: "absolute", right: 46, left: 46, top: 262 }}>
        {/* name */}
        <div style={{ height: 50, display: "flex", alignItems: "center" }}>
          {base < 0.5 ? <Bar w={300} h={30} /> : <div style={{ fontSize: 42, fontWeight: 700, color: D.ink }}>اسمك هنا</div>}
        </div>
        {/* headline */}
        <div style={{ marginTop: 10, minHeight: 46, borderRadius: 12, padding: hl === 1 ? "4px 10px" : 0, boxShadow: glow(1) }}>
          {u[1] < 0.02 ? <Bar w={560} on={base > 0.5} k={0.35} /> : <Reveal k={u[1]} style={{ fontSize: 32, fontWeight: 600, color: D.sky }}>مستشار تسويق رقمي | أساعد المتاجر تضاعف مبيعاتها</Reveal>}
        </div>
        {/* about */}
        <div style={{ marginTop: 22, borderRadius: 12, padding: hl === 2 ? "8px 10px" : 0, boxShadow: glow(2) }}>
          <div style={{ fontSize: 22, color: D.muted, fontWeight: 600, marginBottom: 8 }}>نبذة</div>
          {u[2] < 0.02 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Bar w="92%" h={14} on={base > 0.5} k={0.3} />
              <Bar w="78%" h={14} on={base > 0.5} k={0.3} />
            </div>
          ) : (
            <Reveal k={u[2]} style={{ fontSize: 26, lineHeight: 1.5, color: D.ink2 }}>بديت بمتجر صغير خسر أول ٣ شهور… واليوم أساعد غيري يتجنب نفس الأخطاء.</Reveal>
          )}
        </div>
        {/* experience */}
        <div style={{ marginTop: 22, borderRadius: 12, padding: hl === 3 ? "8px 10px" : 0, boxShadow: glow(3) }}>
          <div style={{ fontSize: 22, color: D.muted, fontWeight: 600, marginBottom: 8 }}>الخبرات</div>
          {u[3] < 0.02 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <Bar w="70%" h={14} on={base > 0.5} k={0.3} />
              <Bar w="84%" h={14} on={base > 0.5} k={0.3} />
            </div>
          ) : (
            <Reveal k={u[3]} style={{ fontSize: 25, lineHeight: 1.5, color: D.ink2 }}>
              <span style={{ color: D.ink, fontWeight: 700 }}>مدير تسويق</span> · رفعت المبيعات <span style={{ color: D.green, fontWeight: 700 }}>٣٢٪</span> في ٦ شهور
            </Reveal>
          )}
        </div>
      </div>
      <div style={{ position: "absolute", left: 24, bottom: 18, fontSize: 18, color: D.muted, fontWeight: 600 }}>ملف تجريبي</div>
      {/* rebuild sweep */}
      {base > 0 && base < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, right: `${base * 100}%`, width: 160, background: `linear-gradient(90deg, transparent, ${D.sky}55, transparent)` }} />}
      {/* stranger: an eye scanning */}
      {u[6] > 0 && u[6] < 1 && (
        <div style={{ position: "absolute", top: 120 + Math.sin(f / 7) * 18 + u[6] * 380, right: 80 + ((f * 9) % 820), width: 90, height: 90, borderRadius: "50%", border: `4px solid ${D.gold}`, boxShadow: `0 0 30px ${D.gold}88`, background: `${D.gold}22` }} />
      )}
    </div>
  );
};

// ------------------------------------------------------------ prompt card
const Card: React.FC<{ f: number; p: Prompt; t0: number; t1: number }> = ({ f, p, t0, t1 }) => {
  const n = PI(p.id) + 1;
  const a = pop(f, t0, 30, 170, 15);
  const r = pop(f, t0 + 12, 30, 170, 15);
  const step = (t1 - t0 - 40) / p.items.length;
  return (
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 0, fontFamily: SANS, opacity: Math.min(1, a * 1.3), translate: `0px ${(1 - a) * 60}px` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 96, height: 96, borderRadius: 26, background: `linear-gradient(135deg, ${D.blue}, #1D4ED8)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 62, fontWeight: 700, color: "#fff", boxShadow: `0 10px 40px ${D.blue}66` }}>{ar(n)}</div>
        <div>
          <div style={{ fontSize: 58, fontWeight: 700, color: D.ink, lineHeight: 1.15 }}>{p.title}</div>
          <div style={{ fontSize: 30, color: D.sky, direction: "ltr", textAlign: "right", fontWeight: 600, marginTop: 4 }}>{p.en}</div>
        </div>
      </div>
      <div style={{ marginTop: 26, padding: "18px 24px", borderRadius: 20, background: D.panel2, border: `1px solid ${D.line}`, borderRight: `6px solid ${D.blue}`, fontSize: 36, lineHeight: 1.45, color: D.ink, opacity: Math.min(1, r * 1.3), translate: `${(1 - r) * -40}px 0px` }}>
        <span style={{ color: D.gold, fontWeight: 700 }}>الدور: </span>
        {p.role}
      </div>
      <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 20 }}>
        {p.items.map((it, i) => {
          const ti = t0 + 30 + i * step;
          const k = pop(f, ti, 30, 220, 16);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 42, fontWeight: 600, color: D.ink, opacity: f < ti ? 0.0 : Math.min(1, k * 1.4), translate: `${(1 - k) * -50}px 0px` }}>
              <svg width={44} height={44} viewBox="0 0 24 24" style={{ flex: "none" }}>
                <circle cx={12} cy={12} r={11} fill={`${D.green}22`} stroke={D.green} strokeWidth={1.6} />
                <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke={D.green} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={20} strokeDashoffset={20 * (1 - Math.min(1, k))} />
              </svg>
              {it}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ hook
const Hook: React.FC<{ f: number; l: number }> = ({ f, l }) => {
  const secs = Math.max(0, 6 - Math.floor(l / 14));
  const ring = interpolate(l, [0, 84], [1, 0], clamp);
  const out = ease(l, 120, 150);
  const title = pop(f, start("H") + 150, 30, 160, 12);
  const sub = pop(f, start("H") + 170, 30, 160, 13);
  const cursorX = interpolate(l, [10, 40, 70, 95], [1100, 640, 640, 1180], clamp);
  const cursorY = interpolate(l, [10, 40, 70, 95], [500, 360, 360, 260], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, opacity: 1 - out, scale: String(1 - out * 0.1), filter: out > 0 ? `blur(${out * 10}px)` : undefined }}>
        <Profile f={f} u={[0, 0, 0, 0, 0, 0, 0]} hl={-1} />
        <svg width={56} height={56} viewBox="0 0 24 24" style={{ position: "absolute", left: cursorX, top: cursorY, filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.6))" }}>
          <path d="M4 2l15 9-7 1.6L8.6 20z" fill="#fff" stroke="#000" strokeWidth={1} />
        </svg>
      </div>
      {/* the six-second ring */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 930, display: "flex", justifyContent: "center", opacity: 1 - out }}>
        <svg width={300} height={300} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={44} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={6} />
          <circle cx={50} cy={50} r={44} fill="none" stroke={secs <= 2 ? D.red : D.blue} strokeWidth={6} strokeLinecap="round" strokeDasharray={276.5} strokeDashoffset={276.5 * (1 - ring)} transform="rotate(-90 50 50)" />
        </svg>
        <div style={{ position: "absolute", top: 70, fontFamily: SANS, fontWeight: 700, fontSize: 130, color: secs <= 2 ? D.red : D.ink, lineHeight: 1 }}>{ar(secs)}</div>
        <div style={{ position: "absolute", top: 320, fontFamily: SANS, fontWeight: 600, fontSize: 40, color: D.ink2 }}>ثواني بس</div>
      </div>
      {/* title */}
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
        <div style={{ fontSize: 260, lineHeight: 1, color: D.blue, textShadow: `0 0 80px ${D.blue}aa`, opacity: Math.min(1, title * 1.3), scale: String(0.6 + 0.4 * title) }}>{ar(7)}</div>
        <div style={{ fontSize: 96, color: D.ink, marginTop: 10, opacity: Math.min(1, title * 1.3) }}>أوامر لكلود</div>
        <div style={{ fontSize: 50, color: D.ink2, marginTop: 18, opacity: Math.min(1, sub * 1.3), translate: `0px ${(1 - sub) * 30}px` }}>ترتب حسابك في لينكدإن من أوله لآخره</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ prompt scene: profile (camera on the section) + card
const FOCUS_Y = [300, 300, 380, 470, 90, 300, 300];
const PromptScene: React.FC<{ f: number; l: number; id: string }> = ({ f, l, id }) => {
  const i = PI(id);
  const p = PROMPTS[i];
  const s = TL.scenes.find((x) => x.id === id)!;
  const vEnd = s.from + s.voFrom + (s.voDurationInFrames ?? s.durationInFrames);
  // upgrades: earlier prompts done, this one animates across the voice
  const u = PROMPTS.map((_, j) => (j < i ? 1 : j === i ? ease(l, 40, 40 + (vEnd - s.from - 60)) : 0));
  if (i === 0) u[0] = ease(l, 30, 150);
  if (i >= 1) u[0] = 1;
  // camera: push on the section, then settle
  const z = 1 + 0.18 * ease(l, 0, 40) - 0.08 * ease(l, 200, 320);
  const fy = FOCUS_Y[i];
  // the big number
  const big = interpolate(l, [0, 6, 22, 34], [0, 1, 1, 0], clamp);
  const bigS = interpolate(l, [0, 34], [1.5, 0.7], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 175, height: 650, transformOrigin: `540px ${fy}px`, scale: String(z * 0.92) }}>
        <Profile f={f} u={u} hl={i === 0 ? -1 : i} />
        {i === 5 && (
          <div style={{ position: "absolute", left: 100, top: 360, display: "flex", flexDirection: "column", gap: 14 }}>
            {[0, 1, 2].map((k) => {
              const q = pop(f, s.from + 70 + k * 40, 30, 200, 14);
              return (
                <div key={k} style={{ opacity: Math.min(1, q * 1.4), scale: String(0.6 + 0.4 * q), padding: "12px 20px", borderRadius: "22px 22px 22px 4px", background: D.blue, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 26, boxShadow: `0 10px 30px ${D.blue}55` }}>
                  {["تعليق مفيد 💡", "سؤال ذكي ❓", "تجربة شخصية ✍️"][k]}
                </div>
              );
            })}
          </div>
        )}
        {i === 4 &&
          [0, 1, 2].map((k) => {
            const q = pop(f, s.from + 200 + k * 16, 30, 220, 14);
            return (
              <div key={k} style={{ position: "absolute", left: 120 + k * 250, top: 560, opacity: Math.min(1, q * 1.4), scale: String(q), fontFamily: SANS, fontSize: 30, fontWeight: 700, color: D.red, background: `${D.red}1f`, border: `2px solid ${D.red}`, borderRadius: 16, padding: "6px 16px" }}>
                ✕ {["صورة قديمة", "غلاف فاضي", "نص مزدحم"][k]}
              </div>
            );
          })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880 }}>
        <Card f={f} p={p} t0={s.from + 18} t1={vEnd} />
      </div>
      {big > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 520, lineHeight: 1, color: D.ink, opacity: big, scale: String(bigS), textShadow: `0 0 120px ${D.blue}` }}>{ar(i + 1)}</div>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ outro
const Outro: React.FC<{ f: number; l: number }> = ({ f, l }) => {
  const a = pop(f, start("E") + 6, 30, 170, 13);
  const b = pop(f, start("E") + 40, 30, 170, 13);
  const logo = pop(f, start("E") + 90, 30, 160, 12);
  const arrow = Math.sin(l / 6) * 14;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, scale: "0.8", opacity: 0.55 }}>
        <Profile f={f} u={[1, 1, 1, 1, 1, 1, 1]} hl={-1} />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 860, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
        <div style={{ fontSize: 88, color: D.ink, opacity: Math.min(1, a * 1.3), translate: `0px ${(1 - a) * 40}px` }}>الأوامر السبعة كاملة</div>
        <div style={{ fontSize: 64, color: D.sky, marginTop: 14, opacity: Math.min(1, b * 1.3) }}>في الكابشن</div>
        <div style={{ fontSize: 90, color: D.blue, marginTop: 6, translate: `0px ${arrow}px`, opacity: Math.min(1, b * 1.3) }}>↓</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", opacity: Math.min(1, logo * 1.4), scale: String(0.8 + 0.2 * logo) }}>
        <Img src={staticFile("brand/logo-white.png")} style={{ width: 400 }} />
      </div>
    </AbsoluteFill>
  );
};

const Cover: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: SANS }}>
    <Backdrop f={0} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 170, scale: "0.86", opacity: 0.9 }}>
      <Profile f={0} u={[1, 1, 1, 1, 1, 0, 0]} hl={-1} />
    </div>
    <div dir="rtl" style={{ position: "absolute", left: 50, right: 50, top: 860, textAlign: "center", fontWeight: 700 }}>
      <div style={{ fontSize: 250, lineHeight: 1, color: D.blue, textShadow: `0 0 90px ${D.blue}aa` }}>{ar(7)}</div>
      <div style={{ fontSize: 100, color: D.ink, lineHeight: 1.2 }}>أوامر لكلود</div>
      <div style={{ fontSize: 58, color: D.ink2, marginTop: 16 }}>ترتب حسابك في لينكدإن</div>
    </div>
  </AbsoluteFill>
);

export const LinkedinPrompts: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = TL.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = TL.scenes[Math.max(0, idx)];
  const l = f - sc.from;
  const cut = idx > 0 ? interpolate(l, [0, 10], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.18, 0], clamp) : 0;
  const step = sc.id.startsWith("P") ? PI(sc.id) + 1 : sc.id === "E" ? 7 : 0;
  const body = sc.id === "H" ? <Hook f={f} l={l} /> : sc.id === "E" ? <Outro f={f} l={l} /> : <PromptScene f={f} l={l} id={sc.id} />;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
      <Backdrop f={f} />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String(1 + cut * 0.14), filter: cut > 0.03 ? `blur(${cut * 16}px)` : undefined }}>{body}</AbsoluteFill>
      {/* blue wipe on every cut */}
      {idx > 0 && l < 12 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${interpolate(l, [0, 12], [-30, 110])}%`, width: "28%", background: `linear-gradient(90deg, transparent, ${D.blue}66, transparent)`, transform: "skewX(-14deg)" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(120,170,255,${flash})` }} />}
      <Header f={f} step={step} />

      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <MusicBed timeline={TL} src="audio/linkedin/music/calm.mp3" />
      {TL.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.5} />
      ))}
      {PROMPTS.map((p) => (
        <Sfx key={p.id} name="impact" at={start(p.id) + 4} gain={0.55} />
      ))}
      {PROMPTS.flatMap((p) => {
        const s = TL.scenes.find((x) => x.id === p.id)!;
        const t0 = s.from + 18;
        const t1 = s.from + s.voFrom + (s.voDurationInFrames ?? s.durationInFrames);
        const st = (t1 - t0 - 40) / p.items.length;
        return p.items.map((_, i) => <Sfx key={`${p.id}${i}`} name="tick" at={Math.round(t0 + 30 + i * st)} gain={0.35} />);
      })}
      {Array.from({ length: 6 }).map((_, i) => (
        <Sfx key={`c${i}`} name="tick" at={start("H") + i * 14} gain={0.5} />
      ))}
      <Sfx name="riser" at={start("H") + 100} gain={0.45} />
      <Sfx name="impact" at={start("H") + 150} />
      <Sfx name="ding" at={start("E") + 90} gain={0.6} />
      <Sfx name="pop" at={start("E") + 40} gain={0.6} />
    </AbsoluteFill>
  );
};
export const LinkedinPromptsThumb: React.FC = () => <Cover />;
// keep end() referenced for parity with the kit API
void end;
