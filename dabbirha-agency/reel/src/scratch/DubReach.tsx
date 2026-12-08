import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/dubreach-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «كيف يوصّلك الذكاء الاصطناعي لناس ما تتكلم لغتك» — explainer, dark keynote template.
 * External example: Jamie Oliver's multi-language audio (YouTube blog). Steps: YouTube auto dubbing (Google Help).
 */
export const dubTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(dubTimeline, "audio/dubreach");
const T = dubTimeline.durationInFrames;

const D = {
  bg: "#0A0A0B",
  ink: "#F5F3EE",
  ink2: "#A8A39A",
  muted: "#6B675F",
  glass: "rgba(255,255,255,0.06)",
  glassB: "rgba(255,255,255,0.12)",
  ok: "#34D399",
  no: "#F87171",
  coral: "#FF6B4A",
  purple: "#A78BFA",
  teal: "#2DD4BF",
  amber: "#FBBF24",
  sky: "#60A5FA",
};
const ACC: Record<string, string> = { H1: D.amber, H2: D.coral, H3: D.teal, S1: D.purple, S2: D.purple, S3: D.sky, S4: D.teal, S5: D.coral, S6: D.ok, S7: D.amber, S8: D.sky, S9: D.purple, S10: D.coral };
const CHAP: Record<string, [string, string]> = { H1: ["", "مثال حقيقي"], H2: ["", "مثال حقيقي"], H3: ["", "مثال حقيقي"], S1: ["", "وين يساعدك"], S2: ["", "وين يساعدك"], S3: ["", "الأرقام"], S4: ["", "الأداة"], S5: ["01", "التفعيل"], S6: ["02", "المراجعة"], S7: ["02", "المراجعة"], S8: ["03", "أول فيديو"], S9: ["04", "القياس"], S10: ["", "الختام"] };
const smooth = (x: number) => x * x * (3 - 2 * x);
const ICON: Record<string, string[]> = {
  bookmark: ["M6 3h12v18l-6-4.5L6 21z"],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  share: ["M14 5l7 7-7 7", "M21 12H10a7 7 0 0 0-7 7"],
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  comment: ["M4 5h16v11H9l-5 4z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  play: ["M9 7.5l8 4.5-8 4.5z"],
  exit: ["M10 4H5v16h5", "M14 8l4 4-4 4", "M18 12H9"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number; fill?: string }> = ({ n, size = 32, color = D.ink, w = 2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ shared look
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.6) % 72}px`, maskImage: "radial-gradient(circle at 50% 42%, black 0%, transparent 75%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 280 - 650, top: 560 + Math.cos(f / 90) * 160 - 650, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${acc}38 0%, ${acc}00 62%)` }} />
    {Array.from({ length: 26 }).map((_, k) => {
      const x = random(`px${k}`) * 1080;
      const y = 1920 - ((f * (0.6 + random(`ps${k}`)) + random(`py${k}`) * 1920) % 2000);
      return <div key={k} style={{ position: "absolute", left: x, top: y, width: 3, height: 3, borderRadius: 2, background: k % 5 ? "rgba(255,255,255,0.35)" : acc }} />;
    })}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)" }} />
  </AbsoluteFill>
);
const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; acc?: string; on?: boolean }> = ({ children, style, acc = D.coral, on }) => (
  <div style={{ borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))", border: `1.5px solid ${on ? acc : D.glassB}`, boxShadow: on ? `0 0 60px ${acc}55, inset 0 1px 0 rgba(255,255,255,0.12)` : "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)", ...style }}>{children}</div>
);
const Kinetic: React.FC<{ text: string; f: number; t: number; size?: number; color?: string; top: number }> = ({ text, f, t, size = 120, color = D.ink, top }) => (
  <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.15, color }}>
    {text.split(" ").map((w, i) => {
      const p = spring({ frame: f - t - i * 4, fps: 30, config: { damping: 14, stiffness: 160, mass: 0.7 } });
      return (
        <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 60}px`, filter: p < 0.95 ? `blur(${(1 - p) * 14}px)` : undefined }}>
          {w}
        </span>
      );
    })}
  </div>
);
const Cam: React.FC<{ l: number; d: number; children: React.ReactNode; from?: number; to?: number }> = ({ l, d, children, from = 1.06, to = 1 }) => {
  const t = smooth(Math.min(1, l / Math.max(1, d)));
  return <AbsoluteFill style={{ scale: String(from + (to - from) * t), transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>;
};
// ------------------------------------------------------------ header + captions
const Header: React.FC<{ f: number; id: string; acc: string }> = ({ f, id, acc }) => {
  const [n, t] = CHAP[id];
  const p = pop(f, start(id) + 2, 30, 200, 14);
  return (
    <>
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 3, background: "rgba(255,255,255,0.1)", direction: "ltr", borderRadius: 2 }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, boxShadow: `0 0 14px ${acc}` }} />
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 100, right: 60, left: 60, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4) }}>
        {n && <div style={{ fontFamily: MONO, fontSize: 30, color: acc, direction: "ltr" }}>{n} / 04</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink, translate: `${(1 - p) * -30}px 0px` }}>{t}</div>
        <div style={{ marginRight: "auto", fontFamily: MONO, fontSize: 22, color: D.muted, direction: "ltr" }}>DABBIRHA · LAB</div>
      </div>
    </>
  );
};
const ALL: Word[] = dubTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
const CHUNKS: Word[][] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ALL) {
    cur.push(w);
    if (cur.length >= 4 || /[،,.؟?!…:]»?$/.test(w.raw ?? w.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{ f: number; acc: string }> = ({ f, acc }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 30) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1560, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 64, lineHeight: 1.4 }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? acc : D.ink, textShadow: active ? `0 0 30px ${acc}99` : "0 4px 20px rgba(0,0,0,0.7)", unicodeBidi: "isolate" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
            {active && <span style={{ position: "absolute", left: "5%", right: "5%", bottom: -4, height: 6, borderRadius: 3, background: acc }} />}
          </span>
        );
      })}
    </div>
  );
};

Object.assign(ICON, {
  globe: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M3 12h18", "M12 3c3 3.5 3 14.5 0 18", "M12 3c-3 3.5-3 14.5 0 18"],
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14"],
  mic: ["M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z", "M6 11a6 6 0 0 0 12 0", "M12 17v3.5"],
  ear: ["M6 9a6 6 0 1 1 12 0c0 4-3 5-3 8a3 3 0 0 1-6 0", "M9.5 9a2.5 2.5 0 1 1 5 0"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  pen: ["M4 20l4-1 11-11-3-3L5 16z"],
  calendar: ["M4 6h16v14H4z", "M4 10h16", "M8 3v4", "M16 3v4"],
  gear: ["M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3", "M5 5l2 2", "M17 17l2 2", "M5 19l2-2", "M17 7l2-2"],
  sparkle: ["M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"],
});

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number; acc: string };
const Chip: React.FC<{ text: string; color: string; p: number; size?: number }> = ({ text, color, p, size = 52 }) => (
  <div style={{ padding: "12px 34px 18px", borderRadius: 22, border: `2.5px solid ${color}`, background: `${color}22`, fontFamily: MONO, fontWeight: 700, fontSize: size, color: D.ink, scale: String(p), opacity: Math.min(1, p * 1.5), boxShadow: `0 0 40px ${color}44` }}>{text}</div>
);
const Card: React.FC<{ ic: string; label: string; color: string; p: number; on?: boolean; dim?: boolean; badge?: React.ReactNode }> = ({ ic, label, color, p, on, dim, badge }) => (
  <div style={{ scale: String(p), opacity: Math.min(1, p * 1.5) * (dim ? 0.45 : 1), position: "relative" }}>
    <Glass acc={color} on={on} style={{ width: 280, padding: "36px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Ic n={ic} size={92} color={on ? color : D.ink} w={1.6} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: D.ink }}>{label}</div>
    </Glass>
    {badge}
  </div>
);
const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => {
    const langs = ["ES", "PT", "HI"];
    const t = at("H1", "بثلاث") - 4;
    return (
      <Cam l={l} d={d} from={1.1} to={1}>
        <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, start("H1") + 2, 30, 200, 13)) }}>
          <Glass acc={acc} on style={{ width: 300, height: 300, borderRadius: 150, display: "grid", placeItems: "center" }}>
            <Ic n="mic" size={150} color={acc} w={1.5} />
          </Glass>
        </div>
        <Kinetic text="جيمي أوليفر" f={f} t={at("H1", "جيمي") - 4} size={120} top={620} />
        <Kinetic text="طبّاخ بريطاني · يوتيوب" f={f} t={at("H1", "اوليفر") + 2} size={50} top={790} color={D.ink2} />
        <div style={{ position: "absolute", top: 930, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, direction: "ltr" }}>
          {langs.map((s, k) => (
            <Chip key={s} text={s} color={acc} p={pop(f, t + k * 5, 30, 260, 12)} size={64} />
          ))}
        </div>
      </Cam>
    );
  },
  H2: ({ f, l, d, acc }) => {
    const t = at("H2", "ثلاث") - 4;
    const p = interpolate(f, [t, t + 10], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
    const shake = f > t + 8 && f < t + 20 ? Math.sin(f * 2.9) * 10 * (1 - (f - t - 8) / 12) : 0;
    return (
      <Cam l={l} d={d} from={1} to={1.05}>
        <Kinetic text="مشاهدات النسخ المدبلجة" f={f} t={start("H2") + 2} size={64} top={330} color={D.ink2} />
        {Array.from({ length: 30 }).map((_, k) => {
          const a = random(`h2a${k}`) * Math.PI * 2;
          const r = (1 - p) * (300 + random(`h2r${k}`) * 400);
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 4, top: 720 + Math.sin(a) * r - 4, width: 8, height: 8, borderRadius: 4, background: acc, opacity: p < 1 ? 0.9 : 0 }} />;
        })}
        <div style={{ position: "absolute", top: 500, left: 0, right: 0, textAlign: "center", translate: `${shake}px 0px`, fontFamily: SANS, fontWeight: 700, fontSize: 380, color: acc, opacity: p, scale: String(1.6 - 0.6 * p), textShadow: `0 0 120px ${acc}AA`, direction: "ltr" }}>3×</div>
        <Kinetic text="~٦ مليون تشغيل" f={f} t={at("H2", "اضعاف") + 4} size={60} top={1010} color={D.ink} />
      </Cam>
    );
  },
  H3: ({ f, l, d, acc }) => {
    const stamp = pop(f, at("H3", "ببلاش") - 2, 30, 260, 9);
    const yt = pop(f, at("H3", "يوتيوب") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20, alignItems: "center", scale: String(pop(f, at("H3", "بالذكاء") - 4, 30, 220, 12)) }}>
          <Ic n="sparkle" size={110} color={acc} fill={`${acc}55`} />
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 90, color: D.ink }}>ذكاء اصطناعي</span>
        </div>
        {stamp > 0.01 && (
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "6px 50px 20px", border: `10px solid ${acc}`, borderRadius: 26, color: acc, fontFamily: SANS, fontWeight: 700, fontSize: 150, rotate: "-8deg", scale: String(2.2 - 1.2 * stamp), opacity: Math.min(1, stamp * 1.4) }}>ببلاش</div>
          </div>
        )}
        <div style={{ position: "absolute", top: 930, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(yt) }}>
          <Glass acc={acc} on style={{ padding: "20px 44px", fontFamily: MONO, fontSize: 56, color: D.ink, direction: "ltr" }}>YouTube Studio</Glass>
        </div>
      </Cam>
    );
  },
  S1: ({ f, l, d, acc }) => {
    const items: [string, string, string][] = [["الفكره", "bulb", "الفكرة"], ["والانتاج", "film", "الإنتاج"], ["والانتشار", "globe", "الانتشار"]];
    return (
      <Cam l={l} d={d}>
        <Kinetic text="٣ أماكن" f={f} t={at("S1", "ثلاث") - 4} size={100} top={290} color={acc} />
        <div dir="rtl" style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
          {items.map(([cue, ic, lb]) => {
            const t = at("S1", cue) - 4;
            return <Card key={lb} ic={ic} label={lb} color={acc} p={pop(f, t, 30, 220, 12)} on={f >= t && f < t + 26} />;
          })}
        </div>
      </Cam>
    );
  },
  S2: ({ f, l, d, acc }) => {
    const t3 = at("S2", "الثالثه") - 4;
    const tNew = at("S2", "جدد") - 6;
    const items: [string, string][] = [["bulb", "الفكرة"], ["film", "الإنتاج"], ["globe", "الانتشار"]];
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
          {items.map(([ic, lb], k) => {
            const third = k === 2;
            const used = !third && f >= at("S2", "ثنتين") - 4;
            return (
              <Card
                key={lb}
                ic={ic}
                label={lb}
                color={third ? D.coral : D.ok}
                p={1}
                on={third ? f >= t3 : used}
                dim={third ? f < t3 : f >= t3}
                badge={
                  (used || (third && f >= t3)) && (
                    <div style={{ position: "absolute", top: -26, right: -10, width: 70, height: 70, borderRadius: 35, background: third ? D.coral : D.ok, display: "grid", placeItems: "center", scale: String(pop(f, third ? t3 : at("S2", "ثنتين") - 4, 30, 260, 10)), fontFamily: SANS, fontWeight: 700, fontSize: 44, color: "#0A0A0B" }}>
                      {third ? "؟" : <Ic n="check" size={42} color="#0A0A0B" w={3} />}
                    </div>
                  )
                }
              />
            );
          })}
        </div>
        {f >= tNew && (
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, direction: "ltr" }}>
            {Array.from({ length: 7 }).map((_, k) => (
              <div key={k} style={{ scale: String(pop(f, tNew + k * 3, 30, 280, 12)) }}>
                <Ic n="user" size={86} color={D.coral} />
              </div>
            ))}
          </div>
        )}
        {f >= tNew && <Kinetic text="ناس جدد" f={f} t={tNew + 6} size={80} top={1000} color={D.coral} />}
      </Cam>
    );
  },
  S3: ({ f, l, d, acc }) => {
    const t = at("S3", "ربع") - 6;
    const p = ease(f, t, t + 30);
    const R = 230;
    const C = 2 * Math.PI * R;
    return (
      <Cam l={l} d={d}>
        <Kinetic text="يوتيوب يقول" f={f} t={start("S3") + 2} size={64} top={260} color={D.ink2} />
        <svg width={600} height={600} style={{ position: "absolute", left: 240, top: 380 }}>
          <circle cx={300} cy={300} r={R} fill="none" stroke={D.glassB} strokeWidth={46} />
          <circle cx={300} cy={300} r={R} fill="none" stroke={acc} strokeWidth={46} strokeLinecap="round" strokeDasharray={`${C * 0.25 * p} ${C}`} transform="rotate(-90 300 300)" style={{ filter: `drop-shadow(0 0 20px ${acc})` }} />
        </svg>
        {f >= t && <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 44, color: D.ink2 }}>أكثر من</div>}
        {f >= t && <div style={{ position: "absolute", top: 610, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 150, color: D.ink, direction: "ltr" }}>{Math.round(25 * p)}%</div>}
        <Kinetic text="من وقت المشاهدة جا من اللغات المضافة" f={f} t={at("S3", "المشاهده") - 4} size={52} top={1040} color={D.ink2} />
      </Cam>
    );
  },
  S4: ({ f, l, d, acc }) => {
    const t = at("S4", "وعشرين") - 8;
    const v = Math.round(interpolate(f, [t, t + 20], [0, 27], clamp));
    const ar = pop(f, at("S4", "والعربي") - 4, 30, 240, 11);
    const wave = f >= at("S4", "نبره") - 6;
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 260, color: acc, direction: "ltr", textShadow: `0 0 100px ${acc}99`, opacity: f >= t ? 1 : 0 }}>{v}</div>
        <Kinetic text="لغة" f={f} t={t + 6} size={80} top={540} color={D.ink2} />
        {ar > 0.01 && (
          <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, direction: "ltr", scale: String(ar) }}>
            <Chip text="AR" color={acc} p={1} size={70} />
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 80, color: D.ink }}>→</span>
            <Chip text="EN" color={D.sky} p={pop(f, at("S4", "للانجليزي") - 4, 30, 240, 11)} size={70} />
          </div>
        )}
        {wave && (
          <div style={{ position: "absolute", top: 940, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 10, height: 200 }}>
            {Array.from({ length: 28 }).map((_, k) => {
              const h = 30 + Math.abs(Math.sin(k * 0.7 + f / 4)) * 150 * (0.4 + random(`w${k}`) * 0.6);
              return <div key={k} style={{ width: 16, height: h * ease(f, at("S4", "نبره") - 6, at("S4", "نبره") + 10), borderRadius: 8, background: k % 2 ? acc : D.sky }} />;
            })}
          </div>
        )}
      </Cam>
    );
  },
  S5: ({ f, l, d, acc }) => {
    const rows: [string, string, string][] = [["ستوديو", "play", "YouTube Studio"], ["الاعدادات", "gear", "الإعدادات"], ["المحتوي", "film", "المحتوى"], ["الدبلجه", "globe", "الدبلجة التلقائية"]];
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 280, left: 120, right: 120, display: "flex", flexDirection: "column", gap: 20 }}>
          {rows.map(([cue, ic, lb], k) => {
            const t = at("S5", cue) - 4;
            const p = pop(f, t, 30, 220, 13);
            const on = f >= t;
            const last = k === rows.length - 1;
            return (
              <div key={lb} style={{ opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * 200}px 0px` }}>
                <Glass acc={acc} on={on && (last || f < at("S5", rows[k + 1][0]) - 4)} style={{ padding: "24px 30px", display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
                  <div style={{ width: 64, height: 64, borderRadius: 32, background: on ? acc : D.glass, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 32, fontWeight: 700, color: "#0A0A0B" }}>{k + 1}</div>
                  <div style={{ flex: 1, fontFamily: lb.startsWith("Y") ? MONO : SANS, fontWeight: 700, fontSize: 48, color: D.ink, direction: lb.startsWith("Y") ? "ltr" : "rtl", textAlign: "right" }}>{lb}</div>
                  <Ic n={ic} size={50} color={on ? acc : D.ink2} />
                </Glass>
              </div>
            );
          })}
        </div>
      </Cam>
    );
  },
  S6: ({ f, l, d, acc }) => {
    const t = at("S6", "يدويا") - 4;
    const on = ease(f, t, t + 8);
    const ear = pop(f, at("S6", "تسمعها") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 360, left: 120, right: 120 }}>
          <Glass acc={acc} on={on > 0.5} style={{ padding: "40px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", direction: "rtl" }}>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink }}>النشر يدوياً</span>
            <div style={{ width: 170, height: 90, borderRadius: 45, background: on > 0.5 ? acc : "#333", position: "relative", direction: "ltr" }}>
              <div style={{ position: "absolute", top: 8, left: 8 + on * 80, width: 74, height: 74, borderRadius: 37, background: "#fff" }} />
            </div>
          </Glass>
        </div>
        {ear > 0.01 && (
          <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, alignItems: "center", scale: String(ear) }}>
            <Ic n="ear" size={130} color={acc} />
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, color: D.ink }}>اسمع قبل النشر</span>
          </div>
        )}
      </Cam>
    );
  },
  S7: ({ f, l, d, acc }) => {
    const a = pop(f, at("S7", "تنعدل") - 4, 30, 220, 12);
    const b = pop(f, at("S7", "ترفضها") - 4, 30, 220, 12);
    const c = pop(f, at("S7", "يسمعها") - 8, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 330, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 26 }}>
          {[
            [a, "x", D.no, "تعديل الدبلجة"],
            [b, "x", D.amber, "فيها غلط؟ ارفضها"],
            [c, "ear", D.ok, "خلّ أحد يعرف اللغة يسمعها"],
          ].map(([p, ic, col, t]) => (
            <div key={t as string} style={{ scale: String(p), opacity: Math.min(1, (p as number) * 1.5) }}>
              <Glass acc={col as string} on style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
                <Ic n={ic as string} size={60} color={col as string} w={3} />
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink, textDecoration: t === "تعديل الدبلجة" ? "line-through" : undefined }}>{t as string}</span>
              </Glass>
            </div>
          ))}
        </div>
      </Cam>
    );
  },
  S8: ({ f, l, d, acc }) => {
    const a = pop(f, at("S8", "عام") - 4, 30, 220, 12);
    const b = pop(f, at("S8", "نكته") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="أول فيديو تدبلجه" f={f} t={start("S8") + 2} size={70} top={290} color={D.ink2} />
        <div dir="rtl" style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Card ic="bulb" label="شرح عام" color={D.ok} p={a} on badge={<div style={{ position: "absolute", top: -26, right: -10, width: 70, height: 70, borderRadius: 35, background: D.ok, display: "grid", placeItems: "center" }}><Ic n="check" size={42} color="#0A0A0B" w={3} /></div>} />
          <Card ic="comment" label="نكتة محلية" color={D.no} p={b} dim badge={<div style={{ position: "absolute", top: -26, right: -10, width: 70, height: 70, borderRadius: 35, background: D.no, display: "grid", placeItems: "center" }}><Ic n="x" size={42} color="#0A0A0B" w={3} /></div>} />
        </div>
      </Cam>
    );
  },
  S9: ({ f, l, d, acc }) => {
    const cal = pop(f, at("S9", "اسبوعين") - 4, 30, 220, 12);
    const t = at("S9", "قارن") - 4;
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, scale: String(cal) }}>
          <Ic n="calendar" size={130} color={acc} />
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 100, color: D.ink }}>١٤ يوم</span>
        </div>
        <div style={{ position: "absolute", top: 560, left: 260, right: 260, height: 420, display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 70, direction: "rtl" }}>
          {[
            ["المدبلج", acc, 1],
            ["الباقي", D.glassB, 0.6],
          ].map(([lb, c, h], k) => (
            <div key={lb as string} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ width: 150, height: 330 * (h as number) * ease(f, t + k * 6, t + 24 + k * 6), borderRadius: 18, background: c as string }} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink2 }}>{lb as string}</span>
            </div>
          ))}
        </div>
        {f >= t + 30 && <div style={{ position: "absolute", top: 1010, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontSize: 34, color: D.muted }}>توضيحي</div>}
      </Cam>
    );
  },
  S10: ({ f, l, d, acc }) => {
    const endAt = at("S10", "وتابع") - 4;
    if (f < endAt) {
      const save = pop(f, start("S10") + 2, 30, 220, 12);
      const desc = pop(f, at("S10", "الوصف") - 4, 30, 220, 12);
      return (
        <Cam l={l} d={d}>
          <div style={{ position: "absolute", top: 320, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(save) }}>
            <Glass acc={acc} on style={{ width: 300, height: 300, borderRadius: 80, display: "grid", placeItems: "center" }}>
              <Ic n="bookmark" size={170} color={acc} fill={`${acc}44`} w={1.6} />
            </Glass>
          </div>
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(desc) }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: D.ink }}>⬇ الخطوات في الوصف</div>
          </div>
        </Cam>
      );
    }
    const logo = pop(f - endAt, 2, 30, 150, 12);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: `0 0 120px ${acc}88` }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.03 * Math.sin(f / 5))) }}>+ تابع دبّرها</div>
        </div>
      </AbsoluteFill>
    );
  },
};

