import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/duet-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «Claude Duet» explainer (Anthropic's proactive agent, out of research preview 2026-12-10).
 * New light 'Duet' template drawn from the product's icon: warm cream paper (#FAFAF8), the orange
 * organic blob (#D97757) and the black hand-drawn loop line (#141413) — the loop draws itself across
 * every cut, blobs breathe behind the hero objects, cards are white paper with soft shadows.
 * Facts: claude.com/duet, claude.com/resources/articles/claude-duet and …/claude-duet-waitlist-lifted (read 2026-12-16).
 */
export const duetTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(duetTimeline, "audio/duet");

const D = {
  bg: "#F4F1E8",
  paper: "#FFFFFF",
  cream: "#FAFAF8",
  ink: "#141413",
  ink2: "#55534C",
  muted: "#A29F95",
  line: "#E4E0D4",
  orange: "#D97757",
  soft: "#F2D4C6",
  olive: "#788C5D",
  blue: "#6A9BCC",
};
const LAT = "'Inter Display', 'Inter', system-ui, sans-serif";
const smooth = (x: number) => x * x * (3 - 2 * x);
const outC = (x: number) => 1 - Math.pow(1 - x, 3);
const prog = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

// ------------------------------------------------------------ signature shapes
/** Organic blob like the icon's orange shape; breathes with time. */
const blobPath = (R: number, t: number, seed = 0) => {
  const pts: string[] = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = R * (1 + 0.055 * Math.sin(3 * a + t + seed) + 0.035 * Math.sin(5 * a - t * 1.3 + seed * 2) + 0.025 * Math.cos(2 * a + t * 0.7));
    pts.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.97).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
};
const Blob: React.FC<{ size: number; f: number; color?: string; seed?: number; style?: React.CSSProperties; p?: number }> = ({ size, f, color = D.orange, seed = 0, style, p = 1 }) => (
  <svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{ position: "absolute", overflow: "visible", ...style }}>
    <path d={blobPath((size / 2) * 0.92 * p, f / 22, seed)} fill={color} />
  </svg>
);
/** Hand-drawn loop line (prolate cycloid) — the icon's black curl. */
const loopPath = (w: number, h: number, loops: number) => {
  const pts: string[] = [];
  const T = loops * Math.PI * 2 + Math.PI;
  const r = w / (T + 1.2);
  const d = h * 0.5;
  for (let i = 0; i <= 260; i++) {
    const t = (i / 260) * T;
    const x = r * t + d * 0.9 * Math.sin(t);
    const y = h * 0.55 - d * Math.cos(t) * (0.75 + 0.25 * Math.sin(t * 0.37));
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join("L")}`;
};
const Loop: React.FC<{ w: number; h: number; loops?: number; p: number; width?: number; color?: string; style?: React.CSSProperties; flip?: boolean }> = ({ w, h, loops = 2, p, width = 12, color = D.ink, style, flip = true }) => (
  <svg width={w} height={h * 1.2} viewBox={`-10 -10 ${w + 20} ${h * 1.2 + 20}`} style={{ position: "absolute", overflow: "visible", scale: flip ? "-1 1" : undefined, ...style }}>
    <path d={loopPath(w, h, loops)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);
const DuetIcon: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <Img src={staticFile("duet/duet-icon.svg")} style={{ width: size, height: size, filter: "drop-shadow(0 18px 30px rgba(60,40,20,0.18))", ...style }} />
);

// ------------------------------------------------------------ icons (24-grid line icons)
const ICON: Record<string, string[]> = {
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  sparkle: ["M12 3v4", "M12 17v4", "M3 12h4", "M17 12h4", "M6 6l2.5 2.5", "M15.5 15.5L18 18", "M6 18l2.5-2.5", "M15.5 8.5L18 6"],
  arrow: ["M20 12H4", "M10 6l-6 6 6 6"],
  sun: ["M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8z", "M12 2v2", "M12 20v2", "M4.9 4.9l1.4 1.4", "M17.7 17.7l1.4 1.4", "M2 12h2", "M20 12h2", "M4.9 19.1l1.4-1.4", "M17.7 6.3l1.4-1.4"],
  flag: ["M5 21V4", "M5 4h11l-2 4 2 4H5"],
  zap: ["M13 2L4 14h7l-1 8 9-12h-7z"],
  calendar: ["M4 6h16v15H4z", "M4 10h16", "M8 3v5", "M16 3v5"],
  cloud: ["M7 18a5 5 0 1 1 1.2-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8z"],
  globe: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M3 12h18", "M12 3c3 3.2 3 14.8 0 18", "M12 3c-3 3.2-3 14.8 0 18"],
  lock: ["M6 11h12v10H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  phone: ["M7 2h10v20H7z", "M11 18h2"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  brain: ["M9 4a3 3 0 0 0-3 3a3 3 0 0 0-2 5a3 3 0 0 0 2 5a3 3 0 0 0 6 1V6a3 3 0 0 0-3-2z", "M15 4a3 3 0 0 1 3 3a3 3 0 0 1 2 5a3 3 0 0 1-2 5a3 3 0 0 1-6 1"],
  plug: ["M9 2v6", "M15 2v6", "M6 8h12v4a6 6 0 0 1-12 0z", "M12 18v4"],
  slides: ["M3 4h18v12H3z", "M12 16v4", "M8 20h8", "M7 12l3-3 2 2 4-4"],
  card: ["M3 6h18v12H3z", "M3 10h18", "M7 15h4"],
  trash: ["M4 7h16", "M9 7V4h6v3", "M6 7l1 14h10l1-14"],
  key: ["M15 3a6 6 0 1 0 0 12a6 6 0 0 0 0-12z", "M10.5 13.5L3 21", "M6 18l2 2"],
  alert: ["M12 3l10 18H2z", "M12 10v5", "M12 18v.5"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  laptop: ["M4 5h16v11H4z", "M2 19h20"],
  bookmark: ["M6 3h12v18l-6-4-6 4z"],
  cursor: ["M5 3l14 7-6 2-2 6z"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  msg: ["M4 5h16v11H9l-5 4z"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number; fill?: string }> = ({ n, size = 32, color = D.ink, w = 2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ building blocks
const Paper: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; on?: boolean }> = ({ children, style, on }) => (
  <div style={{ background: D.paper, borderRadius: 40, border: `2px solid ${on ? D.orange : D.line}`, boxShadow: on ? "0 30px 70px rgba(217,119,87,0.28)" : "0 24px 60px rgba(60,45,25,0.12)", boxSizing: "border-box", ...style }}>{children}</div>
);
const Kinetic: React.FC<{ text: string; f: number; t: number; size?: number; color?: string; top: number; hot?: string; ring?: boolean }> = ({ text, f, t, size = 110, color = D.ink, top, hot, ring }) => (
  <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.26em", fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.18, color }}>
    {text.split(" ").map((w, i) => {
      const p = spring({ frame: f - t - i * 4, fps: 30, config: { damping: 14, stiffness: 160, mass: 0.7 } });
      const isHot = hot && w.includes(hot);
      const rp = prog(f, t + i * 4 + 8, t + i * 4 + 24);
      return (
        <span key={i} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 60}px`, filter: p < 0.95 ? `blur(${(1 - p) * 12}px)` : undefined, color: isHot ? D.orange : color, unicodeBidi: "isolate" }}>
          {w}
          {isHot && ring && (
            <svg viewBox="0 0 100 60" preserveAspectRatio="none" style={{ position: "absolute", left: "-18%", top: "-8%", width: "136%", height: "130%", overflow: "visible" }}>
              <path d="M8 34 C 6 10, 70 2, 92 22 C 104 36, 70 58, 40 56 C 14 54, 2 40, 14 24" fill="none" stroke={D.ink} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rp} vectorEffect="non-scaling-stroke" />
            </svg>
          )}
        </span>
      );
    })}
  </div>
);
const Cam: React.FC<{ l: number; d: number; children: React.ReactNode; from?: number; to?: number }> = ({ l, d, children, from = 1.05, to = 1 }) => {
  const t = smooth(Math.min(1, l / Math.max(1, d)));
  return <AbsoluteFill style={{ scale: String(from + (to - from) * t), transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>;
};
const Pill: React.FC<{ text: string; p: number; color?: string; solid?: boolean; size?: number; icon?: string; ltr?: boolean }> = ({ text, p, color = D.orange, solid, size = 44, icon, ltr }) => (
  <div dir={ltr ? "ltr" : "rtl"} style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "10px 30px 16px", borderRadius: 60, border: `2.5px solid ${color}`, background: solid ? color : D.paper, fontFamily: ltr ? LAT : SANS, fontWeight: 700, fontSize: size, color: solid ? D.cream : D.ink, scale: String(p), opacity: Math.min(1, p * 1.5), whiteSpace: "nowrap", boxShadow: "0 12px 30px rgba(60,45,25,0.10)" }}>
    {icon && <Ic n={icon} size={size * 0.9} color={solid ? D.cream : color} w={2.2} />}
    {text}
  </div>
);
const Check: React.FC<{ p: number; size?: number }> = ({ p, size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: size, background: p > 0.5 ? D.orange : "transparent", border: `3px solid ${p > 0.5 ? D.orange : D.line}`, display: "grid", placeItems: "center", scale: String(0.7 + 0.3 * p) }}>
    {p > 0.5 && <Ic n="check" size={size * 0.62} color={D.cream} w={3} />}
  </div>
);
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

