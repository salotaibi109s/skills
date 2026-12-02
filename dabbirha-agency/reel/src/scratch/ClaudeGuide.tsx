import React, { createContext, useContext } from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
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

// ------------------------------------------------------------ themed animated backgrounds (change with the context)
type Kind = "hook" | "claude" | "voice" | "connect" | "accounts" | "sea" | "money" | "tips" | "outro";
const KIND: Record<string, Kind> = { T01: "hook", T02: "claude", T03: "claude", T04: "claude", T05: "claude", T06: "voice", T07: "voice", T08: "connect", T09: "connect", T10: "accounts", T11: "sea", T12: "sea", T13: "money", T14: "tips", T15: "outro" };
const DARK: Record<Kind, boolean> = { hook: true, claude: false, voice: true, connect: true, accounts: true, sea: true, money: true, tips: false, outro: false };
const Bg: React.FC<{ kind: Kind; f: number }> = ({ kind, f }) => {
  if (kind === "claude" || kind === "outro") {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Desk f={f} />
        {[0, 1, 2, 3].map((k) => (
          <div key={k} style={{ position: "absolute", left: 540 - (500 + k * 220), top: 820 - (500 + k * 220), width: (500 + k * 220) * 2, height: (500 + k * 220) * 2, borderRadius: "50%", border: `3px dashed rgba(229,96,47,${0.16 - k * 0.03})`, rotate: `${(k % 2 ? -1 : 1) * f * (0.15 + k * 0.05)}deg` }} />
        ))}
      </AbsoluteFill>
    );
  }
  if (kind === "tips") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(160deg,#FBEBD2,#F6D9B0)", overflow: "hidden" }}>
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(-45deg, rgba(229,96,47,0.08) 0 40px, transparent 40px 80px)", backgroundPosition: `${f * 1.2}px 0px` }} />
      </AbsoluteFill>
    );
  }
  if (kind === "hook") {
    return (
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2A1B3D 0%, #0D0F1C 70%)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 540 - 1400, top: 760 - 1400, width: 2800, height: 2800, background: "repeating-conic-gradient(from 0deg, rgba(229,96,47,0.10) 0deg 6deg, transparent 6deg 18deg)", rotate: `${f * 0.25}deg`, borderRadius: "50%" }} />
        {Array.from({ length: 40 }).map((_, k) => {
          const x = random(`hx${k}`) * 1080;
          const sp = 1 + random(`hs${k}`) * 3;
          const y = 1920 - ((f * sp + random(`hy${k}`) * 1920) % 2100);
          return <div key={k} style={{ position: "absolute", left: x, top: y, width: 6 + (k % 3) * 3, height: 6 + (k % 3) * 3, borderRadius: 6, background: k % 4 ? "rgba(255,255,255,0.35)" : L.acc }} />;
        })}
      </AbsoluteFill>
    );
  }
  if (kind === "voice") {
    return (
      <AbsoluteFill style={{ background: "linear-gradient(170deg,#24124A,#130A2A)", overflow: "hidden" }}>
        {[0, 1].map((row) => (
          <div key={row} style={{ position: "absolute", left: 0, right: 0, top: row ? 1250 : 140, height: 520, display: "flex", alignItems: "center", gap: 10, padding: "0 10px", opacity: 0.22 }}>
            {Array.from({ length: 48 }).map((_, k) => {
              const h = 40 + Math.abs(Math.sin(k * 0.55 + f / 6 + row) * Math.cos(k * 0.21 - f / 11)) * 460;
              return <div key={k} style={{ flex: 1, height: h, borderRadius: 8, background: k % 5 === 0 ? L.acc : "#A78BFA" }} />;
            })}
          </div>
        ))}
        <div style={{ position: "absolute", left: 540 - 600, top: 820 - 600, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, rgba(167,139,250,0.30) 0%, rgba(167,139,250,0) 65%)", scale: String(1 + 0.08 * Math.sin(f / 8)) }} />
      </AbsoluteFill>
    );
  }
  if (kind === "connect") {
    const nodes = Array.from({ length: 22 }).map((_, k) => ({ x: (random(`nx${k}`) * 1080 + Math.sin(f / 50 + k) * 60 + 1080) % 1080, y: (random(`ny${k}`) * 1920 + Math.cos(f / 60 + k * 2) * 60 + 1920) % 1920 }));
    return (
      <AbsoluteFill style={{ background: "linear-gradient(165deg,#0B3A3E,#071F22)", overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {nodes.map((a, i) =>
            nodes.slice(i + 1).map((b, j) => {
              const dd = Math.hypot(a.x - b.x, a.y - b.y);
              return dd < 420 ? <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#5EEAD4" strokeWidth={2} opacity={0.35 * (1 - dd / 420)} /> : null;
            }),
          )}
          {nodes.map((a, i) => (
            <circle key={i} cx={a.x} cy={a.y} r={8 + (i % 3) * 3} fill={i % 5 ? "#5EEAD4" : L.acc} opacity={0.7} />
          ))}
        </svg>
      </AbsoluteFill>
    );
  }
  if (kind === "accounts") {
    return (
      <AbsoluteFill style={{ background: "#0E0E12", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: -300 + Math.sin(f / 30) * 60, top: 200, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(37,244,238,0.30) 0%, rgba(37,244,238,0) 65%)" }} />
        <div style={{ position: "absolute", left: -100 + Math.cos(f / 26) * 60, top: 900, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(254,44,85,0.30) 0%, rgba(254,44,85,0) 65%)" }} />
        <div style={{ position: "absolute", right: -320 + Math.sin(f / 28) * 60, top: 500, width: 1100, height: 1100, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,0,0,0.30) 0%, rgba(255,0,0,0) 65%)" }} />
        <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(115deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 60px)", backgroundPosition: `${f * 2}px 0px` }} />
      </AbsoluteFill>
    );
  }
  if (kind === "sea") {
    const wave = (amp: number, len: number, sp: number, y: number) => {
      let d = `M0 ${y}`;
      for (let x = 0; x <= 1080; x += 20) d += ` L${x} ${y + Math.sin(x / len + f * sp) * amp}`;
      return d + " L1080 1920 L0 1920 Z";
    };
    return (
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#0B3D66 0%,#1479B8 60%,#2BA3D9 100%)", overflow: "hidden" }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <path d={wave(30, 120, 0.05, 1280)} fill="rgba(255,255,255,0.10)" />
          <path d={wave(40, 90, -0.07, 1380)} fill="rgba(255,255,255,0.12)" />
          <path d={wave(26, 150, 0.09, 1500)} fill="rgba(11,61,102,0.35)" />
        </svg>
        {Array.from({ length: 26 }).map((_, k) => {
          const x = random(`bx${k}`) * 1080 + Math.sin(f / 15 + k) * 14;
          const y = 1920 - ((f * (1.5 + random(`bs${k}`) * 2) + random(`by${k}`) * 1920) % 2000);
          const r = 8 + random(`br${k}`) * 18;
          return <div key={k} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, border: "2px solid rgba(255,255,255,0.45)" }} />;
        })}
      </AbsoluteFill>
    );
  }
  // money
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, #1F7A54 0%, #0B2E21 75%)", overflow: "hidden" }}>
      {Array.from({ length: 22 }).map((_, k) => {
        const x = random(`cx${k}`) * 1000;
        const y = ((f * (2 + random(`cs${k}`) * 3) + random(`cy${k}`) * 2000) % 2100) - 120;
        return (
          <div key={k} style={{ position: "absolute", left: x, top: y, width: 70, height: 70, borderRadius: 35, background: "linear-gradient(135deg,#FCD34D,#D97706)", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 40, color: "#7C2D12", rotate: `${f * 3 + k * 40}deg`, scale: `${Math.cos(f / 8 + k)} 1`, opacity: 0.55 }}>
            $
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ scene context (for entrance motion)
const SceneCtx = createContext({ l: 100, idx: 0 });

// ------------------------------------------------------------ phone + screen bits (screen is 552 x 1152)
const SW = 552;
const SH = 1152;
const Phone: React.FC<{ x: number; s?: number; p?: number; children: React.ReactNode; tilt?: number }> = ({ x, s = 1, p = 1, children, tilt = 0 }) => {
  const f = useCurrentFrame();
  const { l, idx } = useContext(SceneCtx);
  const ent = spring({ frame: l, fps: 30, config: { damping: 13, stiffness: 110, mass: 0.9 } });
  const ry = (1 - ent) * (idx % 2 ? -38 : 38);
  const bob = Math.sin(f / 20) * 8;
  const rz = Math.sin(f / 37) * 1.2 + tilt;
  const shine = interpolate(l, [4, 34], [-0.4, 1.4], clamp);
  return (
    <div style={{ position: "absolute", left: x - 290, top: 250 + (1 - p) * 900 + bob, width: 580, height: 1180, borderRadius: 74, background: "#141414", padding: 14, boxShadow: `${-ry * 1.5}px 60px 120px rgba(0,0,0,0.38), 0 0 0 3px #2a2a2a inset`, scale: String(s * (0.9 + 0.1 * ent)), transformOrigin: "50% 0%", rotate: `${rz}deg`, transform: `perspective(2200px) rotateY(${ry}deg)` }}>
      <div style={{ position: "relative", width: SW, height: SH, borderRadius: 60, overflow: "hidden", background: L.app }}>
        {children}
        <div style={{ position: "absolute", left: SW / 2 - 70, top: 14, width: 140, height: 38, borderRadius: 20, background: "#000" }} />
        {shine > -0.3 && shine < 1.3 && <div style={{ position: "absolute", top: -200, bottom: -200, left: `${shine * 100}%`, width: 120, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))", rotate: "18deg", pointerEvents: "none" }} />}
      </div>
    </div>
  );
};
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
      const bob = Math.sin(f / 18 + k * 1.7) * 7;
      return (
        <div key={k} style={{ position: "absolute", left: x - w / 2, top: top + bob, width: w, zIndex: k, transform: `perspective(1600px) rotateY(${(1 - p) * -75}deg)`, translate: `${(1 - p) * 300 + gone * 70}px ${gone * -50}px`, scale: String(1 - gone * 0.14), rotate: `${(1 - p) * 8 + gone * 5}deg`, opacity: Math.min(1, p * 1.5) * (1 - gone * 0.65) * (1 - gone2) * (1 - leave) }}>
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
  ["T13", "", "الإجمالي"],
  ["T14", "", "من تجربتنا"],
  ["T15", "", "الختام"],
];
const Header: React.FC<{ f: number; dark: boolean }> = ({ f, dark }) => {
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
    <div dir="rtl" style={{ position: "absolute", top: 64, right: 40, left: 40, display: "flex", alignItems: "center", gap: 18, padding: "14px 20px", borderRadius: 30, background: dark ? "rgba(10,10,20,0.55)" : "rgba(255,255,255,0.78)", boxShadow: "0 10px 40px rgba(0,0,0,0.12)", backdropFilter: "blur(8px)" }}>
      {cur[1] && (
        <div style={{ padding: "6px 22px 12px", borderRadius: 16, background: L.acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 40, scale: String(p) }}>
          الخطوة {cur[1]}
        </div>
      )}
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: dark ? "#fff" : L.ink, textShadow: dark ? "0 4px 20px rgba(0,0,0,0.5)" : "none", opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * -30}px 0px` }}>{cur[2]}</div>
      <div style={{ marginRight: "auto", display: "flex", gap: 8, direction: "rtl" }}>
        {["١", "٢", "٣", "٤", "٥", "٦", "٧"].map((n) => {
          const idx = STEPS.findIndex((s) => s[1] === n);
          const done = f >= start(STEPS[idx][0]);
          return <div key={n} style={{ width: 18, height: 18, borderRadius: 9, background: done ? L.acc : dark ? "rgba(255,255,255,0.25)" : L.line }} />;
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
const Captions: React.FC<{ f: number; top: number; dark: boolean }> = ({ f, top, dark }) => {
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
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 36}px`, scale: String((0.5 + 0.5 * s) * (active ? 1.08 : 1)), color: active || dark ? "#fff" : L.ink, textShadow: dark && !active ? "0 4px 18px rgba(0,0,0,0.55)" : "none", unicodeBidi: "isolate" }}>
            {active && <span style={{ position: "absolute", left: "-7%", right: "-7%", top: "10%", bottom: "2%", borderRadius: 14, background: L.acc, zIndex: -1 }} />}
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ kinetic "slam" words at key moments
type Slam = { t: number; text: string; color: string };
const SLAMS: Slam[] = [
  { t: at("T01", "مؤتمته") - 2, text: "مؤتمتة 🤖", color: L.acc },
  { t: at("T02", "بعشرين") - 2, text: "$20", color: L.acc },
  { t: at("T04", "اربع") - 2, text: "٤ وكلاء", color: L.ink },
  { t: at("T05", "ببلاش") - 2, text: "ببلاش", color: L.ok },
  { t: at("T06", "ست") - 2, text: "$6", color: "#A78BFA" },
  { t: at("T09", "ببلاش") - 2, text: "ببلاش", color: L.ok },
  { t: at("T11", "برودوس") - 2, text: "/produce", color: L.acc },
];
const SlamLayer: React.FC<{ f: number }> = ({ f }) => (
  <>
    {SLAMS.map((s, k) => {
      const l = f - s.t;
      if (l < 0 || l > 34) return null;
      const inP = interpolate(l, [0, 7], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
      const out = interpolate(l, [24, 34], [0, 1], clamp);
      return (
        <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ padding: "10px 60px 30px", borderRadius: 40, background: s.color, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 150, direction: s.text.startsWith("$") || s.text.startsWith("/") ? "ltr" : "rtl", boxShadow: "0 30px 90px rgba(0,0,0,0.35)", scale: String((2.6 - 1.6 * inP) * (1 - out * 0.3)), rotate: `${(1 - inP) * -12 + out * 8}deg`, opacity: inP * (1 - out), translate: `0px ${out * -260}px` }}>
            {s.text}
          </div>
        </div>
      );
    })}
  </>
);
const shakeAt = (f: number) => {
  let a = 0;
  SLAMS.forEach((s) => {
    const l = f - s.t - 6;
    if (l >= 0 && l < 14) a = Math.max(a, 1 - l / 14);
  });
  return [Math.sin(f * 2.7) * 16 * a, Math.cos(f * 3.1) * 12 * a];
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number };
/** World layer: camera that zooms to points on the phone/cards. */
const World: React.FC<{ f: number; cam: K[]; children: React.ReactNode }> = ({ f, cam, children }) => {
  const [cx, cy, z] = camAt(f, cam);
  const [sx, sy] = shakeAt(f);
  return <AbsoluteFill style={{ transformOrigin: "0 0", transform: `translate(${540 - cx * z + sx}px, ${820 - cy * z + sy}px) scale(${z})` }}>{children}</AbsoluteFill>;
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
    const price = pop(f, at("T01", "تكلف") - 2, 30, 240, 10);
    return (
      <World f={f} cam={[[start("T01"), 540, 900, 0.9], [end("T01"), 540, 820, 1.02]]}>
        <Phone x={540} p={ph} tilt={interpolate(l, [0, d], [-3, 2], clamp)}>
          <SessionTop />
          <div style={{ position: "absolute", top: 180, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 16 }}>
            <Bubble p={pop(f, start("T01") + 6, 30, 220, 13)} text="/produce" mono />
            <div>
              <ClaudeMark />
              <WorkLog
                f={f}
                steps={[
                  { t: at("T01", "فكره") - 3, text: "idea      backlog.md" },
                  { t: at("T01", "وسكربت") - 3, text: "script    brief.md" },
                  { t: at("T01", "وصوت") - 3, text: "voice     vo/*.mp3" },
                  { t: at("T01", "وموشن") - 3, text: "motion    video.mp4" },
                  { t: at("T01", "ونشر") - 3, text: "publish   TikTok · YouTube" },
                ]}
              />
            </div>
          </div>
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
              بكم تكلّف؟ $
            </div>
          </div>
        )}
      </World>
    );
  },
  // step 1: the plan
  T02: ({ f }) => {
    const c0 = at("T02", "برو") - 4;
    const x = slideX(f, c0);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    const sel = f >= at("T02", "برو") ? 1 : -1;
    const rows: [string, string, string][] = [
      ["Free", "", ""],
      ["Pro", "$20 / شهر", "فيه Claude Code ✓"],
      ["Max", "", ""],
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
            { t: c0, img: "claude-pro", url: "claude.com/pricing", mark: "ok", note: "$20 / شهر", w: 400 },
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
    const remT = at("T05", "وريموشن") - 4;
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
            { t: nodeT, img: "node-home", url: "nodejs.org", note: "مجاني · جاهز", mark: "ok", w: 400 },
            { t: remT, img: "remotion-free", url: "remotion.dev/license", note: "مجاني", mark: "ok", w: 440 },
          ]}
        />
      </World>
    );
  },
  // step 4: voice — pricing
  T06: ({ f }) => {
    const c0 = at("T06", "لابز") - 4;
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
            { t: c0, img: "eleven-starter", url: "elevenlabs.io/pricing", mark: "ok", note: "من $6 / شهر", w: 380 },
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
        {f >= at("T07", "الشات") - 4 && (
          <div style={{ position: "absolute", left: 40, top: 1160, scale: String(pop(f, at("T07", "الشات") - 4, 30, 240, 11)) }}>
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
  // connector pricing: both start free
  T09: ({ f }) => {
    const c0 = start("T09") + 4;
    const x = slideX(f, c0);
    const s = interpolate(x, [300, 540], [0.88, 1], clamp);
    return (
      <World f={f} cam={[[start("T09"), 540, 820, 1]]}>
        <Phone x={x} s={s}>
          <AppTop title="Settings" sub="Connectors" />
          <div style={{ position: "absolute", top: 190, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 14, direction: "ltr" }}>
            {["Metricool", "vidIQ"].map((n) => (
              <div key={n} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 18, background: "#fff", border: `2px solid ${L.ok}` }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: "#F1EEE8", display: "grid", placeItems: "center" }}>
                  <Ic n="plug" size={28} color={L.ok} />
                </div>
                <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>{n}</div>
                <div style={{ padding: "8px 16px", borderRadius: 12, background: L.ok, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 19 }}>✓ Free</div>
              </div>
            ))}
          </div>
        </Phone>
        <CardStack
          f={f}
          items={[
            { t: c0, img: "metricool-free", url: "metricool.com/pricing", mark: "ok", note: "مجاني", w: 420 },
            { t: at("T09", "كيو") - 4, img: "vidiq-free", url: "vidiq.com/pricing", mark: "ok", note: "مجاني", w: 420 },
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
    const cmd = "/produce فكرتك هنا";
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
                  📄 <b>السكربت جاهز:</b> هوك + ٦ مشاهد + ختام
                </div>
              </div>
            )}
            {f >= tImgs && (
              <div style={{ display: "flex", gap: 8, direction: "ltr" }}>
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} style={{ width: 118, height: 210, borderRadius: 10, background: ["linear-gradient(160deg,#FDE68A,#F59E0B)", "linear-gradient(160deg,#BFDBFE,#3B82F6)", "linear-gradient(160deg,#BBF7D0,#16A34A)", "linear-gradient(160deg,#FBCFE8,#DB2777)"][k], display: "grid", placeItems: "center", scale: String(pop(f, tImgs + k * 4, 30, 240, 12)) }}>
                    <Ic n={["bulb", "film", "mic", "send"][k]} size={52} color="#fff" />
                  </div>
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
              const t = start("T13") + 8 + k * 7 + cue.length * 0;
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
    const tips: [number, string, string, string][] = [
      [at("T14", "الباقات") - 6, "warn", "الباقات المجانية تخلص بسرعة", "إذا كثّرت نشر… خل عينك على رصيدك"],
      [at("T14", "نشر", 1) - 6, "eye", "شوف الفيديو بنفسك قبل النشر", "النشر بموافقتك، مو تلقائي"],
    ];
    return (
      <World f={f} cam={[[start("T14"), 540, 820, 1], [end("T14"), 540, 820, 1.04]]}>
        <div dir="rtl" style={{ position: "absolute", top: 300, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 30 }}>
          {tips.map(([t, ic, t1, t2], k) => {
            const p = pop(f, t, 30, 200, 13);
            const hot = k === 1 && f >= t;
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
      <div style={{ fontSize: 88, lineHeight: 1.2 }}>تعال نسوي قناة</div>
      <div style={{ fontSize: 88, lineHeight: 1.2, color: L.acc }}>مؤتمتة بالكامل</div>
      <div style={{ fontSize: 50, lineHeight: 1.4, color: L.ink2, marginTop: 6 }}>تيك توك + يوتيوب… من جوالك</div>
      <div style={{ display: "inline-block", marginTop: 26, padding: "10px 44px 22px", borderRadius: 24, background: L.ink, color: "#fff", fontSize: 58, rotate: "-3deg" }}>وبكم تكلّف؟ 💸</div>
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
        ["$26", 110, 1000],
        ["بالشهر", 800, 1120],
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
  const kind = KIND[sc.id];
  const prevKind = idx > 0 ? KIND[claudeGuideTimeline.scenes[idx - 1].id] : kind;
  const iris = prevKind !== kind ? interpolate(l, [0, 18], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 1;
  const dark = DARK[kind];
  const dir = idx % 2 ? -1 : 1;
  return (
    <AbsoluteFill style={{ background: L.bg, fontFamily: SANS, color: L.ink }}>
      {iris < 1 && <Bg kind={prevKind} f={f} />}
      <AbsoluteFill style={{ clipPath: iris < 1 ? `circle(${iris * 1500}px at 540px 820px)` : undefined }}>
        <Bg kind={kind} f={f} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 5], [0, 1], clamp), translate: `${swipe * 220 * dir}px 0px`, filter: swipe > 0.03 ? `blur(${swipe * 12}px)` : undefined }}>
        <SceneCtx.Provider value={{ l, idx }}>
          <C f={f} l={l} d={d} />
        </SceneCtx.Provider>
      </AbsoluteFill>
      <SlamLayer f={f} />
      <Header f={f} dark={dark} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1440, height: 480, background: dark ? "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 30%)" : `linear-gradient(180deg, rgba(244,240,232,0) 0%, rgba(244,240,232,0.92) 25%)` }} />
      <Captions f={f} top={1500} dark={dark} />
      <div style={{ position: "absolute", top: 1810, left: 80, right: 80, height: 12, borderRadius: 6, background: L.line, direction: "ltr" }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", borderRadius: 6, background: L.acc }} />
      </div>

      <Voices timeline={claudeGuideTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={claudeGuideTimeline} src="audio/claudeguide/music/calm.mp3" />
      {claudeGuideTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="pop" at={2} />
      {SLAMS.map((x, k) => (
        <Sfx key={`sl${k}`} name="impact" at={x.t + 4} gain={0.5} />
      ))}
      {["فكره", "وسكربت", "وصوت", "وموشن", "ونشر"].map((w) => (
        <Sfx key={w} name="pop" at={at("T01", w) - 3} gain={0.6} />
      ))}
      <Sfx name="ding" at={at("T01", "تكلف") - 2} />
      <Sfx name="swish" at={at("T02", "برو") - 4} />
      <Sfx name="check" at={at("T02", "برو") + 8} />
      <Sfx name="tick" at={at("T03", "لتبويب") + 4} />
      <Sfx name="tick" at={at("T03", "قيت") + 4} />
      <Sfx name="tick" at={at("T03", "المستودع") + 6} />
      <Sfx name="type" at={at("T04", "تكتب") - 2} />
      <Sfx name="type" at={at("T04", "مهارات")} />
      <Sfx name="type" at={at("T04", "وكلاء")} />
      <Sfx name="enter" at={start("T05")} />
      <Sfx name="check" at={at("T05", "ونود") - 4} />
      <Sfx name="check" at={at("T05", "وريموشن") - 4} />
      <Sfx name="swish" at={at("T06", "لابز") - 4} />
      <Sfx name="check" at={at("T06", "ست") + 8} />
      <Sfx name="tick" at={start("T07") + 14} />
      <Sfx name="type" at={at("T07", "اعدادات")} />
      <Sfx name="check" at={at("T07", "الشبكه") + 10} />
      <Sfx name="thud" at={at("T07", "الشات") - 4} gain={0.6} />
      <Sfx name="check" at={at("T08", "ميتريكول") + 18} />
      <Sfx name="check" at={at("T08", "كيو") + 18} />
      <Sfx name="enter" at={at("T08", "سلاش") - 2} />
      <Sfx name="swish" at={start("T09") + 4} />
      <Sfx name="swish" at={at("T09", "كيو") - 4} />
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
      <Sfx name="impact" at={at("T13", "وعشرين") - 4} />
      <Sfx name="thud" at={at("T14", "الباقات") - 6} gain={0.6} />
      <Sfx name="impact" at={at("T14", "نشر", 1) - 6} />
      <Sfx name="riser" at={at("T15", "وتابع") - 16} />
      <Sfx name="pop" at={at("T15", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ClaudeGuideThumb: React.FC = () => <Cover />;
