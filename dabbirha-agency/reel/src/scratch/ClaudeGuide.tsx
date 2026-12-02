import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/claudeguide-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «شرح عملي: قناة يوتيوب وتيك توك من جوالك» — hands-on tutorial on a phone.
 * Light desk look, a phone that shows each step, and cropped price cards from the official sites.
 * Voice: Nasser.
 */
export const claudeGuideTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(claudeGuideTimeline, "audio/claudeguide");
const T = claudeGuideTimeline.durationInFrames;

// ------------------------------------------------------------ palette (light desk)
const L = {
  bg: "#F4F0E8",
  ink: "#1F1B16",
  ink2: "#5E574D",
  muted: "#9A9183",
  line: "#DDD5C6",
  acc: "#E5602F",
  accSoft: "rgba(229,96,47,0.14)",
  ok: "#1E9E6A",
  no: "#D93A3A",
  app: "#FAF9F5",
  appInk: "#1F1E1D",
  appLine: "#E8E5DC",
  appAcc: "#D97757",
  mc: "#2B1B3D",
};
const web = (n: string) => staticFile(`claudeguide/web/${n}.jpg`);

// ------------------------------------------------------------ small helpers
const typed = (s: string, f: number, t0: number, cps = 1.2) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - t0) * cps))));
const smooth = (x: number) => x * x * (3 - 2 * x);
type K = [number, number, number, number]; // frame, cx, cy, zoom
const camAt = (f: number, keys: K[]): [number, number, number] => {
  if (!keys.length) return [540, 820, 1];
  if (f <= keys[0][0]) return [keys[0][1], keys[0][2], keys[0][3]];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b[0]) {
      const t = smooth(Math.min(1, Math.max(0, (f - a[0]) / Math.max(1, b[0] - a[0]))));
      return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t];
    }
  }
  const z = keys[keys.length - 1];
  return [z[1], z[2], z[3]];
};

const ICON: Record<string, string[]> = {
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"],
  pen: ["M4 20l4-1 11-11-3-3L5 16z"],
  mic: ["M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z", "M6 11a6 6 0 0 0 12 0", "M12 17v3.5"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14"],
  send: ["M4 12l16-8-6 16-3-7z"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  warn: ["M12 3l10 18H2z", "M12 10v5", "M12 18h.01"],
  search: ["M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z", "M16 16l5 5"],
  plug: ["M9 3v5", "M15 3v5", "M6 8h12v3a6 6 0 0 1-12 0z", "M12 17v4"],
  key: ["M8 15a4 4 0 1 1 0-8a4 4 0 0 1 0 8z", "M11.5 11H21", "M18 11v3", "M15 11v2"],
  bell: ["M6 16V11a6 6 0 0 1 12 0v5l2 2H4z", "M10 20a2 2 0 0 0 4 0"],
  comment: ["M4 5h16v11H9l-5 4z"],
  arrowUp: ["M12 19V5", "M6 11l6-6 6 6"],
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  folder: ["M3 6h7l2 2h9v11H3z"],
  play: ["M9 7.5l8 4.5-8 4.5z"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 32, color = L.ink, w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ background
const Desk: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: L.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${L.line} 2px, transparent 2.5px)`, backgroundSize: "44px 44px", backgroundPosition: `${(f * 0.3) % 44}px ${(f * 0.2) % 44}px`, opacity: 0.8 }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 90) * 300 - 500, top: 300 + Math.cos(f / 110) * 140 - 500, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(229,96,47,0.16) 0%, rgba(229,96,47,0) 65%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.cos(f / 100) * 320 - 550, top: 1300 + Math.sin(f / 80) * 160 - 550, width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(30,158,106,0.10) 0%, rgba(30,158,106,0) 65%)" }} />
  </AbsoluteFill>
);

// ------------------------------------------------------------ phone + screen bits (screen is 552 x 1152)
const SW = 552;
const SH = 1152;
const Phone: React.FC<{ x: number; s?: number; p?: number; children: React.ReactNode; tilt?: number }> = ({ x, s = 1, p = 1, children, tilt = 0 }) => (
  <div style={{ position: "absolute", left: x - 290, top: 250 + (1 - p) * 900, width: 580, height: 1180, borderRadius: 74, background: "#141414", padding: 14, boxShadow: "0 50px 120px rgba(60,40,20,0.35), 0 0 0 3px #2a2a2a inset", scale: String(s), transformOrigin: "50% 0%", rotate: `${tilt}deg` }}>
    <div style={{ position: "relative", width: SW, height: SH, borderRadius: 60, overflow: "hidden", background: L.app }}>
      {children}
      <div style={{ position: "absolute", left: SW / 2 - 70, top: 14, width: 140, height: 38, borderRadius: 20, background: "#000" }} />
    </div>
  </div>
);
const StatusBar: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 64, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 40px 0", fontFamily: SANS, fontWeight: 700, fontSize: 22, color: dark ? "#fff" : L.appInk, direction: "ltr" }}>
    <span>9:41</span>
    <span style={{ letterSpacing: 3 }}>●●● ▮</span>
  </div>
);
const AppTop: React.FC<{ title: string; sub?: string; dark?: boolean; bg?: string }> = ({ title, sub, dark, bg }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, background: bg ?? L.app, borderBottom: `1px solid ${dark ? "transparent" : L.appLine}` }}>
    <StatusBar dark={dark} />
    <div style={{ position: "absolute", left: 28, right: 28, top: 76, display: "flex", alignItems: "center", gap: 14, direction: "ltr" }}>
      <Ic n="menu" size={30} color={dark ? "#fff" : L.appInk} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: dark ? "#fff" : L.appInk }}>{title}</div>
        {sub && <div style={{ fontFamily: MONO, fontSize: 18, color: dark ? "rgba(255,255,255,0.7)" : L.muted }}>{sub}</div>}
      </div>
    </div>
  </div>
);
/** Finger tap: a dot that lands and ripples. Screen coordinates. */
const Tap: React.FC<{ f: number; t: number; x: number; y: number }> = ({ f, t, x, y }) => {
  const l = f - t;
  if (l < -10 || l > 22) return null;
  const land = interpolate(l, [-10, 0], [0, 1], clamp);
  const r = interpolate(l, [0, 20], [0, 70], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: "rgba(229,96,47,0.35)", border: "3px solid rgba(229,96,47,0.9)", scale: String(0.6 + 0.4 * land), opacity: land * (l > 12 ? interpolate(l, [12, 22], [1, 0], clamp) : 1) }} />
      {l >= 0 && <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: r, border: `3px solid ${L.acc}`, opacity: interpolate(l, [0, 20], [0.8, 0], clamp) }} />}
    </>
  );
};
const Btn: React.FC<{ text: string; dark?: boolean; color?: string; style?: React.CSSProperties; on?: boolean }> = ({ text, dark, color, style, on }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 64, borderRadius: 16, background: on ? L.ok : color ?? (dark ? L.appInk : "#fff"), color: dark || on || color ? "#fff" : L.appInk, border: dark || on || color ? "none" : `2px solid ${L.appLine}`, fontFamily: SANS, fontWeight: 700, fontSize: 24, direction: "ltr", ...style }}>
    {on ? "✓ " : ""}
    {text}
  </div>
);
const Input: React.FC<{ text: string; f: number; caret?: boolean; h?: number }> = ({ text, f, caret, h = 110 }) => (
  <div style={{ position: "absolute", left: 18, right: 18, bottom: 28, minHeight: h, borderRadius: 26, background: "#fff", border: `2px solid ${L.appLine}`, boxShadow: "0 6px 20px rgba(0,0,0,0.06)", padding: "18px 22px 64px" }}>
    <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, lineHeight: 1.5, color: text ? L.appInk : L.muted, unicodeBidi: "plaintext", textAlign: "right" }}>
      {text || "اكتب لـ Claude…"}
      {caret && <span style={{ display: "inline-block", width: 3, height: 26, marginRight: 2, background: L.appAcc, opacity: Math.floor(f / 8) % 2 ? 1 : 0, verticalAlign: "middle" }} />}
    </div>
    <div style={{ position: "absolute", left: 16, bottom: 12, width: 48, height: 48, borderRadius: 24, background: text ? L.appAcc : L.appLine, display: "grid", placeItems: "center" }}>
      <Ic n="arrowUp" size={26} color="#fff" />
    </div>
  </div>
);
const Bubble: React.FC<{ text: string; p: number; mono?: boolean }> = ({ text, p, mono }) => (
  <div style={{ display: "flex", justifyContent: "flex-end", opacity: Math.min(1, p * 1.5), translate: `0px ${(1 - p) * 30}px` }}>
    <div dir="rtl" style={{ maxWidth: 440, padding: "14px 20px 18px", borderRadius: "22px 22px 6px 22px", background: "#EFEBE1", fontFamily: mono ? MONO : SANS, fontWeight: 500, fontSize: 21, lineHeight: 1.5, color: L.appInk, unicodeBidi: "plaintext" }}>{text}</div>
  </div>
);
/** Claude's work log: lines that spin, then tick. */
type Step = { t: number; text: string };
const WorkLog: React.FC<{ f: number; steps: Step[] }> = ({ f, steps }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10, direction: "ltr" }}>
    {steps.map((s, i) => {
      if (f < s.t) return null;
      const done = i < steps.length - 1 ? f >= steps[i + 1].t : f >= s.t + 14;
      const p = pop(f, s.t, 30, 260, 14);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 19, color: L.appInk, opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * 20}px 0px` }}>
          <div style={{ width: 26, height: 26, borderRadius: 13, display: "grid", placeItems: "center", background: done ? L.ok : "transparent", border: done ? "none" : `3px solid ${L.appAcc}`, borderTopColor: done ? undefined : "transparent", rotate: done ? "0deg" : `${f * 18}deg`, flexShrink: 0 }}>{done && <Ic n="check" size={18} color="#fff" w={3} />}</div>
          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.text}</span>
        </div>
      );
    })}
  </div>
);
const ClaudeMark: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: L.appAcc, direction: "ltr", marginBottom: 8 }}>
    <span style={{ fontSize: 24 }}>✻</span> Claude
  </div>
);

