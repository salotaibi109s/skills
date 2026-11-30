import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import data from "../data/ytsubs-timeline.json";
import type { TimelineData } from "../lib/timing";
import { Cam, ShotPlayer, type ShotDef } from "./art";
import { ar, Captions, clamp, ease, jolt, makeStory, MusicBed, pop, RedVignette, SANS, Voices } from "./kit";

/** «معادلة أول ١٠٠٠ مشترك» — chalkboard look, voice: Nasser, Dabbirha end card. */
export const ytSubsTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start } = makeStory(ytSubsTimeline, "audio/ytsubs");
const T = ytSubsTimeline.durationInFrames;
export const K = { board: "#1E2B27", board2: "#243530", chalk: "#F3F0E6", yellow: "#F6D860", pink: "#F48FB1", blue: "#8FD3F4", green: "#9BE38F", red: "#FF6B6B", wood: "#6B4A2E" };
export const chalk = { fontFamily: SANS, fontWeight: 700, color: K.chalk, textShadow: "0 0 3px rgba(255,255,255,0.45), 0 0 1px rgba(255,255,255,0.8)" } as const;

// ------------------------------------------------------------ board
export const Board: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 40%, ${K.board2} 0%, ${K.board} 60%, #142019 100%)`, overflow: "hidden" }}>
    {Array.from({ length: 9 }).map((_, i) => (
      <div key={i} style={{ position: "absolute", left: random(`sm${i}`) * 1080 - 250, top: random(`sn${i}`) * 1920 - 150, width: 500, height: 300, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,255,255,0.06), rgba(255,255,255,0))", rotate: `${random(`so${i}`) * 180}deg` }} />
    ))}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 260 }).map((_, i) => (
        <circle key={i} cx={random(`dx${i}`) * 1080} cy={random(`dy${i}`) * 1920} r={0.8 + random(`dr${i}`) * 1.6} fill="#fff" opacity={0.05 + random(`do${i}`) * 0.08} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => {
        const y = ((random(`fy${i}`) * 1900 - f * (0.3 + random(`fs${i}`) * 0.4)) % 1900 + 1900) % 1900;
        return <circle key={`p${i}`} cx={random(`fx${i}`) * 1080} cy={y} r={2.5} fill="#fff" opacity={0.25} />;
      })}
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: `linear-gradient(${K.wood}, #4A3220)`, boxShadow: "0 -8px 20px rgba(0,0,0,0.4)" }} />
    <div style={{ position: "absolute", left: 160, bottom: 50, width: 110, height: 22, borderRadius: 6, background: "#F3F0E6", rotate: "-6deg" }} />
    <div style={{ position: "absolute", left: 300, bottom: 52, width: 80, height: 22, borderRadius: 6, background: K.yellow, rotate: "4deg" }} />
  </AbsoluteFill>
);

/** Chalk text that "writes" in from right to left (RTL reveal). */
export const Write: React.FC<{ text: string; f: number; t0: number; dur?: number; size?: number; color?: string; style?: React.CSSProperties; ltr?: boolean }> = ({ text, f, t0, dur = 12, size = 90, color = K.chalk, style, ltr }) => {
  const k = ease(f, t0 - 2, t0 + dur);
  if (k <= 0) return null;
  const clip = ltr ? `inset(0 ${(1 - k) * 100}% 0 0)` : `inset(0 0 0 ${(1 - k) * 100}%)`;
  return (
    <div dir={ltr ? "ltr" : "rtl"} style={{ ...chalk, fontSize: size, color, clipPath: clip, whiteSpace: "nowrap", ...style }}>
      {text}
    </div>
  );
};

/** Chalk stroke path that draws on. */
export const Draw: React.FC<{ d: string; f: number; t0: number; dur?: number; color?: string; w?: number; len?: number }> = ({ d, f, t0, dur = 14, color = K.chalk, w = 9, len = 1600 }) => {
  const k = ease(f, t0 - 2, t0 + dur);
  return <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - k)} opacity={0.92} style={{ filter: "drop-shadow(0 0 2px rgba(255,255,255,0.4))" }} />;
};

