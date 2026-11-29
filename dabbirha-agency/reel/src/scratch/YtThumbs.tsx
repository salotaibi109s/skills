import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import data from "../data/ytthumb-timeline.json";
import type { TimelineData } from "../lib/timing";
import { Cam, ShotPlayer, type ShotDef } from "./art";
import { ar, Captions, clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** «الصورة المصغرة: ٣ قواعد» — light creator-studio look, voice: Nasser, Dabbirha end card. */
export const ytThumbTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start } = makeStory(ytThumbTimeline, "audio/ytthumb");
const T = ytThumbTimeline.durationInFrames;
const txt = { fontFamily: SANS, fontWeight: 700 } as const;
const C = { bg: "#F5F1EA", ink: "#16141C", gray: "#8C8796", red: "#FF2D55", blue: "#2F6BFF", yellow: "#FFD23F", green: "#19B36B", card: "#FFFFFF" };

// ------------------------------------------------------------ backdrop
const Studio: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 760 + Math.sin(f / 50) * 120 - 500, top: 300 + Math.cos(f / 60) * 100 - 500, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,45,85,0.18) 0%, rgba(255,45,85,0) 65%)" }} />
    <div style={{ position: "absolute", left: 200 + Math.cos(f / 45) * 120 - 500, top: 1500 + Math.sin(f / 55) * 100 - 500, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(47,107,255,0.16) 0%, rgba(47,107,255,0) 65%)" }} />
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
      {Array.from({ length: 22 * 38 }).map((_, i) => (
        <circle key={i} cx={(i % 22) * 50 + 15} cy={Math.floor(i / 22) * 52 + 10} r={2} fill="#C9C2B6" />
      ))}
    </svg>
  </AbsoluteFill>
);

/** A mock video thumbnail (16:9). */
const Thumb: React.FC<{ w: number; bg: string; text?: string; size?: number; emoji?: string; clutter?: boolean; color?: string; style?: React.CSSProperties }> = ({ w, bg, text, size = 0.16, emoji, clutter, color = "#fff", style }) => {
  const h = (w * 9) / 16;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: w * 0.04, overflow: "hidden", background: bg, boxShadow: "0 18px 50px rgba(22,20,28,0.25)", flexShrink: 0, ...style }}>
      {clutter &&
        ["🍚", "🔥", "👨‍🍳", "🍗", "⭐", "😱", "💯", "🧂"].map((e, i) => (
          <div key={i} style={{ position: "absolute", left: random(`cx${i}`) * w * 0.85, top: random(`cy${i}`) * h * 0.8, fontSize: w * (0.08 + random(`cs${i}`) * 0.07), rotate: `${(random(`cr${i}`) - 0.5) * 40}deg` }}>
            {e}
          </div>
        ))}
      {emoji && <div style={{ position: "absolute", right: w * 0.04, bottom: -h * 0.06, fontSize: h * 0.86, lineHeight: 1 }}>{emoji}</div>}
      {text && (
        <div dir="rtl" style={{ position: "absolute", top: h * 0.08, left: w * 0.05, right: emoji ? w * 0.46 : w * 0.05, ...txt, fontSize: w * size, lineHeight: 1.15, color, WebkitTextStroke: `${Math.max(2, w * 0.008)}px #000`, paintOrder: "stroke fill", textAlign: "right" }}>
          {text}
        </div>
      )}
    </div>
  );
};

const VideoCard: React.FC<{ w: number; thumb: React.ReactNode; title: string }> = ({ w, thumb, title }) => (
  <div style={{ width: w, display: "flex", flexDirection: "column", gap: w * 0.03 }}>
    {thumb}
    <div dir="rtl" style={{ display: "flex", gap: w * 0.03, alignItems: "flex-start" }}>
      <div style={{ width: w * 0.09, height: w * 0.09, borderRadius: "50%", background: "#D8D2C8", flexShrink: 0 }} />
      <div style={{ flex: 1 }}>
        <div style={{ ...txt, fontSize: w * 0.05, color: C.ink, lineHeight: 1.25 }}>{title}</div>
        <div style={{ marginTop: 8, width: "55%", height: w * 0.025, borderRadius: 6, background: "#D8D2C8" }} />
      </div>
    </div>
  </div>
);