// ------------------------------------------------------------ backdrop, header, captions
const Backdrop: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(20,20,19,0.07) 1.6px, transparent 1.6px)", backgroundSize: "40px 40px", backgroundPosition: `0px ${(f * 0.3) % 40}px` }} />
    <Blob size={900} f={f} color={D.soft} seed={1} style={{ left: -520 + Math.sin(f / 90) * 40, top: -380 }} />
    <Blob size={760} f={f} color={D.soft} seed={3} style={{ right: -480 + Math.cos(f / 80) * 40, top: 1500 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 60%)" }} />
  </AbsoluteFill>
);
const CHAP: Record<string, [number, string]> = { H1: [1, "جديد من Anthropic"], H2: [1, "جديد من Anthropic"], S1: [2, "وش الفرق؟"], S2: [3, "وش يسوي؟"], S3: [3, "وش يسوي؟"], S4: [3, "وش يسوي؟"], S5: [3, "وش يسوي؟"], S6: [4, "الأمان"], S7: [5, "لمين؟"], S8: [5, "للأمانة"], S9: [5, "دبّرها"] };
const Header: React.FC<{ f: number; id: string }> = ({ f, id }) => {
  const [cur, t] = CHAP[id];
  const p = pop(f, start(id) + 2, 30, 200, 14);
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
      <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 8px 10px", borderRadius: 40, background: D.paper, border: `1.5px solid ${D.line}`, boxShadow: "0 10px 24px rgba(60,45,25,0.08)" }}>
        <DuetIcon size={50} style={{ filter: "none" }} />
        <span style={{ fontFamily: LAT, fontWeight: 600, fontSize: 34, color: D.ink }}>Claude Duet</span>
        <span style={{ width: 2, height: 30, background: D.line }} />
        <span dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: D.orange, opacity: Math.min(1, p * 1.4) }}>{t}</span>
      </div>
      <div style={{ display: "flex", gap: 10, direction: "rtl" }}>
        {[1, 2, 3, 4, 5].map((k) => (
          <div key={k} style={{ width: k === cur ? 80 : 40, height: 8, borderRadius: 4, background: k < cur ? D.ink2 : k === cur ? D.orange : D.line }} />
        ))}
      </div>
    </div>
  );
};
const ALL: Word[] = duetTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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
const SHOW: Record<string, string> = { كلود: "Claude", دويت: "Duet" };
const Captions: React.FC<{ f: number }> = ({ f }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 30) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1570, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.28em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 62, lineHeight: 1.4 }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        const txt = (w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:؟…]+$/, "");
        const shown = SHOW[txt.replace(/^و/, "")] ? (txt.startsWith("و") && !SHOW[txt] ? "و" : "") + SHOW[txt.replace(/^و/, "")] : txt;
        return (
          <span key={`${idx}-${i}`} style={{ display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? D.cream : D.ink, background: active ? D.orange : "transparent", borderRadius: 18, padding: "0 14px 8px", unicodeBidi: "isolate", fontFamily: SHOW[txt.replace(/^و/, "")] ? LAT : SANS }}>
            {shown}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number };