// ------------------------------------------------------------ website price cards (cropped from the official pages)
type CardItem = { t: number; img: string; url: string; note?: string; mark?: "ok" | "no"; w?: number; out?: number };
const CardStack: React.FC<{ f: number; items: CardItem[]; x?: number; top?: number }> = ({ f, items, x = 800, top = 300 }) => (
  <>
    {items.map((c, k) => {
      if (f < c.t - 2) return null;
      const p = pop(f, c.t, 30, 190, 14);
      const next = items[k + 1];
      const gone = next ? ease(f, next.t - 2, next.t + 10) : 0;
      const gone2 = items[k + 2] ? ease(f, items[k + 2].t - 2, items[k + 2].t + 10) : 0;
      const leave = c.out ? ease(f, c.out - 6, c.out + 6) : 0;
      if (gone2 >= 1 || leave >= 1) return null;
      const w = c.w ?? 420;
      const mp = pop(f, c.t + 12, 30, 260, 10);
      return (
        <div key={k} style={{ position: "absolute", left: x - w / 2, top, width: w, zIndex: k, translate: `${(1 - p) * 300 + gone * 70}px ${gone * -50}px`, scale: String(1 - gone * 0.14), rotate: `${(1 - p) * 8 + gone * 5}deg`, opacity: Math.min(1, p * 1.5) * (1 - gone * 0.65) * (1 - gone2) * (1 - leave) }}>
          <div style={{ borderRadius: 22, background: "#fff", boxShadow: "0 30px 70px rgba(60,40,20,0.28)", overflow: "hidden", border: `1px solid ${L.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 16px", background: "#F1EEE8", borderBottom: `1px solid ${L.line}`, direction: "ltr" }}>
              <Ic n="lock" size={18} color={L.muted} />
              <span style={{ fontFamily: MONO, fontSize: 19, color: L.ink2 }}>{c.url}</span>
            </div>
            <Img src={web(c.img)} style={{ display: "block", width: "100%", maxHeight: 760, objectFit: "cover", objectPosition: "top" }} />
          </div>
          {c.mark && (
            <div style={{ position: "absolute", top: -22, left: -22, width: 76, height: 76, borderRadius: 38, background: c.mark === "ok" ? L.ok : L.no, display: "grid", placeItems: "center", scale: String(mp), boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
              <Ic n={c.mark === "ok" ? "check" : "x"} size={44} color="#fff" w={3.2} />
            </div>
          )}
          {c.note && (
            <div style={{ display: "flex", justifyContent: "center", marginTop: -30 }}>
              <div dir="rtl" style={{ padding: "8px 24px 14px", borderRadius: 999, background: c.mark === "no" ? L.no : L.acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 32, scale: String(mp), whiteSpace: "nowrap", boxShadow: "0 10px 30px rgba(0,0,0,0.2)" }}>
                {c.note}
              </div>
            </div>
          )}
        </div>
      );
    })}
  </>
);

// ------------------------------------------------------------ header (step) + captions
const STEPS: [string, string, string][] = [
  ["T01", "", "قبل نبدأ"],
  ["T02", "١", "اشتراك Claude"],
  ["T03", "٢", "افتح Code"],
  ["T04", "٣", "برومت التثبيت"],
  ["T06", "٤", "الصوت"],
  ["T08", "٥", "الموصلات"],
  ["T10", "٦", "ربط الحسابات"],
  ["T11", "٧", "أول فيديو"],
  ["T13", "", "الحسبة"],
  ["T14", "", "من تجربتنا"],
  ["T15", "", "الختام"],
];
const Header: React.FC<{ f: number }> = ({ f }) => {
  let cur = STEPS[0];
  let since = 0;
  STEPS.forEach((s) => {
    if (f >= start(s[0])) {
      cur = s;
      since = start(s[0]);
    }
  });
  const p = pop(f, since + 2, 30, 220, 13);
  return (
    <div dir="rtl" style={{ position: "absolute", top: 80, right: 60, left: 60, display: "flex", alignItems: "center", gap: 18 }}>
      {cur[1] && (
        <div style={{ padding: "6px 22px 12px", borderRadius: 16, background: L.acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 40, scale: String(p) }}>
          الخطوة {cur[1]}
        </div>
      )}
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: L.ink, opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * -30}px 0px` }}>{cur[2]}</div>
      <div style={{ marginRight: "auto", display: "flex", gap: 8, direction: "rtl" }}>
        {["١", "٢", "٣", "٤", "٥", "٦", "٧"].map((n) => {
          const idx = STEPS.findIndex((s) => s[1] === n);
          const done = f >= start(STEPS[idx][0]);
          return <div key={n} style={{ width: 18, height: 18, borderRadius: 9, background: done ? L.acc : L.line }} />;
        })}
      </div>
    </div>
  );
};

const ALL: Word[] = claudeGuideTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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
const Captions: React.FC<{ f: number; top: number }> = ({ f, top }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 30) return null;
  const punch = spring({ frame: f - (chunk[0].start - 3), fps: 30, config: { damping: 12, stiffness: 320, mass: 0.5 } });
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 70, lineHeight: 1.4, scale: String(1.08 - 0.08 * punch) }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 10, stiffness: 340, mass: 0.45 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 36}px`, scale: String((0.5 + 0.5 * s) * (active ? 1.08 : 1)), color: active ? "#fff" : L.ink, unicodeBidi: "isolate" }}>
            {active && <span style={{ position: "absolute", left: "-7%", right: "-7%", top: "10%", bottom: "2%", borderRadius: 14, background: L.acc, zIndex: -1 }} />}
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number };
/** World layer: camera that zooms to points on the phone/cards. */
const World: React.FC<{ f: number; cam: K[]; children: React.ReactNode }> = ({ f, cam, children }) => {
  const [cx, cy, z] = camAt(f, cam);
  return <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - cx * z}px, ${820 - cy * z}px) scale(${z})` }}>{children}</AbsoluteFill>;
};
/** Phone x that slides aside when cards come in (and back). */
const slideX = (f: number, inAt: number, outAt = 1e9, aside = 300) => interpolate(f, [inAt - 12, inAt + 4, outAt - 4, outAt + 12], [540, aside, aside, 540], { ...clamp, easing: smooth });
/** Screen point (sx, sy) → canvas point for a phone centred at x with scale s. */
const scr = (x: number, s: number, sx: number, sy: number): [number, number] => [x - 290 * s + (14 + sx) * s, 250 + (14 + sy) * s];