const Mark: React.FC<{ ok: boolean; p: number; size?: number }> = ({ ok, p, size = 110 }) =>
  p > 0.01 ? (
    <div style={{ width: size, height: size, borderRadius: "50%", background: ok ? C.green : C.red, color: "#fff", display: "grid", placeItems: "center", ...txt, fontSize: size * 0.6, scale: String(p), boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>{ok ? "✓" : "✕"}</div>
  ) : null;

const Chip: React.FC<{ p: number; text: string; top: number; color?: string; rot?: number }> = ({ p, text, top, color = C.red, rot = -3 }) =>
  p > 0.01 ? (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div dir="rtl" style={{ padding: "12px 44px 24px", borderRadius: 30, background: color, ...txt, fontSize: 60, color: "#fff", scale: String(p), rotate: `${rot}deg`, boxShadow: `0 16px 40px ${color}66` }}>
        {text}
      </div>
    </div>
  ) : null;

const Phone: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 620, h = 1160 }) => (
  <div style={{ width: w, height: h, borderRadius: 80, background: "#111", padding: 18, boxShadow: "0 40px 100px rgba(22,20,28,0.35)" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 64, background: "#fff", overflow: "hidden", position: "relative" }}>{children}</div>
  </div>
);

// ------------------------------------------------------------ shots
const feed = [
  { bg: "linear-gradient(135deg,#FF8A00,#FF2D55)", text: "رز مطاعم", emoji: "😮", title: "سر رز المطاعم في البيت" },
  { bg: "linear-gradient(135deg,#2F6BFF,#17C3B2)", text: "١٠ دقايق!", emoji: "🧹", title: "رتبت المطبخ كله بعشر دقايق" },
  { bg: "linear-gradient(135deg,#7B3FF2,#FF2D55)", text: "لا تشتريه", emoji: "🙅‍♂️", title: "جهاز مطبخ ما يستاهل فلوسه" },
  { bg: "linear-gradient(135deg,#19B36B,#FFD23F)", text: "وفّرت ٥٠٠", emoji: "💰", title: "كيف وفّرت ٥٠٠ ريال بالشهر" },
];