const Phone: React.FC<{ children: React.ReactNode; dark?: number; style?: React.CSSProperties }> = ({ children, dark = 0, style }) => (
  <div style={{ position: "absolute", width: 500, height: 900, borderRadius: 80, background: D.ink, padding: 16, boxSizing: "border-box", boxShadow: "0 40px 90px rgba(40,30,20,0.30)", ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 66, background: D.cream, overflow: "hidden" }}>
      {children}
      <div style={{ position: "absolute", top: 18, left: "50%", width: 130, height: 36, marginLeft: -65, borderRadius: 20, background: D.ink }} />
      {dark > 0 && <AbsoluteFill style={{ background: `rgba(20,20,19,${0.9 * dark})` }} />}
    </div>
  </div>
);
const Notif: React.FC<{ p: number; title: string; body: string; top?: number }> = ({ p, title, body, top = 90 }) => (
  <div style={{ position: "absolute", top, left: 18, right: 18, translate: `0px ${(1 - p) * -160}px`, opacity: Math.min(1, p * 1.5) }}>
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start", background: "rgba(255,255,255,0.96)", borderRadius: 30, padding: "18px 20px", boxShadow: "0 18px 40px rgba(40,30,20,0.18)", border: `1.5px solid ${D.line}` }}>
      <DuetIcon size={64} style={{ filter: "none", flex: "none" }} />
      <div dir="rtl" style={{ flex: 1 }}>
        <div dir="ltr" style={{ fontFamily: LAT, fontWeight: 700, fontSize: 24, color: D.ink, textAlign: "right" }}>Claude Duet</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: D.ink2, lineHeight: 1.35 }}>{body}</div>
      </div>
    </div>
  </div>
);