// ------------------------------------------------------------ thumbnails (text in the centre safe zone)
const ThumbA: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={40} acc={D.coral} />
    <AbsoluteFill style={{ translate: "0px 110px" }}>
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 520, lineHeight: 1, color: D.coral, direction: "ltr", textShadow: `0 0 140px ${D.coral}AA` }}>3×</div>
    <div style={{ position: "absolute", top: 800, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink2 }}>مثال: قناة جيمي أوليفر</div>
    <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 24, direction: "ltr" }}>
      <Chip text="AR" color={D.teal} p={1} size={80} />
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 90, color: D.ink }}>→</span>
      <Chip text="EN" color={D.sky} p={1} size={80} />
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 1080, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 96, lineHeight: 1.2 }}>دبلج فيديوهاتك</div>
      <div style={{ display: "inline-block", marginTop: 26, padding: "8px 44px 20px", borderRadius: 24, background: D.coral, color: "#0A0A0B", fontSize: 76 }}>ببلاش من يوتيوب</div>
    </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
const ThumbB: React.FC = () => {
  const words: [string, string, number, number][] = [["مرحبا", D.teal, 380, 0], ["Hello", D.sky, 560, -4], ["Hola", D.amber, 740, 3], ["Olá", D.purple, 920, -2]];
  return (
    <AbsoluteFill>
      <Backdrop f={80} acc={D.teal} />
      <AbsoluteFill style={{ translate: "0px 110px" }}>
      {words.map(([w, c, y, r], k) => (
        <div key={w} style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "10px 50px 22px", borderRadius: "40px 40px 40px 8px", background: k === 0 ? c : `${c}22`, border: `3px solid ${c}`, fontFamily: k === 0 ? SANS : MONO, fontWeight: 700, fontSize: 110, color: k === 0 ? "#0A0A0B" : D.ink, rotate: `${r}deg` }}>{w}</div>
        </div>
      ))}
      <div dir="rtl" style={{ position: "absolute", top: 1160, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink, fontSize: 100, lineHeight: 1.2 }}>
        قناتك تتكلم <span style={{ color: D.teal }}>٢٧ لغة</span>
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const ThumbC: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={120} acc={D.sky} />
    <AbsoluteFill style={{ translate: "0px 110px" }}>
    <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Ic n="globe" size={560} color={D.sky} w={0.9} />
    </div>
    <div style={{ position: "absolute", top: 440, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 200, color: D.ink, direction: "ltr", textShadow: "0 10px 60px rgba(0,0,0,0.9)" }}>25%</div>
    <div dir="rtl" style={{ position: "absolute", top: 900, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 44, color: D.ink2, marginBottom: 16 }}>أكثر من ربع وقت المشاهدة من</div>
      <div style={{ fontSize: 92, lineHeight: 1.25 }}>ناس ما تعرف العربي</div>
      <div style={{ fontSize: 92, lineHeight: 1.25, color: D.sky }}>تتفرج عليك</div>
      <div style={{ display: "inline-block", marginTop: 30, padding: "8px 40px 18px", borderRadius: 22, background: D.ink, color: "#0A0A0B", fontSize: 60 }}>بالذكاء الاصطناعي · ببلاش</div>
    </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const DubReach: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <ThumbA />;
  const scenes = dubTimeline.scenes;
  const idx = scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[scenes[idx - 1].id] : acc;
  const mix = interpolate(l, [0, 20], [0, 1], clamp);
  const cut = idx > 0 ? interpolate(l, [0, 8], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.18, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
      <Backdrop f={f} acc={mix < 1 ? prevAcc : acc} />
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <Backdrop f={f} acc={acc} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String(1.04 + cut * 0.08), translate: "0px 90px", filter: cut > 0.03 ? `blur(${cut * 10}px)` : undefined }}>
        <C f={f} l={l} d={d} acc={acc} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Header f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.85) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={dubTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={dubTimeline} src="audio/dubreach/music/calm.mp3" />
      {scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="sparkle" at={start("H1") + 2} />
      {[0, 5, 10].map((k) => (
        <Sfx key={k} name="pop" at={at("H1", "بثلاث") - 4 + k} gain={0.6} />
      ))}
      <Sfx name="impact" at={at("H2", "ثلاث") + 4} />
      <Sfx name="thud" at={at("H3", "ببلاش") - 2} />
      {["الفكره", "والانتاج", "والانتشار"].map((w) => (
        <Sfx key={w} name="tick" at={at("S1", w) - 4} gain={0.7} />
      ))}
      <Sfx name="ding" at={at("S2", "الثالثه") - 4} />
      <Sfx name="level" at={at("S3", "ربع") - 6} />
      <Sfx name="riser" at={at("S4", "وعشرين") - 20} gain={0.5} />
      <Sfx name="swish" at={at("S4", "للانجليزي") - 4} />
      {["ستوديو", "الاعدادات", "المحتوي", "الدبلجه"].map((w) => (
        <Sfx key={w} name="check" at={at("S5", w) - 4} gain={0.7} />
      ))}
      <Sfx name="enter" at={at("S6", "يدويا") - 4} />
      <Sfx name="thud" at={at("S7", "تنعدل") - 4} />
      <Sfx name="ding" at={at("S8", "عام") - 4} />
      <Sfx name="glitch" at={at("S8", "نكته") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S9", "اسبوعين") - 4} />
      <Sfx name="riser" at={at("S10", "وتابع") - 16} />
      <Sfx name="pop" at={at("S10", "وتابع")} />
    </AbsoluteFill>
  );
};
export const DubThumbA = ThumbA;
export const DubThumbB = ThumbB;
export const DubThumbC = ThumbC;