const shots: ShotDef[] = [
  // T01 — people judge before they watch; nail-sized
  {
    at: 0,
    C: ({ l, d }) => {
      const f = l;
      const scroll = interpolate(f, [0, at("T01", "والحكم")], [0, -380], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
      const shrink = ease(f, at("T01", "بحجم") - 4, at("T01", "ظفرك") + 8);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.0]} b={[540, 1000, 1.08]}>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - shrink * 0.85 }}>
            <Phone>
              <div style={{ position: "absolute", top: 40 + scroll, left: 30, right: 30, display: "flex", flexDirection: "column", gap: 44 }}>
                {[...feed, ...feed].map((c, i) => (
                  <VideoCard key={i} w={524} title={c.title} thumb={<Thumb w={524} bg={c.bg} text={c.text} emoji={c.emoji} />} />
                ))}
              </div>
            </Phone>
          </div>
          {shrink > 0.01 && (
            <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
              <div style={{ scale: String(interpolate(shrink, [0, 1], [3.2, 1])) }}>
                <Thumb w={170} bg={feed[0].bg} text={feed[0].text} emoji={feed[0].emoji} />
              </div>
              <div style={{ fontSize: 170, opacity: shrink, rotate: "-20deg" }}>👆</div>
            </div>
          )}
          <Chip p={pop(f, at("T01", "ظفرك") - 2, 30, 240, 11)} text="بحجم الظفر 💅" top={1270} color={C.ink} rot={0} />
        </Cam>
      );
    },
  },
  // T02 — three rules, #3 most channels get wrong
  {
    at: start("T02"),
    C: ({ l, d }) => {
      const f = start("T02") + l;
      const warn = pop(f, at("T02", "والثالثة") - 2, 30, 220, 10);
      return (
        <Cam l={l} d={d} a={[540, 960, 1.08]} b={[540, 960, 1.0]}>
          <div dir="rtl" style={{ position: "absolute", top: 640, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
            {[1, 2, 3].map((n, i) => {
              const p = pop(f, at("T02", "ثلاث") + i * 5, 30, 220, 12);
              const hot = n === 3 && warn > 0.5;
              return (
                <div key={n} style={{ width: 290, height: 400, borderRadius: 40, background: hot ? C.red : C.card, display: "grid", placeItems: "center", ...txt, fontSize: 220, color: hot ? "#fff" : C.ink, scale: String(p * (hot ? 1.08 : 1)), boxShadow: hot ? `0 24px 60px ${C.red}77` : "0 18px 50px rgba(22,20,28,0.15)", rotate: `${(i - 1) * 4}deg` }}>
                  {ar(n)}
                </div>
              );
            })}
          </div>
          <Chip p={warn} text="أغلب القنوات تغلط هنا ⚠️" top={1130} color={C.ink} rot={0} />
        </Cam>
      );
    },
  },
  // T03 — rule 1: three words max
  {
    at: start("T03"),
    C: ({ l, d }) => {
      const f = start("T03") + l;
      const small = ease(f, at("T03", "صغيرة") - 4, at("T03", "الجوال") + 8);
      const s = interpolate(small, [0, 1], [1, 0.45]);
      const marks = pop(f, at("T03", "بيقراها") - 2, 30, 240, 11);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.05]} b={[540, 1000, 1.0]}>
          <div style={{ position: "absolute", top: 570, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ padding: "8px 34px 18px", borderRadius: 26, background: C.ink, ...txt, fontSize: 54, color: "#fff", scale: String(pop(f, start("T03") + 2, 30, 220, 12)) }}>
              ١) ٣ كلمات بالكثير
            </div>
          </div>
          {[
            { ok: false, text: "أفضل طريقة عشان تخلي الرز حقك يطلع مثل المطاعم بالضبط", size: 0.075, emoji: undefined as string | undefined },
            { ok: true, text: "رز مطاعم", size: 0.17, emoji: "😮" },
          ].map((t, i) => (
            <div key={i} style={{ position: "absolute", top: 700 + i * 470, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
              <div style={{ scale: String(s), transformOrigin: "50% 50%" }}>
                <Thumb w={760} bg={i ? feed[0].bg : "linear-gradient(135deg,#6B6B78,#2E2E38)"} text={t.text} size={t.size} emoji={t.emoji} />
              </div>
              <div style={{ position: "absolute", right: 120 + (1 - small) * -60 }}>
                <Mark ok={t.ok} p={marks} />
              </div>
            </div>
          ))}
        </Cam>
      );
    },
  },
  // T04 — rule 2: one clear thing, contrasting colour
  {
    at: start("T04"),
    C: ({ l, d }) => {
      const f = start("T04") + l;
      const clean = pop(f, at("T04", "وجه") - 2, 30, 200, 12);
      const contrast = pop(f, at("T04", "يضاد") - 2, 30, 220, 11);
      const bad = pop(f, at("T04", "الزحمة") - 2, 30, 240, 11);
      return (
        <Cam l={l} d={d} a={[540, 980, 1.0]} b={[540, 1000, 1.06]}>
          <div style={{ position: "absolute", top: 570, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ padding: "8px 34px 18px", borderRadius: 26, background: C.ink, ...txt, fontSize: 54, color: "#fff", scale: String(pop(f, start("T04") + 2, 30, 220, 12)) }}>
              ٢) شي واحد واضح
            </div>
          </div>
          <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative" }}>
              <Thumb w={700} bg="linear-gradient(135deg,#C8A98A,#8C7A6B)" clutter text="أسهل كبسة رز دجاج سريعة" size={0.07} />
              <div style={{ position: "absolute", top: -40, right: -40 }}>
                <Mark ok={false} p={bad} />
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(clean) }}>
            <div style={{ position: "relative" }}>
              <Thumb w={700} bg={C.yellow} emoji="😮" text="رز مطاعم" size={0.15} color={C.blue} />
              <div style={{ position: "absolute", bottom: -36, left: 30, display: "flex", gap: 10, scale: String(contrast) }}>
                <div style={{ width: 70, height: 70, borderRadius: 16, background: C.yellow, border: "4px solid #fff" }} />
                <div style={{ width: 70, height: 70, borderRadius: 16, background: C.blue, border: "4px solid #fff" }} />
                <div dir="rtl" style={{ padding: "6px 20px 12px", borderRadius: 16, background: C.ink, ...txt, fontSize: 36, color: "#fff" }}>
                  لون يضاد
                </div>
              </div>
              <div style={{ position: "absolute", top: -40, right: -40 }}>
                <Mark ok p={bad} />
              </div>
            </div>
          </div>
        </Cam>
      );
    },
  },
  // T05 — rule 3: don't repeat the title
  {
    at: start("T05"),
    C: ({ l, d }) => {
      const f = start("T05") + l;
      const dup = pop(f, at("T05", "العنوان") - 2, 30, 220, 12);
      const good = pop(f, at("T05", "تكمّله") - 2, 30, 220, 12);
      const x = pop(f, at("T05", "مرتين") - 2, 30, 240, 11);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.05]} b={[540, 1000, 1.0]}>
          <div style={{ position: "absolute", top: 570, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ padding: "8px 34px 18px", borderRadius: 26, background: C.red, ...txt, fontSize: 54, color: "#fff", scale: String(pop(f, start("T05") + 2, 30, 220, 12)) }}>
              ٣) لا تكرر العنوان
            </div>
          </div>
          <div style={{ position: "absolute", top: 680, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(dup) }}>
            <div style={{ position: "relative" }}>
              <VideoCard w={620} title="طريقة الكبسة السهلة" thumb={<Thumb w={620} bg="linear-gradient(135deg,#6B6B78,#2E2E38)" text="طريقة الكبسة السهلة" size={0.1} />} />
              <div style={{ position: "absolute", top: -36, right: -36 }}>
                <Mark ok={false} p={x} size={96} />
              </div>
            </div>
          </div>
          <div style={{ position: "absolute", top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(good) }}>
            <div style={{ position: "relative" }}>
              <VideoCard w={620} title="طريقة الكبسة السهلة" thumb={<Thumb w={620} bg={feed[0].bg} text="السر في الرز 🤫" size={0.12} emoji="😮" />} />
              <div style={{ position: "absolute", top: -36, right: -36 }}>
                <Mark ok p={x} size={96} />
              </div>
            </div>
          </div>
        </Cam>
      );
    },
  },
  // T06 — Test & compare (desktop)
  {
    at: start("T06"),
    C: ({ l, d }) => {
      const f = start("T06") + l;
      const laptop = pop(f, at("T06", "يوتيوب") - 2, 30, 180, 13);
      const pc = pop(f, at("T06", "الكمبيوتر") - 2, 30, 240, 11);
      const slots = [0, 1, 2].map((i) => pop(f, at("T06", "ثلاث") + i * 6, 30, 220, 12));
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.1]} b={[540, 980, 1.0]}>
          <Chip p={pop(f, start("T06") + 2, 30, 220, 11)} text="ما تدري أي صورة أحسن؟ 🤔" top={560} color={C.ink} rot={0} />
          <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", scale: String(laptop) }}>
            <div style={{ width: 920, height: 600, borderRadius: 30, background: "#1A1A22", padding: 20 }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 16, background: "#fff", padding: 30, display: "flex", flexDirection: "column", gap: 24, direction: "ltr" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 40, height: 28, borderRadius: 8, background: C.red }} />
                  <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 34, color: C.ink }}>Studio · Thumbnail</div>
                </div>
                <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 44, color: C.blue }}>Test &amp; compare</div>
                <div style={{ display: "flex", gap: 20 }}>
                  {["A", "B", "C"].map((k, i) => (
                    <div key={k} style={{ position: "relative", scale: String(slots[i]) }}>
                      <Thumb w={262} bg={[feed[0].bg, C.yellow, feed[2].bg][i]} text={["رز مطاعم", "رز مطاعم", "السر هنا"][i]} emoji={["😮", "😮", "🤫"][i]} size={0.15} color={i === 1 ? C.blue : "#fff"} />
                      <div style={{ position: "absolute", top: 8, left: 8, width: 46, height: 46, borderRadius: 23, background: C.ink, color: "#fff", display: "grid", placeItems: "center", fontFamily: "Arial", fontWeight: 700, fontSize: 28 }}>{k}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ width: 1040, height: 34, borderRadius: "0 0 30px 30px", background: "#2A2A34" }} />
          </div>
          <Chip p={pc} text="💻 من الكمبيوتر" top={1420} color={C.blue} rot={0} />
        </Cam>
      );
    },
  },
  // T07 — watch-time share winner; not for Shorts
  {
    at: start("T07"),
    C: ({ l, d }) => {
      const f = start("T07") + l;
      const g = ease(f, start("T07") + 4, at("T07", "أكثر") + 6);
      const win = pop(f, at("T07", "أكثر") - 2, 30, 240, 10);
      const no = pop(f, at("T07", "الشورتس") - 2, 30, 240, 10);
      const bars: [string, number, string][] = [
        ["A", 54, C.red],
        ["B", 29, C.blue],
        ["C", 17, C.gray],
      ];
      return (
        <Cam l={l} d={d} a={[540, 980, 1.0]} b={[540, 1000, 1.06]}>
          <div style={{ position: "absolute", top: 560, left: 90, right: 90, padding: "36px 40px", borderRadius: 40, background: C.card, boxShadow: "0 20px 60px rgba(22,20,28,0.15)", direction: "ltr" }}>
            <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 40, color: C.ink }}>Watch time share</div>
            <div dir="rtl" style={{ ...txt, fontSize: 34, color: C.gray, textAlign: "left", marginBottom: 20 }}>
              نسبة وقت المشاهدة (مثال توضيحي)
            </div>
            {bars.map(([k, v, c]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, margin: "18px 0" }}>
                <div style={{ width: 54, fontFamily: "Arial", fontWeight: 700, fontSize: 42, color: C.ink }}>{k}</div>
                <div style={{ flex: 1, height: 56, borderRadius: 16, background: "#EEE9E1" }}>
                  <div style={{ width: `${v * g * 1.6}%`, maxWidth: "100%", height: "100%", borderRadius: 16, background: c }} />
                </div>
                <div style={{ width: 110, fontFamily: "Arial", fontWeight: 700, fontSize: 42, color: C.ink }}>{Math.round(v * g)}%</div>
              </div>
            ))}
            <div style={{ position: "absolute", top: 30, right: 40, padding: "8px 24px", borderRadius: 18, background: C.green, color: "#fff", fontFamily: "Arial", fontWeight: 700, fontSize: 36, scale: String(win) }}>🏆 Winner</div>
          </div>
          <Chip p={no} text="✕ ما تشتغل على الشورتس" top={1260} color={C.red} rot={-2} />
        </Cam>
      );
    },
  },
  // T08 — save + Dabbirha end card
  {
    at: start("T08"),
    C: ({ l, d }) => {
      const f = start("T08") + l;
      const endAt = at("T08", "ولو") - 2;
      if (f < endAt) {
        return (
          <Cam l={l} d={d} a={[540, 960, 1.05]} b={[540, 960, 1.0]}>
            <Chip p={pop(f, at("T08", "احفظ") - 2, 30, 240, 11)} text="🔖 احفظه قبل تصمم صورتك الجاية" top={880} color={C.ink} rot={0} />
          </Cam>
        );
      }
      const e = f - endAt;
      const logo = pop(e, 2, 30, 160, 12);
      const btn = pop(f, at("T08", "تابع") - 2, 30, 240, 11);
      return (
        <AbsoluteFill>
          {Array.from({ length: 28 }).map((_, i) => {
            const a = random(`yc${i}`) * Math.PI * 2;
            const v = 6 + random(`yv${i}`) * 12;
            const dd = v * e * Math.exp(-e / 36);
            const c = [C.red, C.blue, C.yellow, C.green][i % 4];
            return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 860 + Math.sin(a) * dd - 6 + e * 1.2, width: 12, height: 12, borderRadius: 3, background: c, rotate: `${e * 9 + i * 40}deg`, opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            <div style={{ width: 430, height: 430, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 30px 80px rgba(22,20,28,0.25)" }}>
              <Img src={staticFile("brand/logo-color.png")} style={{ width: 360 }} />
            </div>
            <div dir="rtl" style={{ ...txt, fontSize: 68, color: C.ink, opacity: logo }}>
              دبّرها… وقناتك تكبر 📈
            </div>
            <div dir="rtl" style={{ padding: "14px 70px 26px", borderRadius: 60, background: "#FE2C55", color: "#fff", ...txt, fontSize: 68, scale: String(btn * (1 + 0.04 * Math.sin(f / 5))), opacity: Math.min(1, btn * 1.4), boxShadow: "0 18px 50px rgba(254,44,85,0.45)" }}>
              + تابع دبّرها
            </div>
          </div>
        </AbsoluteFill>
      );
    },
  },
];

// ------------------------------------------------------------ cover
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Studio f={0} />
    <div dir="rtl" style={{ position: "absolute", top: 230, left: 50, right: 50, textAlign: "center", ...txt }}>
      <div style={{ fontSize: 110, color: C.ink, lineHeight: 1.15 }}>الصورة المصغرة</div>
      <div style={{ display: "inline-block", marginTop: 20, padding: "6px 40px 20px", borderRadius: 30, background: C.red, color: "#fff", fontSize: 100 }}>٣ قواعد</div>
      <div style={{ fontSize: 58, color: C.gray, marginTop: 30 }}>والثالثة أغلب القنوات تغلط فيها ⚠️</div>
    </div>
    <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
      <div style={{ rotate: "-5deg" }}>
        <Thumb w={480} bg={feed[0].bg} text="رز مطاعم" emoji="😮" />
      </div>
      <div style={{ rotate: "5deg", marginTop: 120 }}>
        <Thumb w={480} bg={C.yellow} text="السر هنا" emoji="🤫" color={C.blue} />
      </div>
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------ main
export const YtThumbs: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Studio f={f} />
      <ShotPlayer f={f} shots={shots} total={T} />
      <div style={{ position: "absolute", top: 222, left: 40, right: 40, height: 270, borderRadius: 44, background: "rgba(22,20,28,0.86)", boxShadow: "0 20px 50px rgba(22,20,28,0.25)" }} />
      <Captions timeline={ytThumbTimeline} top={250} />
      <Voices timeline={ytThumbTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={ytThumbTimeline} src="audio/ytthumb/music/calm.mp3" />
      {shots.slice(1).map((s, i) => (
        <Sfx key={i} name="whoosh" at={s.at - 2} gain={0.55} />
      ))}
      <Sfx name="swish" at={at("T01", "بحجم")} />
      <Sfx name="pop" at={at("T01", "ظفرك")} />
      <Sfx name="impact" at={at("T02", "والثالثة")} />
      <Sfx name="check" at={at("T03", "بيقراها")} />
      <Sfx name="pop" at={at("T04", "وجه")} />
      <Sfx name="check" at={at("T04", "الزحمة")} />
      <Sfx name="check" at={at("T05", "مرتين")} />
      <Sfx name="pop" at={at("T06", "ثلاث")} />
      <Sfx name="level" at={at("T07", "أكثر")} />
      <Sfx name="thud" at={at("T07", "الشورتس")} />
      <Sfx name="riser" at={at("T08", "ولو") - 12} />
      <Sfx name="pop" at={at("T08", "تابع")} />
    </AbsoluteFill>
  );
};
export const YtThumbsThumb: React.FC = () => <Cover />;