const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d }) => {
    const t0 = start("H1") + 2;
    const tn = at("H1", "يرسل") - 2;
    const tq = at("H1", "قبل") - 2;
    const n = pop(f, tn, 30, 170, 14);
    const cursor = Math.floor(f / 12) % 2 === 0;
    return (
      <Cam l={l} d={d} from={1.1} to={1}>
        <Kinetic text="كلود صار يرسل لك أول" f={f} t={t0} size={92} top={270} hot="أول" ring />
        <Blob size={760} f={f} seed={2} p={pop(f, t0 + 4, 30, 120, 16)} style={{ left: 160, top: 560 }} />
        <Loop w={980} h={170} loops={3} p={prog(f, t0 + 6, tn + 20)} style={{ left: 50, top: 1160 }} />
        <Phone style={{ left: 290, top: 470, scale: String(0.94 + 0.06 * pop(f, t0, 30, 160, 15)) }}>
          <div style={{ position: "absolute", top: 210, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontWeight: 600, fontSize: 120, color: D.ink }}>8:02</div>
          <div style={{ position: "absolute", top: 350, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, color: D.ink2 }}>الخميس</div>
          <Notif p={n} title="Claude Duet" body="صباح الخير! جهّزت لك موجز اليوم: ٣ أشياء تحتاجك" top={430} />
          <div style={{ position: "absolute", left: 26, right: 26, bottom: 46, height: 76, borderRadius: 40, border: `2px solid ${D.line}`, background: D.paper, display: "flex", alignItems: "center", padding: "0 26px", direction: "rtl", opacity: prog(f, tq - 6, tq + 4) }}>
            <span style={{ width: 3, height: 36, background: D.orange, opacity: cursor ? 1 : 0 }} />
            <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: D.muted, marginRight: 10 }}>ما كتبت شي…</span>
          </div>
        </Phone>
      </Cam>
    );
  },
  H2: ({ f, l, d }) => {
    const t0 = start("H2") + 2;
    const ti = pop(f, t0, 30, 200, 11);
    const tr = at("H2", "رسميا") - 4;
    return (
      <Cam l={l} d={d} from={1} to={1.06}>
        <Blob size={620} f={f} seed={5} p={pop(f, t0, 30, 140, 14)} color={D.soft} style={{ left: 230, top: 300 }} />
        <div style={{ position: "absolute", top: 370, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(ti), rotate: `${(1 - ti) * -18}deg` }}>
          <DuetIcon size={420} />
        </div>
        <div dir="ltr" style={{ position: "absolute", top: 860, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontWeight: 700, fontSize: 140, color: D.ink, letterSpacing: -3, opacity: prog(f, at("H2", "كلود") - 4, at("H2", "كلود") + 6), translate: `0px ${(1 - outC(prog(f, at("H2", "كلود") - 4, at("H2", "كلود") + 10))) * 40}px` }}>
          Claude <span style={{ color: D.orange }}>Duet</span>
        </div>
        <Loop w={640} h={90} loops={2} p={prog(f, at("H2", "دويت"), at("H2", "دويت") + 22)} width={9} style={{ left: 220, top: 1050 }} />
        <div style={{ position: "absolute", top: 1220, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill text="طلع رسمياً · ١٠ ديسمبر ٢٠٢٦" icon="sparkle" p={pop(f, tr, 30, 220, 12)} size={46} />
        </div>
      </Cam>
    );
  },
  S1: ({ f, l, d }) => {
    const ta = start("S1") + 4;
    const tb = at("S1", "دويت") - 4;
    const b = pop(f, tb, 30, 190, 13);
    const dim = prog(f, tb, tb + 10);
    const Row: React.FC<{ from: React.ReactNode; to: React.ReactNode; p: number; color: string }> = ({ from, to, p, color }) => (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, direction: "rtl" }}>
        {from}
        <div style={{ position: "relative", width: 260, height: 20 }}>
          <div style={{ position: "absolute", right: 0, top: 8, height: 6, width: `${p * 100}%`, borderRadius: 3, background: color }} />
          <div style={{ position: "absolute", left: -6, top: -12, opacity: p > 0.9 ? 1 : 0 }}>
            <Ic n="arrow" size={44} color={color} w={3} />
          </div>
        </div>
        {to}
      </div>
    );
    const Av: React.FC<{ kind: "user" | "duet" | "chat" }> = ({ kind }) =>
      kind === "duet" ? (
        <DuetIcon size={130} style={{ filter: "none" }} />
      ) : (
        <div style={{ width: 130, height: 130, borderRadius: 40, background: kind === "user" ? D.bg : D.ink, display: "grid", placeItems: "center", border: `2px solid ${D.line}` }}>
          <Ic n={kind === "user" ? "user" : "msg"} size={70} color={kind === "user" ? D.ink : D.cream} w={2} />
        </div>
      );
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 300, left: 70, right: 70, opacity: 1 - dim * 0.55, scale: String(pop(f, ta, 30, 180, 14) * (1 - 0.06 * dim)) }}>
          <Paper style={{ padding: "40px 40px 46px" }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.ink2, marginBottom: 30 }}>كلود العادي</div>
            <Row from={<Av kind="user" />} to={<Av kind="chat" />} p={prog(f, ta + 8, ta + 26)} color={D.ink2} />
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink, marginTop: 30, textAlign: "center" }}>أنت تفتح وتسأل</div>
          </Paper>
        </div>
        <div style={{ position: "absolute", top: 820, left: 70, right: 70, scale: String(b), opacity: Math.min(1, b * 1.4) }}>
          <Paper on style={{ padding: "40px 40px 46px" }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.orange, marginBottom: 30 }}>دويت</div>
            <Row from={<Av kind="duet" />} to={<Av kind="user" />} p={prog(f, tb + 8, tb + 26)} color={D.orange} />
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink, marginTop: 30, textAlign: "center" }}>
              <span style={{ color: D.orange }}>هو</span> اللي يبدأ
            </div>
          </Paper>
        </div>
      </Cam>
    );
  },
  S2: ({ f, l, d }) => {
    const t0 = start("S2") + 4;
    const rows: [string, string, string][] = [["أولوياتك", "flag", "أولويات اليوم"], ["القرارات", "zap", "قرارات سريعة تحتاجك"], ["تجهيز", "calendar", "تجهيز لكل اجتماع"]];
    return (
      <Cam l={l} d={d}>
        <Blob size={300} f={f} seed={7} p={pop(f, t0, 30, 140, 14)} style={{ left: 760, top: 250 }} />
        <div style={{ position: "absolute", top: 330, left: 70, right: 70, scale: String(pop(f, t0, 30, 180, 14)) }}>
          <Paper style={{ padding: "44px 46px" }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 22, marginBottom: 34 }}>
              <div style={{ width: 96, height: 96, borderRadius: 30, background: D.soft, display: "grid", placeItems: "center" }}>
                <Ic n="sun" size={58} color={D.orange} w={2.2} />
              </div>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: D.ink }}>موجز الصباح</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: D.muted }}>يوصلك كل يوم · قبل ما تفتح شي</div>
              </div>
            </div>
            {rows.map(([cue, ic, lb], k) => {
              const t = at("S2", cue) - 4;
              const p = pop(f, t, 30, 220, 14);
              return (
                <div key={cue} dir="rtl" style={{ display: "flex", alignItems: "center", gap: 24, padding: "26px 0", borderTop: `2px solid ${D.line}`, opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * -80}px 0px` }}>
                  <Ic n={ic} size={56} color={D.ink} w={2} />
                  <div style={{ flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink }}>{lb}</div>
                  <Check p={prog(f, t + 10, t + 16)} />
                </div>
              );
            })}
          </Paper>
        </div>
      </Cam>
    );
  },
  S3: ({ f, l, d }) => {
    const t0 = start("S3") + 4;
    const tg = at("S3", "هدف") - 4;
    const tl = at("S3", "تقفل") - 4;
    const tk = at("S3", "يكمل") - 2;
    const work = prog(f, tg, end("S3") - 10);
    const cx = 260 + 260 * Math.sin(f / 9);
    const cy = 200 + 70 * Math.cos(f / 13);
    const ph = pop(f, tg - 4, 30, 200, 14);
    return (
      <Cam l={l} d={d}>
        <Blob size={820} f={f} seed={4} color={D.soft} p={pop(f, t0, 30, 140, 14)} style={{ left: 130, top: 360 }} />
        <div style={{ position: "absolute", left: 210, top: 520, width: 660, scale: String(pop(f, t0 + 6, 30, 180, 14)) }}>
          <Paper style={{ borderRadius: 26, overflow: "hidden", padding: 0 }}>
            <div style={{ display: "flex", gap: 10, padding: "16px 20px", background: D.bg, borderBottom: `2px solid ${D.line}`, direction: "ltr", alignItems: "center" }}>
              {[0, 1, 2].map((k) => (
                <div key={k} style={{ width: 16, height: 16, borderRadius: 8, background: D.line }} />
              ))}
              <div style={{ marginLeft: 14, flex: 1, height: 30, borderRadius: 15, background: D.paper, border: `1.5px solid ${D.line}` }} />
            </div>
            <div style={{ position: "relative", height: 340, padding: 30, boxSizing: "border-box" }}>
              {[0, 1, 2, 3].map((k) => (
                <div key={k} style={{ height: 26, width: `${[80, 62, 90, 50][k]}%`, borderRadius: 13, background: k === 1 ? D.soft : D.bg, marginBottom: 22 }} />
              ))}
              <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, height: 16, borderRadius: 8, background: D.bg }}>
                <div style={{ width: `${work * 100}%`, height: "100%", borderRadius: 8, background: D.orange }} />
              </div>
              <div style={{ position: "absolute", left: cx, top: cy }}>
                <Ic n="cursor" size={50} color={D.ink} fill={D.paper} w={1.6} />
              </div>
            </div>
          </Paper>
        </div>
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill text="كمبيوتره الخاص · في السحابة" icon="cloud" p={pop(f, t0 + 4, 30, 220, 12)} size={46} />
        </div>
        <div style={{ position: "absolute", left: 120, top: 1040, display: "flex", alignItems: "center", gap: 26, scale: String(ph), opacity: Math.min(1, ph * 1.4), direction: "rtl" }}>
          <div style={{ position: "relative", width: 120, height: 200, borderRadius: 28, background: f >= tl ? D.ink : D.paper, border: `5px solid ${D.ink}`, display: "grid", placeItems: "center" }}>
            {f >= tl && <Ic n="lock" size={56} color={D.cream} w={2.2} />}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink, width: 640 }}>
            {f < tl ? "تعطيه هدف…" : f < tk ? "قفلت الجوال… وهو يشتغل" : "خلص ✓"}
          </div>
        </div>
      </Cam>
    );
  },
  S4: ({ f, l, d }) => {
    const chips: [string, string, string][] = [["ذاكرتك", "brain", "ذاكرتك"], ["مهاراتك", "sparkle", "مهاراتك"], ["ادواتك", "plug", "أدواتك"]];
    const tn = at("S4", "خمستعشر") - 6;
    const n = 15000 * outC(prog(f, tn, tn + 26));
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 320, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink2 }}>من حساب كلود نفسه</div>
        <div dir="rtl" style={{ position: "absolute", top: 420, left: 50, right: 50, display: "flex", justifyContent: "center", gap: 24 }}>
          {chips.map(([cue, ic, lb]) => (
            <Pill key={cue} text={lb} icon={ic} p={pop(f, at("S4", cue) - 4, 30, 220, 12)} size={46} />
          ))}
        </div>
        <Blob size={640} f={f} seed={9} p={pop(f, tn - 6, 30, 140, 14)} style={{ left: 220, top: 640 }} />
        {Array.from({ length: 14 }).map((_, k) => {
          const a = (k / 14) * Math.PI * 2 + f / 50;
          const r = 380 + 30 * Math.sin(k * 1.7);
          const p = pop(f, tn + k * 2, 30, 200, 13);
          const icons = ["calendar", "msg", "card", "globe", "slides", "key", "flag"];
          return (
            <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 40, top: 960 + Math.sin(a) * r * 0.75 - 40, width: 80, height: 80, borderRadius: 24, background: D.paper, border: `2px solid ${D.line}`, display: "grid", placeItems: "center", scale: String(p), boxShadow: "0 10px 24px rgba(60,45,25,0.10)" }}>
              <Ic n={icons[k % icons.length]} size={40} color={k % 3 ? D.ink : D.orange} />
            </div>
          );
        })}
        <div dir="ltr" style={{ position: "absolute", top: 870, left: 0, right: 0, textAlign: "center", fontFamily: LAT, fontWeight: 700, fontSize: 150, color: D.cream, opacity: prog(f, tn - 2, tn + 6) }}>{fmt(n)}+</div>
        <div dir="rtl" style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: D.cream, opacity: prog(f, tn + 10, tn + 20) }}>أداة يرتبط فيها</div>
      </Cam>
    );
  },
  S5: ({ f, l, d }) => {
    const tasks: [string, string, string][] = [["موعد", "calendar", "يقترح موعد اجتماعك الجاي"], ["العرض", "slides", "يسوي العرض اللي أجّلته"], ["نموذج", "globe", "نموذج موقع من محضر اجتماع"]];
    return (
      <Cam l={l} d={d}>
        {tasks.map(([cue, ic, lb], k) => {
          const t = at("S5", cue) - 6;
          const p = pop(f, t, 30, 190, 13);
          const done = prog(f, t + 12, t + 34);
          return (
            <div key={cue} style={{ position: "absolute", top: 330 + k * 330, left: 70, right: 70, scale: String(p), opacity: Math.min(1, p * 1.4), rotate: `${[-2, 1.5, -1][k] * (1 - p * 0.6)}deg` }}>
              <Paper on={done >= 1} style={{ padding: "34px 40px", display: "flex", alignItems: "center", gap: 30, direction: "rtl" }}>
                <div style={{ width: 120, height: 120, borderRadius: 34, background: k === 1 ? D.soft : D.bg, display: "grid", placeItems: "center", flex: "none" }}>
                  <Ic n={ic} size={66} color={k === 1 ? D.orange : D.ink} w={2} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: D.ink, lineHeight: 1.25 }}>{lb}</div>
                  <div style={{ marginTop: 16, height: 12, borderRadius: 6, background: D.bg }}>
                    <div style={{ width: `${done * 100}%`, height: "100%", borderRadius: 6, background: D.orange }} />
                  </div>
                </div>
                <Check p={done >= 1 ? 1 : 0} />
              </Paper>
            </div>
          );
        })}
      </Cam>
    );
  },
  S6: ({ f, l, d }) => {
    const tp = at("S6", "الدفع") - 6;
    const td = at("S6", "الحذف") - 6;
    const tk = at("S6", "كلمات") - 6;
    const Ask: React.FC<{ t: number; ic: string; title: string; ok: number }> = ({ t, ic, title, ok }) => {
      const p = pop(f, t, 30, 200, 13);
      return (
        <div style={{ scale: String(p), opacity: Math.min(1, p * 1.4), marginBottom: 34 }}>
          <Paper on={ok > 0} style={{ padding: "30px 36px" }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <Ic n={ic} size={60} color={D.ink} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: D.ink }}>{title}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: ok > 0 ? D.orange : D.muted }}>{ok > 0 ? "وافقت ✓" : "ينتظر موافقتك"}</div>
              </div>
              <div style={{ display: "flex", gap: 14 }}>
                <div style={{ padding: "10px 26px 16px", borderRadius: 30, background: ok > 0 ? D.orange : D.ink, color: D.cream, fontFamily: SANS, fontWeight: 700, fontSize: 34, scale: String(1 - 0.12 * Math.sin(Math.PI * Math.min(1, ok * 2))) }}>موافقة</div>
                <div style={{ padding: "10px 26px 16px", borderRadius: 30, border: `2px solid ${D.line}`, color: D.ink2, fontFamily: SANS, fontWeight: 700, fontSize: 34 }}>رفض</div>
              </div>
            </div>
          </Paper>
        </div>
      );
    };
    const kp = pop(f, tk, 30, 200, 12);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 330, left: 60, right: 60 }}>
          <Ask t={tp} ic="card" title="دفع فاتورة" ok={prog(f, tp + 20, tp + 30)} />
          <Ask t={td} ic="trash" title="حذف ملفات قديمة" ok={0} />
        </div>
        <div style={{ position: "absolute", top: 1000, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, scale: String(kp), opacity: Math.min(1, kp * 1.4) }}>
          <Paper style={{ width: 620, padding: "26px 34px", display: "flex", alignItems: "center", gap: 24, direction: "ltr" }}>
            <div style={{ position: "relative" }}>
              <Ic n="eye" size={70} color={D.ink} w={1.8} />
              <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0 }}>
                <path d="M3 3L21 21" stroke={D.orange} strokeWidth={2.6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, tk + 8, tk + 18)} />
              </svg>
            </div>
            <div style={{ flex: 1, height: 70, borderRadius: 20, background: D.bg, display: "flex", alignItems: "center", padding: "0 24px", fontFamily: LAT, fontSize: 56, letterSpacing: 10, color: D.ink }}>••••••••</div>
          </Paper>
          <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, color: D.ink }}>ما يشوف كلمات مرورك</div>
        </div>
      </Cam>
    );
  },
  S7: ({ f, l, d }) => {
    const plans: [string, string][] = [["برو", "Pro"], ["ماكس", "Max"], ["الترا", "Ultra"], ["تيم", "Team"]];
    const dev: [string, string, string][] = [["الجوال", "phone", "الجوال"], ["الماك", "laptop", "الماك"], ["الويب", "globe", "الويب"]];
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 320, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 56, color: D.ink2 }}>متوفر لمشتركي</div>
        <div dir="ltr" style={{ position: "absolute", top: 430, left: 40, right: 40, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22 }}>
          {plans.map(([cue, lb], k) => (
            <Pill key={cue} text={lb} ltr solid={k % 2 === 0} p={pop(f, at("S7", cue) - 4, 30, 230, 11)} size={60} color={k % 2 ? D.ink : D.orange} />
          ))}
        </div>
        <div style={{ position: "absolute", top: 720, left: 70, right: 70, display: "flex", justifyContent: "center", gap: 30, direction: "rtl" }}>
          {dev.map(([cue, ic, lb]) => {
            const p = pop(f, at("S7", cue) - 4, 30, 200, 13);
            return (
              <div key={cue} style={{ scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                <Paper style={{ width: 280, height: 280, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
                  <Ic n={ic} size={110} color={D.ink} w={1.6} />
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.ink }}>{lb}</div>
                </Paper>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", top: 1110, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill text="بدون اشتراك إضافي · من حدود باقتك" icon="check" p={pop(f, at("S7", "حدود") - 4, 30, 220, 12)} size={44} color={D.olive} />
        </div>
      </Cam>
    );
  },
  S8: ({ f, l, d }) => {
    const t0 = start("S8") + 4;
    const tr = at("S8", "فراجع") - 4;
    const shake = f > t0 + 6 && f < t0 + 16 ? Math.sin(f * 2.6) * 10 * (1 - (f - t0 - 6) / 10) : 0;
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 340, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, t0, 30, 200, 11)), translate: `${shake}px 0px` }}>
          <div style={{ width: 220, height: 220, borderRadius: 70, background: D.soft, display: "grid", placeItems: "center" }}>
            <Ic n="alert" size={130} color={D.orange} w={1.8} />
          </div>
        </div>
        <Kinetic text="ممكن يغلط في تقدير وش المستعجل" f={f} t={at("S8", "ممكن") - 4} size={84} top={640} hot="المستعجل" />
        <div style={{ position: "absolute", top: 1010, left: 90, right: 90, scale: String(pop(f, tr, 30, 200, 13)) }}>
          <Paper style={{ padding: "30px 40px", display: "flex", alignItems: "center", gap: 26, direction: "rtl" }}>
            <Ic n="eye" size={70} color={D.orange} w={2} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink }}>راجع شغله أول أسبوع</div>
          </Paper>
        </div>
      </Cam>
    );
  },
  S9: ({ f, l, d }) => {
    const t0 = start("S9") + 2;
    const tf = at("S9", "وتابع") - 4;
    return (
      <Cam l={l} d={d} from={1} to={1.04}>
        <Loop w={900} h={150} loops={3} p={prog(f, t0, t0 + 30)} style={{ left: 90, top: 300 }} />
        <div style={{ position: "absolute", top: 500, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, t0 + 4, 30, 200, 13)) }}>
          <Paper style={{ padding: "26px 40px", display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
            <Ic n="bookmark" size={64} color={D.orange} w={2.2} fill={D.soft} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, color: D.ink }}>احفظ الفيديو</div>
          </Paper>
        </div>
        <div style={{ position: "absolute", top: 740, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, tf, 30, 200, 12)) }}>
          <Img src={staticFile("brand/logo-color.png")} style={{ height: 260 }} />
        </div>
        <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Pill text="تابع دبّرها" icon="user" solid p={pop(f, tf + 6, 30, 220, 11)} size={56} />
        </div>
      </Cam>
    );
  },
};

// ------------------------------------------------------------ cover (frame 0): the hook's final state
const Cover: React.FC = () => {
  const s = duetTimeline.scenes[0];
  const fx = s.from + s.durationInFrames - 6;
  const C = SCENES.H1;
  return (
    <AbsoluteFill style={{ background: D.bg }}>
      <Backdrop f={40} />
      <C f={fx} l={s.durationInFrames} d={s.durationInFrames} />
      <div style={{ position: "absolute", top: 90, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 8px 10px", borderRadius: 40, background: D.paper, border: `1.5px solid ${D.line}` }}>
          <DuetIcon size={56} style={{ filter: "none" }} />
          <span style={{ fontFamily: LAT, fontWeight: 600, fontSize: 38, color: D.ink }}>Claude Duet</span>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: D.orange }}>جديد</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const DuetLaunch: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const scenes = duetTimeline.scenes;
  const idx = scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const cut = idx > 0 ? interpolate(l, [0, 9], [1, 0], { ...clamp, easing: outC }) : 0;
  // signature transition: the black loop sweeps across every cut
  const sweep = idx > 0 ? prog(l, 0, 14) : 1;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
      <Backdrop f={f} />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 5], [0, 1], clamp), scale: String(1 + cut * 0.06), translate: `0px ${cut * 40}px`, filter: cut > 0.03 ? `blur(${cut * 9}px)` : undefined }}>
        <C f={f} l={l} d={d} />
      </AbsoluteFill>
      {sweep < 1 && <Loop w={1500} h={260} loops={3} p={Math.min(1, sweep * 1.6)} width={16} style={{ left: -210, top: 760, opacity: 1 - smooth(Math.max(0, sweep - 0.55) / 0.45) }} />}
      <Header f={f} id={sc.id} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, height: 440, background: `linear-gradient(180deg, rgba(244,241,232,0) 0%, ${D.bg} 30%)` }} />
      <Captions f={f} />

      <Voices timeline={duetTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={duetTimeline} src="audio/duet/music/calm.mp3" />
      {scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.4} />
      ))}
      <Sfx name="riser" at={start("H1")} gain={0.4} />
      <Sfx name="ding" at={at("H1", "يرسل") - 2} />
      <Sfx name="type" at={at("H1", "قبل") - 6} gain={0.5} durationInFrames={18} />
      <Sfx name="impact" at={start("H2") + 2} gain={0.8} />
      <Sfx name="sparkle" at={at("H2", "رسميا") - 4} gain={0.6} />
      <Sfx name="pop" at={at("S1", "دويت") - 4} />
      {["أولوياتك", "القرارات", "تجهيز"].map((w) => (
        <React.Fragment key={w}>
          <Sfx name="pop" at={at("S2", w) - 4} gain={0.5} />
          <Sfx name="check" at={at("S2", w) + 10} gain={0.5} />
        </React.Fragment>
      ))}
      <Sfx name="enter" at={at("S3", "تقفل") - 4} gain={0.6} />
      <Sfx name="check" at={at("S3", "يكمل") - 2} />
      {["ذاكرتك", "مهاراتك", "ادواتك"].map((w) => (
        <Sfx key={w} name="pop" at={at("S4", w) - 4} gain={0.5} />
      ))}
      <Sfx name="level" at={at("S4", "خمستعشر") - 6} gain={0.6} />
      {["موعد", "العرض", "نموذج"].map((w) => (
        <React.Fragment key={w}>
          <Sfx name="swish" at={at("S5", w) - 6} gain={0.6} />
          <Sfx name="check" at={at("S5", w) + 28} gain={0.45} />
        </React.Fragment>
      ))}
      <Sfx name="pop" at={at("S6", "الدفع") - 6} gain={0.5} />
      <Sfx name="enter" at={at("S6", "الدفع") + 20} gain={0.5} />
      <Sfx name="pop" at={at("S6", "الحذف") - 6} gain={0.5} />
      <Sfx name="thud" at={at("S6", "كلمات") - 6} gain={0.5} />
      {["برو", "ماكس", "الترا", "تيم"].map((w) => (
        <Sfx key={w} name="tick" at={at("S7", w) - 4} gain={0.6} />
      ))}
      <Sfx name="thud" at={start("S8") + 4} gain={0.6} />
      <Sfx name="impact" at={at("S9", "وتابع") - 4} gain={0.6} />
    </AbsoluteFill>
  );
};
export const DuetCover: React.FC = () => <Cover />;