const ChatList: React.FC = () => (
  <div style={{ position: "absolute", top: 250, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 22 }}>
    {[0.8, 0.6, 0.7, 0.5, 0.75].map((w, i) => (
      <div key={i}>
        <div style={{ height: 18, width: `${w * 100}%`, borderRadius: 9, background: "#E9E5DA" }} />
        <div style={{ height: 14, width: `${w * 70}%`, borderRadius: 7, background: "#F0ECE3", marginTop: 10 }} />
      </div>
    ))}
  </div>
);
const Seg: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "absolute", top: 166, left: 120, right: 120, height: 60, borderRadius: 30, background: "#ECE8DE", display: "flex", padding: 5, direction: "ltr" }}>
    {["Chat", "Code"].map((t, i) => (
      <div key={t} style={{ flex: 1, borderRadius: 25, display: "grid", placeItems: "center", background: on === i ? "#fff" : "transparent", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: on === i ? L.appInk : L.muted, boxShadow: on === i ? "0 2px 8px rgba(0,0,0,0.1)" : "none" }}>
        {t}
      </div>
    ))}
  </div>
);
const SessionTop: React.FC = () => <AppTop title="my-channel" sub="Claude Code · main" />;

const SCENES: Record<string, React.FC<SP>> = {
  // hook: my phone runs the whole channel
  T01: ({ f, l, d }) => {
    const ph = pop(f, start("T01") + 2, 30, 120, 16);
    const chips: [string, string, string, number, number][] = [
      ["فكره", "bulb", "فكرة", 170, 430],
      ["وسكربت", "pen", "سكربت", 910, 560],
      ["وصوت", "mic", "صوت", 170, 760],
      ["وموشن", "film", "موشن", 910, 960],
      ["ونشر", "send", "نشر", 180, 1130],
    ];
    const price = pop(f, at("T01", "وبالاسعار") - 2, 30, 240, 10);
    return (
      <World f={f} cam={[[start("T01"), 540, 900, 0.9], [end("T01"), 540, 820, 1.02]]}>
        <Phone x={540} p={ph} tilt={interpolate(l, [0, d], [-3, 2], clamp)}>
          <div style={{ position: "absolute", inset: 0, background: "#000" }}>
            <Sequence from={start("T01")} layout="none">
              <OffthreadVideo src={staticFile("claudeguide/farm-clip.mp4")} muted style={{ width: SW, height: (SW * 16) / 9 }} />
            </Sequence>
          </div>
          <StatusBar dark />
        </Phone>
        {chips.map(([cue, ic, txt, x, y]) => {
          const p = pop(f, at("T01", cue) - 3, 30, 240, 11);
          return (
            <div key={txt} style={{ position: "absolute", left: x - 120, top: y, width: 240, display: "flex", justifyContent: "center", scale: String(p), opacity: Math.min(1, p * 1.5) }}>
              <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 24px 16px", borderRadius: 999, background: "#fff", boxShadow: "0 14px 40px rgba(60,40,20,0.2)", fontFamily: SANS, fontWeight: 700, fontSize: 36 }}>
                <Ic n={ic} size={36} color={L.acc} /> {txt}
              </div>
            </div>
          );
        })}
        {price > 0.01 && (
          <div style={{ position: "absolute", left: 640, top: 280, scale: String(price), rotate: "8deg" }}>
            <div dir="rtl" style={{ padding: "10px 30px 18px", borderRadius: 20, background: L.acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 50, boxShadow: "0 14px 40px rgba(229,96,47,0.4)" }}>
              بالأسعار $
            </div>
          </div>
        )}
      </World>
    );
  },
  // step 1: the plan
  T02: ({ f }) => {
    const c0 = at("T02", "المجاني") - 4;
    const x = slideX(f, c0);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    const sel = f >= at("T02", "برو") ? 1 : -1;
    const rows: [string, string, string][] = [
      ["Free", "$0", "بدون Claude Code"],
      ["Pro", "$20 / شهر", "فيه Claude Code ✓"],
      ["Max", "$100 / شهر", "استخدام ٥ أضعاف"],
    ];
    return (
      <World f={f} cam={[[start("T02"), 540, 820, 1]]}>
        <Phone x={x} s={s}>
          <AppTop title="Settings" sub="Plan" />
          <div style={{ position: "absolute", top: 190, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 18 }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: L.appInk }}>
              اختر الخطة
            </div>
            {rows.map(([n, pr, sub], i) => (
              <div key={n} style={{ padding: "20px 24px", borderRadius: 22, background: "#fff", border: `3px solid ${sel === i ? L.appAcc : L.appLine}`, direction: "ltr", display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, border: `3px solid ${sel === i ? L.appAcc : L.appLine}`, display: "grid", placeItems: "center" }}>{sel === i && <div style={{ width: 14, height: 14, borderRadius: 7, background: L.appAcc }} />}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28 }}>{n}</div>
                  <div style={{ fontFamily: SANS, fontSize: 20, color: L.muted, unicodeBidi: "plaintext" }}>{sub}</div>
                </div>
                <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>
                  {pr}
                </div>
              </div>
            ))}
            <Btn text="Upgrade to Pro" color={sel === 1 ? L.appAcc : "#D8D3C8"} style={{ marginTop: 10 }} />
          </div>
          <Tap f={f} t={at("T02", "برو") + 2} x={276} y={400} />
        </Phone>
        <CardStack
          f={f}
          items={[
            { t: c0, img: "claude-free", url: "claude.com/pricing", mark: "no", note: "ما فيه Claude Code", w: 400 },
            { t: at("T02", "برو") - 4, img: "claude-pro", url: "claude.com/pricing", mark: "ok", note: "$20 شهري · $17 سنوي", w: 400 },
            { t: at("T02", "وماكس") - 4, img: "claude-max", url: "claude.com/pricing", note: "$100 · مو لازم الحين", w: 440 },
          ]}
        />
      </World>
    );
  },
  // step 2: open Code, connect GitHub, choose repo
  T03: ({ f }) => {
    const tCode = at("T03", "لتبويب") + 4;
    const tGit = at("T03", "قيت") - 2;
    const tRepo = at("T03", "المستودع") - 2;
    const scene = f < tCode + 10 ? 0 : f < tRepo - 6 ? 1 : 2;
    const cardT = at("T03", "تطبيق") - 4;
    const x = slideX(f, cardT, tCode - 6, 320);
    const s = interpolate(x, [320, 540], [0.9, 1], clamp);
    const gitOn = f >= tGit + 18;
    const repos = ["my-channel", "website", "notes"];
    const [fx, fy] = scr(540, 1, 276, 520);
    return (
      <World f={f} cam={[[start("T03"), 540, 820, 1], [tCode + 6, 540, 820, 1], [tCode + 24, fx, fy, 1.16], [end("T03") - 10, fx, fy, 1.16], [end("T03"), 540, 820, 1.04]]}>
        <Phone x={x} s={s}>
          <AppTop title="Claude" />
          <Seg on={scene === 0 ? 0 : 1} />
          {scene === 0 && <ChatList />}
          {scene >= 1 && (
            <div style={{ position: "absolute", top: 260, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, direction: "ltr" }}>Claude Code</div>
              <Btn text={gitOn ? "GitHub connected" : "Connect GitHub"} dark={!gitOn} on={gitOn} />
              {scene === 2 && (
                <>
                  <div style={{ fontFamily: SANS, fontSize: 22, color: L.muted, direction: "ltr", marginTop: 8 }}>Select repository</div>
                  {repos.map((r, i) => {
                    const on = i === 0 && f >= tRepo + 10;
                    return (
                      <div key={r} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 20px", borderRadius: 18, background: on ? L.accSoft : "#fff", border: `2px solid ${on ? L.appAcc : L.appLine}`, direction: "ltr", fontFamily: MONO, fontSize: 24 }}>
                        <Ic n="folder" size={28} color={on ? L.appAcc : L.muted} /> {r}
                        {on && <span style={{ marginLeft: "auto", color: L.ok }}>✓</span>}
                      </div>
                    );
                  })}
                  <Btn text="Start session" color={f >= tRepo + 10 ? L.appAcc : "#D8D3C8"} style={{ marginTop: 6 }} />
                </>
              )}
            </div>
          )}
          <Tap f={f} t={tCode} x={360} y={196} />
          <Tap f={f} t={tGit + 6} x={276} y={360} />
          <Tap f={f} t={tRepo + 8} x={276} y={510} />
        </Phone>
        <CardStack f={f} items={[{ t: cardT, img: "claude-code", url: "claude.com/product/claude-code", note: "على الجوال والويب", w: 400, out: tCode - 6 }]} />
      </World>
    );
  },
  // step 3: the install prompt
  T04: ({ f }) => {
    const t0 = at("T04", "تكتب") - 2;
    const prompt =
      "ثبّت استوديو Remotion لفيديوهات عمودية 1080×1920 بالعربي، وركّب مهارات الموشن والمحتوى الفايرل، وسوّ لي ٤ وكلاء: مسوّق، كاتب، مصمم موشن، ناشر. واكتب CLAUDE.md بلهجتنا السعودية وجمهورنا وقواعدنا.";
    const cps = prompt.length / Math.max(30, end("T04") - 24 - t0);
    const txt = typed(prompt, f, t0, cps);
    const [ix, iy] = scr(540, 1, 276, 900);
    return (
      <World f={f} cam={[[start("T04"), 540, 820, 1], [t0 + 4, ix, iy - 170, 1.22], [end("T04") - 16, ix, iy - 190, 1.24], [end("T04"), 540, 800, 1.1]]}>
        <Phone x={540}>
          <SessionTop />
          <div style={{ position: "absolute", top: 190, left: 28, right: 28 }}>
            <ClaudeMark />
            <div dir="rtl" style={{ fontFamily: SANS, fontSize: 24, color: L.ink2 }}>
              وش نشتغل عليه اليوم؟
            </div>
          </div>
          <Input text={txt} f={f} caret={f >= t0} h={320} />
        </Phone>
        <div style={{ position: "absolute", left: 70, top: 280, scale: String(pop(f, start("T04") + 4, 30, 220, 12)) }}>
          <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px 14px", borderRadius: 16, background: L.ink, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>
            <Ic n="pen" size={30} color="#fff" /> البرومت
          </div>
        </div>
      </World>
    );
  },
  // Claude does the work
  T05: ({ f }) => {
    const t0 = start("T05") + 2;
    const steps: Step[] = [
      { t: t0 + 6, text: "npm install remotion @remotion/cli" },
      { t: t0 + 24, text: ".claude/skills/remotion-*  (13)" },
      { t: t0 + 36, text: ".claude/skills/viral-*  (7)" },
      { t: t0 + 48, text: ".claude/agents/marketer.md" },
      { t: t0 + 56, text: ".claude/agents/content-writer.md" },
      { t: t0 + 64, text: ".claude/agents/motion-designer.md" },
      { t: t0 + 72, text: ".claude/agents/publisher.md" },
      { t: t0 + 84, text: "CLAUDE.md" },
      { t: at("T05", "رندر") - 4, text: "npx remotion render → test.mp4" },
    ];
    const nodeT = at("T05", "ونود") - 4;
    const remT = at("T05", "مجاني") - 4;
    const x = slideX(f, nodeT);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    return (
      <World f={f} cam={[[start("T05"), 540, 700, 1.14], [nodeT - 12, 540, 700, 1.14], [nodeT + 6, 540, 820, 1]]}>
        <Phone x={x} s={s}>
          <SessionTop />
          <div style={{ position: "absolute", top: 180, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 18 }}>
            <Bubble p={1} text="ثبّت استوديو Remotion… وسوّ لي ٤ وكلاء… واكتب CLAUDE.md" />
            <div>
              <ClaudeMark />
              <WorkLog f={f} steps={steps} />
            </div>
          </div>
          <Input text="" f={f} />
        </Phone>
        <CardStack
          f={f}
          items={[
            { t: nodeT, img: "node-home", url: "nodejs.org", note: "جاهز على السيرفر", mark: "ok", w: 400 },
            { t: remT, img: "remotion-free", url: "remotion.dev/license", note: "مجاني لين ٣ أشخاص", mark: "ok", w: 440 },
          ]}
        />
      </World>
    );
  },
  // step 4: voice — pricing
  T06: ({ f }) => {
    const c0 = at("T06", "المجاني") - 4;
    const x = slideX(f, c0);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    const ask = start("T06") + 4;
    return (
      <World f={f} cam={[[start("T06"), 540, 820, 1]]}>
        <Phone x={x} s={s}>
          <SessionTop />
          <div style={{ position: "absolute", top: 190, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 18 }}>
            <Bubble p={pop(f, ask, 30, 220, 13)} text="كم باقي من رصيد الصوت؟" />
            {f > ask + 20 && (
              <div style={{ opacity: ease(f, ask + 20, ask + 30) }}>
                <ClaudeMark />
                <div dir="rtl" style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.6, color: L.appInk }}>
                  باقي <b style={{ color: L.appAcc }}>٦٬٢٨٢</b> رصيد في ElevenLabs. الحلقة الجاية تاخذ تقريباً ٢٬٠٠٠.
                </div>
              </div>
            )}
          </div>
          <Input text="" f={f} />
        </Phone>
        <CardStack
          f={f}
          items={[
            { t: c0, img: "eleven-free", url: "elevenlabs.io/pricing", mark: "no", note: "مجاني · بدون تجاري", w: 380 },
            { t: at("T06", "ستارتر") - 4, img: "eleven-starter", url: "elevenlabs.io/pricing", mark: "ok", note: "$6 شهري · تجاري", w: 380 },
          ]}
        />
      </World>
    );
  },
  // API key → environment network secret
  T07: ({ f }) => {
    const tEnv = at("T07", "اعدادات") - 6;
    const tSave = at("T07", "الشبكه") + 10;
    const [cx, cy] = scr(540, 1, 276, 480);
    return (
      <World f={f} cam={[[start("T07"), 540, 820, 1], [start("T07") + 20, cx, cy, 1.12], [end("T07") - 15, cx, cy, 1.12], [end("T07"), 540, 820, 1]]}>
        <Phone x={540}>
          {f < tEnv ? (
            <>
              <AppTop title="ElevenLabs" sub="Developers · API Keys" />
              <div style={{ position: "absolute", top: 190, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 18, direction: "ltr" }}>
                <Btn text="+ Create API Key" dark />
                {f > start("T07") + 24 && (
                  <div style={{ padding: 22, borderRadius: 18, background: "#fff", border: `2px solid ${L.appLine}`, opacity: ease(f, start("T07") + 24, start("T07") + 32) }}>
                    <div style={{ fontFamily: SANS, fontSize: 20, color: L.muted }}>Your new key</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, fontFamily: MONO, fontSize: 24 }}>
                      <Ic n="key" size={28} color={L.appAcc} /> sk_••••••••••
                      <span style={{ marginLeft: "auto", fontFamily: SANS, fontSize: 20, padding: "4px 12px", borderRadius: 10, background: "#F1EEE8" }}>Copy</span>
                    </div>
                  </div>
                )}
              </div>
              <Tap f={f} t={start("T07") + 14} x={276} y={222} />
              <Tap f={f} t={start("T07") + 40} x={470} y={320} />
            </>
          ) : (
            <>
              <AppTop title="Environment" sub="my-channel · Edit" />
              <div style={{ position: "absolute", top: 180, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 16, direction: "ltr" }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26 }}>Network secrets</div>
                {[
                  ["Host", "api.elevenlabs.io"],
                  ["Header", "xi-api-key"],
                  ["Value", "••••••••••••••"],
                ].map(([k, v], i) => (
                  <div key={k}>
                    <div style={{ fontFamily: SANS, fontSize: 19, color: L.muted, marginBottom: 6 }}>{k}</div>
                    <div style={{ padding: "16px 18px", minHeight: 30, borderRadius: 14, background: "#fff", border: `2px solid ${i === 2 && f > tEnv + 30 ? L.appAcc : L.appLine}`, fontFamily: MONO, fontSize: 22 }}>{typed(v, f, tEnv + 6 + i * 12, 1.6)}</div>
                  </div>
                ))}
                <Btn text={f > tSave ? "✓ Saved" : "Save"} color={f > tSave ? L.ok : L.appAcc} />
                {f > tSave + 8 && (
                  <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderRadius: 14, background: L.accSoft, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: L.appInk, opacity: ease(f, tSave + 8, tSave + 16) }}>
                    <Ic n="lock" size={26} color={L.appAcc} /> المفتاح محفوظ… وما يظهر في المحادثة
                  </div>
                )}
              </div>
              <Tap f={f} t={tSave} x={276} y={636} />
            </>
          )}
        </Phone>
        {f >= at("T07", "المحادثه") - 4 && (
          <div style={{ position: "absolute", left: 40, top: 1160, scale: String(pop(f, at("T07", "المحادثه") - 4, 30, 240, 11)) }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px 14px", borderRadius: 16, background: L.no, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 30, rotate: "-3deg" }}>
              <Ic n="x" size={30} color="#fff" w={3} /> لا تلصقه في الشات
            </div>
          </div>
        )}
      </World>
    );
  },
  // step 5: connectors
  T08: ({ f }) => {
    const tOpen = at("T08", "الموصلات", 1) - 4;
    const tM = at("T08", "ميتريكول") + 2;
    const tV = at("T08", "كيو") + 2;
    const tMcp = at("T08", "سلاش") - 6;
    const items: [string, number, string][] = [
      ["Metricool", tM, "Social media scheduling"],
      ["vidIQ", tV, "YouTube research"],
      ["Gmail", 1e9, "Email"],
      ["Google Drive", 1e9, "Files"],
    ];
    const [cx, cy] = scr(540, 1, 276, 420);
    return (
      <World f={f} cam={[[start("T08"), 540, 820, 1], [tOpen, cx, cy, 1.15], [tMcp - 4, cx, cy, 1.15], [tMcp + 10, 540, 820, 1]]}>
        <Phone x={540}>
          {f < tMcp ? (
            <>
              <AppTop title="Settings" sub="Connectors" />
              <div style={{ position: "absolute", top: 180, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 14, direction: "ltr" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderRadius: 14, background: "#fff", border: `2px solid ${L.appLine}`, fontFamily: SANS, fontSize: 22, color: L.muted }}>
                  <Ic n="search" size={24} color={L.muted} /> Browse connectors
                </div>
                {items.map(([n, t, sub]) => {
                  const on = f >= t + 16;
                  return (
                    <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 18, background: "#fff", border: `2px solid ${on ? L.ok : L.appLine}`, opacity: t < 1e9 ? 1 : 0.5 }}>
                      <div style={{ width: 52, height: 52, borderRadius: 14, background: "#F1EEE8", display: "grid", placeItems: "center" }}>
                        <Ic n="plug" size={28} color={on ? L.ok : L.muted} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>{n}</div>
                        <div style={{ fontFamily: SANS, fontSize: 18, color: L.muted }}>{sub}</div>
                      </div>
                      <div style={{ padding: "8px 16px", borderRadius: 12, background: on ? L.ok : t < 1e9 ? L.appInk : "#F1EEE8", color: on || t < 1e9 ? "#fff" : L.muted, fontFamily: SANS, fontWeight: 700, fontSize: 19 }}>{on ? "✓ Connected" : "Connect"}</div>
                    </div>
                  );
                })}
              </div>
              <Tap f={f} t={tM} x={450} y={300} />
              <Tap f={f} t={tV} x={450} y={400} />
            </>
          ) : (
            <>
              <SessionTop />
              <div style={{ position: "absolute", top: 190, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                <Bubble p={pop(f, tMcp + 4, 30, 220, 13)} text="/mcp" mono />
                {f > tMcp + 16 && (
                  <div style={{ padding: 20, borderRadius: 18, background: "#1F1E1D", color: "#EDEAE0", fontFamily: MONO, fontSize: 22, lineHeight: 1.7, direction: "ltr", opacity: ease(f, tMcp + 16, tMcp + 24) }}>
                    <div>
                      Metricool <span style={{ color: "#5BD69A" }}>✔ connected</span>
                    </div>
                    <div>
                      vidIQ&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: "#5BD69A" }}>✔ connected</span>
                    </div>
                  </div>
                )}
              </div>
              <Input text="" f={f} />
            </>
          )}
        </Phone>
      </World>
    );
  },
  // connector pricing
  T09: ({ f }) => {
    const c0 = start("T09") + 4;
    const x = slideX(f, c0);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    const used = Math.round(interpolate(f, [c0 + 10, at("T09", "بالشهر")], [0, 20], clamp));
    return (
      <World f={f} cam={[[start("T09"), 540, 820, 1]]}>
        <Phone x={x} s={s}>
          <AppTop title="Metricool" sub="Free plan" dark bg={L.mc} />
          <div style={{ position: "absolute", top: 190, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ padding: 22, borderRadius: 20, background: "#fff", border: `2px solid ${L.appLine}` }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontSize: 22, color: L.muted }}>
                منشورات هالشهر
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, direction: "ltr", fontFamily: SANS, fontWeight: 700 }}>
                <span style={{ fontSize: 64, color: used >= 20 ? L.no : L.appInk }}>{used}</span>
                <span style={{ fontSize: 30, color: L.muted }}>/ 20</span>
              </div>
              <div style={{ height: 14, borderRadius: 7, background: "#F1EEE8", direction: "ltr" }}>
                <div style={{ width: `${(used / 20) * 100}%`, height: "100%", borderRadius: 7, background: used >= 20 ? L.no : L.appAcc }} />
              </div>
            </div>
          </div>
        </Phone>
        <CardStack
          f={f}
          items={[
            { t: c0, img: "metricool-free", url: "metricool.com/pricing", mark: "ok", note: "٢٠ منشور · وفيه الربط", w: 420 },
            { t: at("T09", "ستارتر") - 4, img: "metricool-starter", url: "metricool.com/pricing", note: "من $25 شهري", w: 420 },
            { t: at("T09", "كيو") - 4, img: "vidiq-free", url: "vidiq.com/pricing", mark: "ok", note: "١٥٠ رصيد مجاناً", w: 420 },
            { t: at("T09", "وبوست") - 4, img: "vidiq-boost", url: "vidiq.com/pricing", note: "$19 شهري", w: 420 },
          ]}
        />
      </World>
    );
  },
  // step 6: connect TikTok + YouTube in Metricool
  T10: ({ f }) => {
    const tOpen = at("T10", "الاتصالات") - 4;
    const tTk = at("T10", "تيك") + 2;
    const tTkOk = at("T10", "ووافق") + 2;
    const tYt = at("T10", "يوتيوب") + 2;
    const tAcc = at("T10", "قوقل") + 2;
    const tCh = at("T10", "القناه") + 2;
    const tAllow = at("T10", "وتسمح") + 2;
    const tkOn = f >= tTkOk + 14;
    const ytOn = f >= tAllow + 14;
    const nets: [string, boolean, string][] = [
      ["TikTok", tkOn, "#111"],
      ["YouTube", ytOn, "#E62117"],
      ["Instagram", false, "#C13584"],
      ["Facebook", false, "#1877F2"],
    ];
    const sheet = f >= tTk + 8 && f < tTkOk + 12 ? "tk" : f >= tYt + 8 && f < tAllow + 12 ? (f < tCh ? "acc" : "ch") : "";
    const sAt = sheet === "tk" ? tTk + 8 : sheet === "acc" ? tYt + 8 : tCh;
    const sp = sheet ? (sheet === "ch" ? 1 : ease(f, sAt, sAt + 10)) * (1 - ease(f, (sheet === "tk" ? tTkOk : tAllow) + 4, (sheet === "tk" ? tTkOk : tAllow) + 12)) : 0;
    const [cx, cy] = scr(540, 1, 276, 520);
    return (
      <World f={f} cam={[[start("T10"), 540, 820, 1], [tOpen + 6, cx, cy, 1.14], [end("T10") - 10, cx, cy, 1.14], [end("T10"), 540, 820, 1]]}>
        <Phone x={540}>
          <AppTop title="Metricool" sub="Brand settings · Connections" dark bg={L.mc} />
          <div style={{ position: "absolute", top: 180, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 14, direction: "ltr" }}>
            {nets.map(([n, on, c]) => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 18px", borderRadius: 18, background: "#fff", border: `2px solid ${on ? L.ok : L.appLine}` }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: c, display: "grid", placeItems: "center" }}>
                  <Ic n="play" size={26} color="#fff" />
                </div>
                <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>{n}</div>
                <div style={{ padding: "8px 16px", borderRadius: 12, background: on ? L.ok : L.mc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 19 }}>{on ? "✓ Connected" : "Connect"}</div>
              </div>
            ))}
          </div>
          {sp > 0 && (
            <>
              <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.35 * sp})` }} />
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 640, borderRadius: "36px 36px 0 0", background: "#fff", translate: `0px ${(1 - sp) * 640}px`, padding: "36px 32px", direction: "ltr", display: "flex", flexDirection: "column", gap: 18 }}>
                {sheet === "tk" && (
                  <>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>TikTok</div>
                    <div style={{ fontFamily: SANS, fontSize: 22, color: L.ink2, lineHeight: 1.5 }}>Metricool would like to access your TikTok account to post videos and read stats.</div>
                    <div style={{ padding: "16px 18px", borderRadius: 14, border: `2px solid ${L.appLine}`, fontFamily: SANS, fontSize: 22 }}>@your_account</div>
                    <Btn text={f >= tTkOk ? "✓ Authorized" : "Authorize"} color={f >= tTkOk ? L.ok : "#FE2C55"} style={{ marginTop: "auto" }} />
                  </>
                )}
                {sheet === "acc" && (
                  <>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>Choose an account</div>
                    {["you@gmail.com", "work@gmail.com"].map((a, i) => (
                      <div key={a} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 14, border: `2px solid ${i === 0 && f >= tAcc + 6 ? L.appAcc : L.appLine}`, fontFamily: SANS, fontSize: 22 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 20, background: i ? "#7E57C2" : "#1E9E6A" }} /> {a}
                      </div>
                    ))}
                  </>
                )}
                {sheet === "ch" && (
                  <>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>Choose a channel</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 14, border: `2px solid ${L.appAcc}`, fontFamily: SANS, fontSize: 22 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 20, background: "#E62117" }} /> Your channel
                    </div>
                    <div style={{ fontFamily: SANS, fontSize: 20, color: L.ink2 }}>Metricool wants to manage your YouTube videos.</div>
                    <Btn text={f >= tAllow ? "✓ Allowed" : "Allow"} color={f >= tAllow ? L.ok : "#1A73E8"} style={{ marginTop: "auto" }} />
                  </>
                )}
              </div>
            </>
          )}
          <Tap f={f} t={tTk} x={470} y={225} />
          <Tap f={f} t={tTkOk} x={276} y={1040} />
          <Tap f={f} t={tYt} x={470} y={325} />
          <Tap f={f} t={tAcc} x={276} y={620} />
          <Tap f={f} t={tAllow} x={276} y={1040} />
        </Phone>
      </World>
    );
  },
  // step 7: /produce
  T11: ({ f }) => {
    const t0 = at("T11", "تكتب") - 4;
    const cmd = "/produce حيلة الفرن بالبخار";
    const sent = at("T11", "وفكرتك") + 8;
    const tScript = at("T11", "السكربت") - 4;
    const tImgs = at("T11", "والصور") - 4;
    const tOk = at("T11", "تعتمد") - 2;
    const tRender = at("T11", "ويرندر") - 6;
    const tSched = at("T11", "ويجدول") - 4;
    const prog = interpolate(f, [tRender, tSched - 4], [0, 1], clamp);
    const [cx, cy] = scr(540, 1, 276, 560);
    return (
      <World f={f} cam={[[start("T11"), 540, 820, 1], [sent, cx, cy, 1.12], [end("T11"), cx, cy + 40, 1.12]]}>
        <Phone x={540}>
          <SessionTop />
          <div style={{ position: "absolute", top: 172, left: 22, right: 22, display: "flex", flexDirection: "column", gap: 14 }}>
            {f >= sent && <Bubble p={pop(f, sent, 30, 220, 13)} text={cmd} mono />}
            {f >= tScript && (
              <div style={{ opacity: ease(f, tScript, tScript + 8) }}>
                <ClaudeMark />
                <div dir="rtl" style={{ padding: "12px 16px", borderRadius: 14, background: "#fff", border: `2px solid ${L.appLine}`, fontFamily: SANS, fontSize: 20, lineHeight: 1.5 }}>
                  📄 <b>السكربت:</b> «فرنك يتنظف بكوب موية…» — ٦ مشاهد
                </div>
              </div>
            )}
            {f >= tImgs && (
              <div style={{ display: "flex", gap: 8, direction: "ltr" }}>
                {[0, 1, 2, 3].map((k) => (
                  <Img key={k} src={staticFile(`claudeguide/thumb${k}.jpg`)} style={{ width: 118, height: 210, objectFit: "cover", borderRadius: 10, scale: String(pop(f, tImgs + k * 4, 30, 240, 12)) }} />
                ))}
              </div>
            )}
            {f >= tOk && <Bubble p={pop(f, tOk, 30, 220, 13)} text="اعتمد ✓ ولّد" />}
            {f >= tRender && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8, direction: "ltr", fontFamily: MONO, fontSize: 19 }}>
                <div>🎙 voice ✓ &nbsp; 🎬 render {Math.round(prog * 100)}%</div>
                <div style={{ height: 12, borderRadius: 6, background: "#ECE8DE" }}>
                  <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 6, background: L.appAcc }} />
                </div>
              </div>
            )}
            {f >= tSched && (
              <div style={{ padding: "12px 16px", borderRadius: 14, background: "rgba(30,158,106,0.12)", border: `2px solid ${L.ok}`, fontFamily: SANS, fontWeight: 700, fontSize: 20, direction: "ltr", opacity: ease(f, tSched, tSched + 8) }}>
                ✓ Scheduled · TikTok 9:00 PM · YouTube 9:00 PM
              </div>
            )}
          </div>
          {f < sent && <Input text={typed(cmd, f, t0, 1)} f={f} caret />}
        </Phone>
      </World>
    );
  },
  // notification
  T12: ({ f }) => {
    const n = pop(f, start("T12") + 6, 30, 200, 14);
    const tap = at("T12", "وتنشر") + 4;
    return (
      <World f={f} cam={[[start("T12"), 540, 820, 1], [start("T12") + 20, 540, 640, 1.2], [end("T12"), 540, 640, 1.22]]}>
        <Phone x={540}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#3B2F4A,#1E1A24)" }} />
          <StatusBar dark />
          <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 110, direction: "ltr" }}>8:58</div>
          <div style={{ position: "absolute", top: 320, left: 20, right: 20, translate: `0px ${(1 - n) * -200}px`, opacity: n }}>
            <div style={{ padding: "18px 20px", borderRadius: 26, background: "rgba(255,255,255,0.92)", display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ width: 60, height: 60, borderRadius: 14, background: L.mc, display: "grid", placeItems: "center" }}>
                <Ic n="bell" size={32} color="#fff" />
              </div>
              <div dir="rtl" style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22 }}>Metricool</div>
                <div style={{ fontFamily: SANS, fontSize: 21, color: L.ink2 }}>منشورك جاهز — تيك توك ويوتيوب</div>
              </div>
            </div>
            {f >= tap && (
              <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
                <Btn text={f >= tap + 10 ? "✓ Published" : "Publish"} color={f >= tap + 10 ? L.ok : L.appAcc} style={{ width: 300 }} />
              </div>
            )}
          </div>
          <Tap f={f} t={tap} x={276} y={440} />
        </Phone>
      </World>
    );
  },
  // the monthly cost
  T13: ({ f }) => {
    const rows: [string, string, string][] = [
      ["برو", "Claude Pro", "$20"],
      ["لابز", "ElevenLabs Starter", "$6"],
      ["مجاني", "Metricool Free", "$0"],
      ["مجاني", "vidIQ Free", "$0"],
      ["مجاني", "Remotion", "$0"],
    ];
    const tTot = at("T13", "وعشرين") - 4;
    const tot = pop(f, tTot, 30, 220, 10);
    const total = Math.round(interpolate(f, [tTot, tTot + 20], [0, 26], clamp));
    return (
      <World f={f} cam={[[start("T13"), 540, 860, 1.06], [end("T13"), 540, 820, 1]]}>
        <div style={{ position: "absolute", top: 300, left: 140, width: 800, scale: String(pop(f, start("T13") + 2, 30, 180, 15)) }}>
          <div style={{ borderRadius: 30, background: "#fff", boxShadow: "0 40px 100px rgba(60,40,20,0.25)", padding: "40px 46px", border: `1px solid ${L.line}` }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, marginBottom: 20 }}>
              🧾 التكلفة الشهرية
            </div>
            {rows.map(([cue, n, pr], k) => {
              const t = k < 2 ? at("T13", cue) - 4 : at("T13", "مجاني") - 4 + (k - 2) * 5;
              const p = ease(f, t, t + 10);
              return (
                <div key={n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 0", borderBottom: `2px dashed ${L.line}`, fontFamily: SANS, fontSize: 38, opacity: p, translate: `${(1 - p) * -60}px 0px`, direction: "ltr" }}>
                  <span style={{ fontWeight: 600 }}>{n}</span>
                  <span style={{ fontWeight: 700, color: pr === "$0" ? L.ok : L.ink }}>{pr}</span>
                </div>
              );
            })}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 26, fontFamily: SANS, fontWeight: 700, direction: "ltr", scale: String(0.8 + 0.2 * tot), opacity: tot }}>
              <span style={{ fontSize: 42 }}>Total / month</span>
              <span style={{ fontSize: 90, color: L.acc }}>${total}</span>
            </div>
          </div>
        </div>
      </World>
    );
  },
  // tips from our experience
  T14: ({ f }) => {
    const tips: [string, string, string, string][] = [
      ["العشرين", "warn", "الـ ٢٠ منشور المجانية تخلص بسرعة", "إحنا وصلنا الحد… وصرنا ننزل يدوي"],
      ["وارصده", "search", "أرصدة vidIQ تروح في البحث", "١٥٠ رصيد = بحوث قليلة بالشهر"],
      ["نشر", "eye", "شوف الفيديو بنفسك قبل النشر", "النشر بموافقتك، مو تلقائي"],
    ];
    return (
      <World f={f} cam={[[start("T14"), 540, 820, 1], [end("T14"), 540, 820, 1.04]]}>
        <div dir="rtl" style={{ position: "absolute", top: 300, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 30 }}>
          {tips.map(([cue, ic, t1, t2], k) => {
            const t = at("T14", cue) - 6;
            const p = pop(f, t, 30, 200, 13);
            const hot = k === 2 && f >= t;
            return (
              <div key={t1} style={{ display: "flex", alignItems: "center", gap: 26, padding: "28px 30px", borderRadius: 28, background: hot ? L.acc : "#fff", color: hot ? "#fff" : L.ink, boxShadow: "0 24px 60px rgba(60,40,20,0.18)", translate: `${(1 - p) * -400}px 0px`, opacity: Math.min(1, p * 1.5) }}>
                <div style={{ width: 100, height: 100, borderRadius: 50, background: hot ? "rgba(255,255,255,0.2)" : L.accSoft, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <Ic n={ic} size={54} color={hot ? "#fff" : L.acc} />
                </div>
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, lineHeight: 1.3 }}>{t1}</div>
                  <div style={{ fontFamily: SANS, fontSize: 30, opacity: 0.75, marginTop: 6 }}>{t2}</div>
                </div>
              </div>
            );
          })}
        </div>
      </World>
    );
  },
  // outro
  T15: ({ f }) => {
    const endAt = at("T15", "وتابع") - 4;
    if (f < endAt) {
      const steps = ["الاشتراك", "Code", "البرومت", "الصوت", "الموصلات", "الحسابات", "أول فيديو"];
      return (
        <World f={f} cam={[[start("T15"), 540, 820, 1]]}>
          <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, scale: String(pop(f, start("T15") + 2, 30, 220, 12)) }}>
              أي خطوة نفصّلها؟
            </div>
          </div>
          <div dir="rtl" style={{ position: "absolute", top: 460, left: 80, right: 80, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
            {steps.map((s, k) => {
              const hot = k === Math.floor(f / 10) % steps.length;
              return (
                <div key={s} style={{ padding: "12px 28px 18px", borderRadius: 999, background: hot ? L.acc : "#fff", color: hot ? "#fff" : L.ink, fontFamily: SANS, fontWeight: 700, fontSize: 38, boxShadow: "0 10px 30px rgba(60,40,20,0.15)", scale: String(pop(f, start("T15") + 8 + k * 4, 30, 240, 12)) }}>
                  {["١", "٢", "٣", "٤", "٥", "٦", "٧"][k]} · {s}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 44, color: L.ink2, opacity: pop(f, at("T15", "بالتعليقات") - 2, 30, 220, 12) }}>
              <Ic n="comment" size={52} color={L.acc} /> اكتبها بالتعليقات
            </div>
          </div>
        </World>
      );
    }
    const e = f - endAt;
    const logo = pop(e, 2, 30, 160, 12);
    return (
      <AbsoluteFill>
        {Array.from({ length: 24 }).map((_, k) => {
          const a = random(`sc${k}`) * Math.PI * 2;
          const v = 6 + random(`sv${k}`) * 12;
          const dd = v * e * Math.exp(-e / 36);
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 640 + Math.sin(a) * dd - 6 + e, width: 12, height: 12, borderRadius: 3, background: k % 2 ? L.acc : L.ok, opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 30px 80px rgba(60,40,20,0.25)" }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: L.acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.04 * Math.sin(f / 5))) }}>
            + تابع دبّرها
          </div>
        </div>
      </AbsoluteFill>
    );
  },
};

// ------------------------------------------------------------ cover + main
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Desk f={0} />
    <div dir="rtl" style={{ position: "absolute", top: 150, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: L.ink }}>
      <div style={{ fontSize: 96, lineHeight: 1.2 }}>قناتك كاملة</div>
      <div style={{ fontSize: 96, lineHeight: 1.2 }}>من جوالك</div>
      <div style={{ display: "inline-block", marginTop: 30, padding: "10px 44px 22px", borderRadius: 24, background: L.acc, color: "#fff", fontSize: 60, rotate: "-3deg" }}>شرح عملي + الأسعار</div>
    </div>
    <div style={{ position: "absolute", left: 540 - 220, top: 760, width: 440, height: 900, borderRadius: 60, background: "#141414", padding: 12, boxShadow: "0 50px 120px rgba(60,40,20,0.35)", rotate: "-4deg" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 50, background: L.app, overflow: "hidden", position: "relative" }}>
        <div style={{ position: "absolute", top: 70, left: 26, right: 26, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: L.appAcc, direction: "ltr" }}>✻ Claude</div>
        <div dir="rtl" style={{ position: "absolute", top: 130, left: 26, right: 26, padding: 16, borderRadius: 18, background: "#EFEBE1", fontFamily: SANS, fontSize: 22, lineHeight: 1.5 }}>
          ثبّت استوديو Remotion وسوّ لي ٤ وكلاء…
        </div>
        {["npm install remotion", ".claude/agents ×4", "CLAUDE.md", "render → test.mp4"].map((t, i) => (
          <div key={t} style={{ position: "absolute", top: 300 + i * 50, left: 30, fontFamily: MONO, fontSize: 20, color: L.appInk, direction: "ltr" }}>
            <span style={{ color: L.ok }}>✓</span> {t}
          </div>
        ))}
      </div>
    </div>
    {(
      [
        ["$20", 120, 900],
        ["$6", 840, 1010],
        ["$0", 140, 1250],
      ] as [string, number, number][]
    ).map(([t, x, y]) => (
      <div key={t} style={{ position: "absolute", left: x, top: y, padding: "10px 26px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 14px 40px rgba(60,40,20,0.2)", fontFamily: SANS, fontWeight: 700, fontSize: 52, color: L.acc }}>
        {t}
      </div>
    ))}
  </AbsoluteFill>
);

export const ClaudeGuide: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = claudeGuideTimeline.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = claudeGuideTimeline.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const swipe = idx > 0 ? interpolate(l, [0, 10], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  return (
    <AbsoluteFill style={{ background: L.bg, fontFamily: SANS, color: L.ink }}>
      <Desk f={f} />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 5], [0, 1], clamp), translate: `${swipe * 180}px 0px`, filter: swipe > 0.03 ? `blur(${swipe * 10}px)` : undefined }}>
        <C f={f} l={l} d={d} />
      </AbsoluteFill>
      <Header f={f} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, height: 500, background: `linear-gradient(180deg, rgba(244,240,232,0) 0%, ${L.bg} 20%)` }} />
      <Captions f={f} top={1500} />
      <div style={{ position: "absolute", top: 1810, left: 80, right: 80, height: 12, borderRadius: 6, background: L.line, direction: "ltr" }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", borderRadius: 6, background: L.acc }} />
      </div>

      <Voices timeline={claudeGuideTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={claudeGuideTimeline} src="audio/claudeguide/music/calm.mp3" />
      {claudeGuideTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="pop" at={2} />
      {["فكره", "وسكربت", "وصوت", "وموشن", "ونشر"].map((w) => (
        <Sfx key={w} name="pop" at={at("T01", w) - 3} gain={0.6} />
      ))}
      <Sfx name="ding" at={at("T01", "وبالاسعار") - 2} />
      <Sfx name="swish" at={at("T02", "المجاني") - 4} />
      <Sfx name="check" at={at("T02", "برو") + 8} />
      <Sfx name="swish" at={at("T02", "وماكس") - 4} />
      <Sfx name="tick" at={at("T03", "لتبويب") + 4} />
      <Sfx name="tick" at={at("T03", "قيت") + 4} />
      <Sfx name="tick" at={at("T03", "المستودع") + 6} />
      <Sfx name="type" at={at("T04", "تكتب") - 2} />
      <Sfx name="type" at={at("T04", "مهارات")} />
      <Sfx name="type" at={at("T04", "وكلاء")} />
      <Sfx name="enter" at={start("T05")} />
      <Sfx name="check" at={at("T05", "ونود") - 4} />
      <Sfx name="check" at={at("T05", "مجاني") - 4} />
      <Sfx name="swish" at={at("T06", "المجاني") - 4} />
      <Sfx name="check" at={at("T06", "ستارتر") + 8} />
      <Sfx name="tick" at={start("T07") + 14} />
      <Sfx name="type" at={at("T07", "اعدادات")} />
      <Sfx name="check" at={at("T07", "الشبكه") + 10} />
      <Sfx name="thud" at={at("T07", "المحادثه") - 4} gain={0.6} />
      <Sfx name="check" at={at("T08", "ميتريكول") + 18} />
      <Sfx name="check" at={at("T08", "كيو") + 18} />
      <Sfx name="enter" at={at("T08", "سلاش") - 2} />
      <Sfx name="swish" at={start("T09") + 4} />
      <Sfx name="swish" at={at("T09", "ستارتر") - 4} />
      <Sfx name="swish" at={at("T09", "كيو") - 4} />
      <Sfx name="swish" at={at("T09", "وبوست") - 4} />
      <Sfx name="tick" at={at("T10", "تيك") + 2} />
      <Sfx name="check" at={at("T10", "ووافق") + 14} />
      <Sfx name="tick" at={at("T10", "يوتيوب") + 2} />
      <Sfx name="check" at={at("T10", "وتسمح") + 14} />
      <Sfx name="type" at={at("T11", "تكتب") - 4} />
      <Sfx name="enter" at={at("T11", "وفكرتك") + 8} />
      <Sfx name="sparkle" at={at("T11", "والصور") - 4} />
      <Sfx name="level" at={at("T11", "ويجدول") - 4} />
      <Sfx name="ding" at={start("T12") + 6} />
      <Sfx name="check" at={at("T12", "وتنشر") + 14} />
      <Sfx name="pop" at={at("T13", "برو") - 4} />
      <Sfx name="pop" at={at("T13", "لابز") - 4} />
      <Sfx name="impact" at={at("T13", "وعشرين") - 4} />
      <Sfx name="thud" at={at("T14", "العشرين") - 6} gain={0.6} />
      <Sfx name="thud" at={at("T14", "وارصده") - 6} gain={0.6} />
      <Sfx name="impact" at={at("T14", "نشر") - 6} />
      <Sfx name="riser" at={at("T15", "وتابع") - 16} />
      <Sfx name="pop" at={at("T15", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ClaudeGuideThumb: React.FC = () => <Cover />;