const Head: React.FC<{ f: number; t0: number; text: string; color?: string }> = ({ f, t0, text, color = K.yellow }) => (
  <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <Write text={text} f={f} t0={t0} size={84} color={color} />
  </div>
);

const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ------------------------------------------------------------ shots
const shots: ShotDef[] = [
  // K01 — 1000 is a calculation; most get it wrong
  {
    at: 0,
    C: ({ l, d }) => {
      const f = l;
      const j = jolt(f, at("K01", "غلط"));
      return (
        <AbsoluteFill style={{ translate: `${j.sx}px ${j.sy}px` }}>
          <Cam l={l} d={d} a={[540, 1000, 1.2]} b={[540, 980, 1.0]}>
            <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 18, padding: "8px 34px 16px", borderRadius: 26, border: `5px solid ${K.red}`, ...chalk, fontSize: 64, color: K.red, scale: String(pop(f, at("K01", "يوتيوب") - 4, 30, 220, 11)) }}>
                ▶ يوتيوب
              </div>
            </div>
            <div style={{ position: "absolute", top: 740, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, direction: "rtl" }}>
              <Write text="١٠٠٠ مشترك" f={f} t0={2} size={130} />
              <Write text="=" f={f} t0={at("K01", "حسبة") - 8} size={130} color={K.yellow} />
              <Write text="؟" f={f} t0={at("K01", "حسبة")} size={150} color={K.pink} />
            </div>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <Draw d="M 180 1120 Q 540 1150 900 1110" f={f} t0={at("K01", "حسبة") + 4} color={K.yellow} />
              <Draw d="M 330 1250 L 470 1390 M 470 1250 L 330 1390" f={f} t0={at("K01", "غلط") - 2} color={K.red} w={14} len={500} />
            </svg>
            <div style={{ position: "absolute", top: 1270, left: 520 }}>
              <Write text="أغلب الناس" f={f} t0={at("K01", "وأغلب")} size={70} color={K.red} />
            </div>
          </Cam>
          <RedVignette k={j.k * 0.5} />
        </AbsoluteFill>
      );
    },
  },
  // K02 — 10×100 vs 100×10
  {
    at: start("K02"),
    C: ({ l, d }) => {
      const f = start("K02") + l;
      const row = (top: number, a: string, b: string, t: number, hi: boolean) => (
        <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 26, direction: "rtl" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Write text={a} f={f} t0={t} size={120} color={hi ? K.green : K.chalk} />
            <Write text="مشترك/فيديو" f={f} t0={t + 6} size={40} color="rgba(243,240,230,0.7)" />
          </div>
          <Write text="×" f={f} t0={t + 8} size={110} color={K.yellow} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Write text={b} f={f} t0={t + 14} size={120} color={hi ? K.green : K.chalk} />
            <Write text="فيديو" f={f} t0={t + 20} size={40} color="rgba(243,240,230,0.7)" />
          </div>
          <Write text="= ١٠٠٠" f={f} t0={t + 24} size={110} color={K.yellow} />
        </div>
      );
      const t2 = at("K02", "يجيب", 1);
      return (
        <Cam l={l} d={d} a={[540, 900, 1.12]} b={[540, 1080, 1.0]}>
          {row(640, "١٠", "١٠٠", at("K02", "عشر") - 4, false)}
          {row(1010, "١٠٠", "١٠", t2, true)}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 120 1290 Q 540 1340 960 1290" f={f} t0={at("K02", "عشرة")} color={K.green} />
          </svg>
          <div style={{ position: "absolute", top: 1380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="(مثال)" f={f} t0={at("K02", "بس") - 2} size={46} color="rgba(243,240,230,0.6)" />
          </div>
        </Cam>
      );
    },
  },
  // K03 — the real question
  {
    at: start("K03"),
    C: ({ l, d }) => {
      const f = start("K03") + l;
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.0]} b={[540, 960, 1.15]}>
          <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: 1 - ease(f, at("K03", "السؤال", 1) - 4, at("K03", "السؤال", 1) + 4) * 0.7 }}>
            <Write text="كم فيديو أنزّل؟" f={f} t0={at("K03", "كم") - 2} size={90} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 200 770 L 880 770" f={f} t0={at("K03", "السؤال", 1) - 2} color={K.red} w={12} len={700} />
          </svg>
          <div style={{ position: "absolute", top: 940, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="كيف أخلي الفيديو الواحد يجيب أكثر؟" f={f} t0={at("K03", "كيف") - 2} dur={22} size={66} color={K.yellow} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 60 1000 Q 60 900 540 900 Q 1020 900 1020 1010 Q 1020 1110 540 1110 Q 60 1110 60 1000 Z" f={f} t0={at("K03", "أكثر") - 4} color={K.pink} w={8} len={2600} />
          </svg>
        </Cam>
      );
    },
  },
  // K04 — topic people search: autocomplete
  {
    at: start("K04"),
    C: ({ l, d }) => {
      const f = start("K04") + l;
      const q = "طريقة الكبسة";
      const typed = Math.floor(interpolate(f, [at("K04", "اكتب"), at("K04", "يوتيوب") + 4], [0, q.length], clamp));
      const sug = ["طريقة الكبسة السعودية", "طريقة الكبسة باللحم", "طريقة الكبسة بالقدر الضغط", "طريقة الكبسة للمبتدئين"];
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.05]} b={[540, 1040, 1.0]}>
          <Head f={f} t0={start("K04") + 2} text="١) موضوع الناس تدوّر عليه" />
          <div style={{ position: "absolute", top: 760, left: 90, right: 90 }}>
            <div style={{ height: 120, borderRadius: 60, border: `5px solid ${K.chalk}`, display: "flex", alignItems: "center", padding: "0 36px", gap: 20, direction: "rtl", opacity: pop(f, at("K04", "اكتب") - 4, 30, 220, 12) }}>
              <div style={{ fontSize: 56 }}>🔍</div>
              <div style={{ ...chalk, fontSize: 60 }}>
                {q.slice(0, typed)}
                <span style={{ opacity: Math.floor(f / 8) % 2 ? 0 : 1 }}>|</span>
              </div>
            </div>
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 14 }}>
              {sug.map((s, i) => {
                const p = pop(f, at("K04", "والاقتراحات") + i * 5, 30, 220, 13);
                return (
                  <div key={s} dir="rtl" style={{ ...chalk, fontSize: 52, padding: "10px 30px", borderBottom: "3px dashed rgba(243,240,230,0.3)", opacity: Math.min(1, p * 1.3), translate: `${(1 - p) * -60}px 0px`, color: i === 0 ? K.yellow : K.chalk }}>
                    🔍 {s}
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ position: "absolute", top: 1460, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="← هذي أفكار فيديوهاتك" f={f} t0={at("K04", "تكتبها") - 2} size={60} color={K.green} />
          </div>
        </Cam>
      );
    },
  },
  // K05 — series
  {
    at: start("K05"),
    C: ({ l, d }) => {
      const f = start("K05") + l;
      const parts = ["جزء ١", "جزء ٢", "جزء ٣"];
      const bell = pop(f, at("K05", "يشترك") - 2, 30, 220, 9);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.08]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("K05") + 2} text="٢) سلسلة… مو فيديو يتيم" color={K.blue} />
          <div style={{ position: "absolute", top: 820, left: 60, right: 60, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
            {parts.map((p, i) => {
              const k = pop(f, at("K05", "سلسلة") + i * 8, 30, 200, 12);
              return (
                <div key={p} style={{ width: 270, height: 200, border: `5px solid ${K.chalk}`, borderRadius: 24, display: "grid", placeItems: "center", ...chalk, fontSize: 60, scale: String(k), opacity: Math.min(1, k * 1.3) }}>
                  ▶ {p}
                </div>
              );
            })}
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 735 920 L 690 920 M 705 900 L 685 920 L 705 940" f={f} t0={at("K05", "سلسلة") + 10} w={8} len={200} />
            <Draw d="M 395 920 L 350 920 M 365 900 L 345 920 L 365 940" f={f} t0={at("K05", "سلسلة") + 18} w={8} len={200} />
          </svg>
          <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(bell * (1 + 0.04 * Math.sin(f / 4))) }}>
            <div dir="rtl" style={{ padding: "14px 50px 24px", borderRadius: 50, border: `5px solid ${K.red}`, ...chalk, fontSize: 64, color: K.red }}>
              🔔 اشتراك
            </div>
          </div>
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="عشان ما يفوته الثاني" f={f} t0={at("K05", "يفوته") - 2} size={58} color={K.yellow} />
          </div>
        </Cam>
      );
    },
  },
  // K06 — ask at the right time
  {
    at: start("K06"),
    C: ({ l, d }) => {
      const f = start("K06") + l;
      const move = ease(f, at("K06", "بعد") - 2, at("K06", "الفايدة") + 8);
      const x = interpolate(move, [0, 1], [880, 380]);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.05]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("K06") + 2} text="٣) اطلب الاشتراك بوقته" color={K.pink} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 980 1000 L 100 1000" f={f} t0={start("K06") + 8} w={10} len={900} />
            <rect x={460} y={960} width={460} height={80} rx={14} fill="rgba(155,227,143,0.25)" stroke={K.green} strokeWidth={5} opacity={ease(f, at("K06", "الفايدة") - 6, at("K06", "الفايدة") + 4)} />
          </svg>
          <div dir="rtl" style={{ position: "absolute", top: 1060, left: 460, width: 460, textAlign: "center", ...chalk, fontSize: 50, color: K.green, opacity: ease(f, at("K06", "الفايدة") - 6, at("K06", "الفايدة") + 4) }}>
            الفايدة
          </div>
          <div style={{ position: "absolute", top: 830, left: x - 110, width: 220, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div dir="rtl" style={{ padding: "8px 26px 16px", borderRadius: 40, border: `5px solid ${move > 0.9 ? K.green : K.red}`, ...chalk, fontSize: 44, color: move > 0.9 ? K.green : K.red }}>
              🔔 اشترك
            </div>
            <div style={{ width: 6, height: 90, background: K.chalk, marginTop: 6 }} />
          </div>
          <div style={{ position: "absolute", top: 1230, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 60, direction: "rtl" }}>
            <Write text="✗ قبلها" f={f} t0={at("K06", "قبلها") - 2} size={64} color={K.red} />
            <Write text="✓ بعدها" f={f} t0={at("K06", "بعد") + 6} size={64} color={K.green} />
          </div>
        </Cam>
      );
    },
  },
  // K07 — Shorts hours don't count toward 4000
  {
    at: start("K07"),
    C: ({ l, d }) => {
      const f = start("K07") + l;
      const j = jolt(f, at("K07", "تنحسب"));
      const fill = ease(f, at("K07", "ضمن") - 4, at("K07", "للربح") + 10);
      const sh = ease(f, at("K07", "الشورتس") - 6, at("K07", "تنحسب") + 4);
      return (
        <AbsoluteFill style={{ translate: `${j.sx}px ${j.sy}px` }}>
          <Cam l={l} d={d} a={[540, 1000, 1.1]} b={[540, 1000, 1.0]}>
            <Head f={f} t0={start("K07") + 2} text="⚠️ معلومة ما يعرفها كثير" color={K.red} />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <Draw d="M 300 760 L 330 1380 Q 540 1420 750 1380 L 780 760" f={f} t0={start("K07") + 10} w={10} len={1600} />
              <rect x={334} y={1380 - 600 * fill * 0.8} width={412} height={600 * fill * 0.8} fill={K.blue} opacity={0.35} />
            </svg>
            <div dir="rtl" style={{ position: "absolute", top: 1060, left: 300, width: 480, textAlign: "center", ...chalk, fontSize: 70 }}>
              {ar(4000)} ساعة
            </div>
            <div dir="rtl" style={{ position: "absolute", top: 1150, left: 300, width: 480, textAlign: "center", ...chalk, fontSize: 40, color: "rgba(243,240,230,0.75)" }}>
              ساعات الفيديوهات الطويلة ✓
            </div>
            <div style={{ position: "absolute", top: interpolate(sh, [0, 0.6, 1], [700, 940, 880]), left: interpolate(sh, [0, 0.6, 1], [880, 770, 790]), rotate: `${sh * 40}deg`, opacity: sh > 0 ? 1 : 0 }}>
              <div dir="rtl" style={{ padding: "10px 24px 18px", borderRadius: 24, border: `5px solid ${K.pink}`, ...chalk, fontSize: 40, color: K.pink }}>
                ساعات الشورتس
              </div>
            </div>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <Draw d="M 800 880 L 960 1020 M 960 880 L 800 1020" f={f} t0={at("K07", "تنحسب") - 2} color={K.red} w={14} len={500} />
            </svg>
            <div style={{ position: "absolute", top: 1470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Write text="ما تنحسب للربح!" f={f} t0={at("K07", "تنحسب")} size={74} color={K.red} />
            </div>
          </Cam>
          <RedVignette k={j.k * 0.5} />
        </AbsoluteFill>
      );
    },
  },
  // K08 — two routes
  {
    at: start("K08"),
    C: ({ l, d }) => {
      const f = start("K08") + l;
      return (
        <Cam l={l} d={d} a={[540, 980, 1.06]} b={[540, 1020, 1.0]}>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="١٠٠٠ مشترك +" f={f} t0={start("K08") + 2} size={90} color={K.yellow} />
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 540 690 L 540 760 M 540 760 L 300 860 M 540 760 L 780 860" f={f} t0={start("K08") + 8} w={9} len={700} />
          </svg>
          {[
            { x: 60, lines: ["فيديوهات طويلة", `${ar(4000)} ساعة`, "خلال ١٢ شهر"], cue: at("K08", "طويلة") - 6, c: K.blue },
            { x: 560, lines: ["شورتس", "١٠ ملايين مشاهدة", "خلال ٩٠ يوم"], cue: at("K08", "عشرة") - 2, c: K.pink },
          ].map((b, i) => {
            const p = pop(f, b.cue, 30, 200, 12);
            return (
              <div key={i} style={{ position: "absolute", top: 880, left: b.x, width: 460, padding: "30px 20px", border: `5px solid ${b.c}`, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, scale: String(p), opacity: Math.min(1, p * 1.3) }}>
                {b.lines.map((t, k) => (
                  <div key={k} dir="rtl" style={{ ...chalk, fontSize: k === 1 ? 62 : 46, color: k === 1 ? b.c : K.chalk }}>
                    {t}
                  </div>
                ))}
              </div>
            );
          })}
          <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="أو" f={f} t0={at("K08", "أو") - 2} size={80} color={K.yellow} />
          </div>
          <div style={{ position: "absolute", top: 1400, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Write text="* تأكد من قسم الربح في يوتيوب ستوديو" f={f} t0={at("K08", "تسعين")} size={40} color="rgba(243,240,230,0.65)" />
          </div>
        </Cam>
      );
    },
  },
  // K09 — final equation + Dabbirha end card
  {
    at: start("K09"),
    C: ({ l, d }) => {
      const f = start("K09") + l;
      const endAt = at("K09", "ولو") - 2;
      if (f < endAt) {
        return (
          <Cam l={l} d={d} a={[540, 960, 1.1]} b={[540, 960, 1.0]}>
            <div style={{ position: "absolute", top: 800, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <Write text="١٠٠٠ =" f={f} t0={start("K09") + 2} size={110} color={K.yellow} />
              <Write text="موضوع × سلسلة × توقيت" f={f} t0={at("K09", "المعادلة")} dur={20} size={76} />
            </div>
          </Cam>
        );
      }
      const e = f - endAt;
      const logo = pop(e, 2, 30, 160, 12);
      const btn = pop(f, at("K09", "تابع") - 2, 30, 240, 11);
      return (
        <Full>
          {Array.from({ length: 26 }).map((_, i) => {
            const a = random(`kc${i}`) * Math.PI * 2;
            const v = 6 + random(`kv${i}`) * 12;
            const dd = v * e * Math.exp(-e / 36);
            const c = [K.yellow, K.chalk, K.blue, K.pink][i % 4];
            return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 860 + Math.sin(a) * dd - 6 + e * 1.2, width: 12, height: 12, borderRadius: 3, background: c, rotate: `${e * 9 + i * 40}deg`, opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            <div style={{ width: 430, height: 430, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
              <Img src={staticFile("brand/logo-color.png")} style={{ width: 360 }} />
            </div>
            <div dir="rtl" style={{ ...chalk, fontSize: 68, opacity: logo }}>
              دبّرها… وقناتك تكبر 📈
            </div>
            <div dir="rtl" style={{ padding: "14px 70px 26px", borderRadius: 60, background: "#FE2C55", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 68, scale: String(btn * (1 + 0.04 * Math.sin(f / 5))), opacity: Math.min(1, btn * 1.4), boxShadow: "0 18px 50px rgba(254,44,85,0.45)" }}>
              + تابع دبّرها
            </div>
          </div>
        </Full>
      );
    },
  },
];

// ------------------------------------------------------------ cover
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Board f={0} />
    <div dir="rtl" style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "6px 34px 16px", borderRadius: 26, border: `5px solid ${K.red}`, ...chalk, fontSize: 64, color: K.red, marginBottom: 20 }}>▶ يوتيوب</div>
      <div style={{ ...chalk, fontSize: 120, lineHeight: 1.2 }}>أول ١٠٠٠ مشترك</div>
      <div style={{ ...chalk, fontSize: 170, color: K.yellow, lineHeight: 1.2, marginTop: 20 }}>= ؟ × ؟</div>
      <div style={{ ...chalk, fontSize: 64, color: K.red, marginTop: 50 }}>أغلب الناس يحسبونها غلط ✗</div>
      <div style={{ ...chalk, fontSize: 52, color: K.blue, marginTop: 40 }}>+ معلومة عن الشورتس ما يعرفها كثير ⚠️</div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d="M 140 1680 L 140 1150 M 140 1680 L 960 1680" stroke={K.chalk} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
      <path d="M 160 1640 L 300 1600 L 420 1620 L 560 1500 L 680 1520 L 820 1330 L 900 1230" stroke={K.yellow} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 3px rgba(255,255,255,0.4))" }} />
      <path d="M 900 1230 L 900 1110 L 1010 1140 L 900 1170" stroke={K.pink} strokeWidth={8} fill="rgba(244,143,177,0.35)" strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", top: 1185, left: 925, ...chalk, fontSize: 54, color: K.pink }}>١٠٠٠</div>
  </AbsoluteFill>
);

// ------------------------------------------------------------ main
export const YtSubs: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  return (
    <AbsoluteFill style={{ background: K.board }}>
      <Board f={f} />
      <ShotPlayer f={f} shots={shots} total={T} />
      <Captions timeline={ytSubsTimeline} top={250} />
      <Voices timeline={ytSubsTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={ytSubsTimeline} src="audio/ytsubs/music/calm.mp3" />
      {shots.slice(1).map((s, i) => (
        <Sfx key={i} name="whoosh" at={s.at - 2} gain={0.5} />
      ))}
      <Sfx name="tick" at={2} />
      <Sfx name="impact" at={at("K01", "غلط")} />
      <Sfx name="tick" at={at("K02", "عشر")} />
      <Sfx name="ding" at={at("K02", "عشرة")} />
      <Sfx name="swish" at={at("K03", "السؤال", 1)} />
      <Sfx name="type" at={at("K04", "اكتب")} gain={0.5} durationInFrames={40} />
      <Sfx name="pop" at={at("K04", "والاقتراحات")} />
      <Sfx name="pop" at={at("K05", "يشترك")} />
      <Sfx name="check" at={at("K06", "الفايدة")} />
      <Sfx name="glitch" at={at("K07", "تنحسب")} />
      <Sfx name="level" at={at("K08", "عشرة")} />
      <Sfx name="ding" at={at("K09", "المعادلة")} />
      <Sfx name="riser" at={at("K09", "ولو") - 12} />
      <Sfx name="pop" at={at("K09", "تابع")} />
    </AbsoluteFill>
  );
};
export const YtSubsThumb: React.FC = () => <Cover />;
