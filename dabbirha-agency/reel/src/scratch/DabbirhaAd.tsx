import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/dabad-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «عندك شغلة؟ دبّرها!» — the store ad as pure motion (no generated people), in the winning dark template.
 * Dark, product-keynote look: charcoal, glass panels, one accent per chapter. Voice: Nasser.
 */
export const dabadTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(dabadTimeline, "audio/dabad");
const T = dabadTimeline.durationInFrames;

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
  app: "#1F1E1D",
  appInk: "#EDEAE0",
  appLine: "#34322E",
  appAcc: "#D97757",
};
const ACC: Record<string, string> = { A1: D.teal, A2: D.teal, A3: D.teal, A4: D.teal, A5: D.amber, A6: D.coral, A7: D.purple, A8: D.amber, A9: D.teal, A10: D.teal };
const CHAP: Record<string, [string, string]> = { A1: ["", ""], A2: ["", ""], A3: ["", ""], A4: ["", "خدمات حكومية"], A5: ["", "التجارة والأعمال"], A6: ["", "صناع المحتوى"], A7: ["", "الذكاء الاصطناعي"], A8: ["", "الإبداع والدعم"], A9: ["", "dabbirha.online"], A10: ["", ""] };

const smooth = (x: number) => x * x * (3 - 2 * x);
const typed = (s: string, f: number, t0: number, cps = 1.2) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - t0) * cps))));
const ar = (n: number) => n.toLocaleString("ar-EG");

const ICON: Record<string, string[]> = {
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"],
  pen: ["M4 20l4-1 11-11-3-3L5 16z"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14"],
  send: ["M4 12l16-8-6 16-3-7z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  unlock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2"],
  key: ["M8 15a4 4 0 1 1 0-8a4 4 0 0 1 0 8z", "M11.5 11H21", "M18 11v3", "M15 11v2"],
  plug: ["M9 3v5", "M15 3v5", "M6 8h12v3a6 6 0 0 1-12 0z", "M12 17v4"],
  mic: ["M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z", "M6 11a6 6 0 0 0 12 0", "M12 17v3.5"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  doc: ["M6 3h9l4 4v14H6z", "M15 3v4h4", "M9 12h7", "M9 16h7"],
  play: ["M9 7.5l8 4.5-8 4.5z"],
  arrowUp: ["M12 19V5", "M6 11l6-6 6 6"],
  folder: ["M3 6h7l2 2h9v11H3z"],
  comment: ["M4 5h16v11H9l-5 4z"],
  calendar: ["M4 6h16v14H4z", "M4 10h16", "M8 3v4", "M16 3v4"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 32, color = D.ink, w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ backdrop
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.6) % 72}px`, maskImage: "radial-gradient(circle at 50% 42%, black 0%, transparent 75%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 280 - 650, top: 560 + Math.cos(f / 90) * 160 - 650, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${acc}38 0%, ${acc}00 62%)` }} />
    <div style={{ position: "absolute", left: 540 + Math.cos(f / 80) * 320 - 500, top: 1500 + Math.sin(f / 60) * 120 - 500, width: 1000, height: 1000, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0) 62%)" }} />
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

/** Big kinetic headline: letters rise in with blur. */
const Kinetic: React.FC<{ text: string; f: number; t: number; size?: number; color?: string; top: number; mono?: boolean }> = ({ text, f, t, size = 120, color = D.ink, top, mono }) => {
  const words = text.split(" ");
  return (
    <div dir={mono ? "ltr" : "rtl"} style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", fontFamily: mono ? MONO : SANS, fontWeight: 700, fontSize: size, lineHeight: 1.15, color }}>
      {words.map((w, i) => {
        const p = spring({ frame: f - t - i * 4, fps: 30, config: { damping: 14, stiffness: 160, mass: 0.7 } });
        return (
          <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 60}px`, filter: p < 0.95 ? `blur(${(1 - p) * 14}px)` : undefined }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ phone (dark app)
const SW = 552;
const SH = 1152;
const Phone: React.FC<{ x?: number; y?: number; s?: number; l: number; children: React.ReactNode; dir?: number }> = ({ x = 540, y = 300, s = 1, l, children, dir = 1 }) => {
  const f = useCurrentFrame();
  const ent = spring({ frame: l, fps: 30, config: { damping: 15, stiffness: 100, mass: 0.9 } });
  const ry = (1 - ent) * 30 * dir + Math.sin(f / 45) * 3;
  const shine = interpolate(l, [6, 40], [-0.4, 1.4], clamp);
  return (
    <div style={{ position: "absolute", left: x - 290, top: y + Math.sin(f / 22) * 6, width: 580, height: 1180, borderRadius: 74, background: "linear-gradient(145deg,#2A2A2E,#0E0E10)", padding: 14, boxShadow: "0 60px 140px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.08)", scale: String(s * (0.88 + 0.12 * ent)), transformOrigin: "50% 0%", opacity: Math.min(1, ent * 1.6), transform: `perspective(2200px) rotateY(${ry}deg) rotateX(${(1 - ent) * 10}deg)` }}>
      <div style={{ position: "relative", width: SW, height: SH, borderRadius: 60, overflow: "hidden", background: D.app }}>
        {children}
        <div style={{ position: "absolute", left: SW / 2 - 70, top: 14, width: 140, height: 38, borderRadius: 20, background: "#000" }} />
        {shine > -0.3 && shine < 1.3 && <div style={{ position: "absolute", top: -200, bottom: -200, left: `${shine * 100}%`, width: 140, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.18), rgba(255,255,255,0))", rotate: "18deg" }} />}
      </div>
    </div>
  );
};
const AppTop: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 150, borderBottom: `1px solid ${D.appLine}` }}>
    <div style={{ position: "absolute", left: 40, right: 40, top: 18, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 700, fontSize: 22, color: D.appInk, direction: "ltr" }}>
      <span>9:41</span>
      <span>●●● ▮</span>
    </div>
    <div style={{ position: "absolute", left: 30, top: 78, direction: "ltr" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: D.appInk }}>{title}</div>
      {sub && <div style={{ fontFamily: MONO, fontSize: 18, color: "#8E8A80" }}>{sub}</div>}
    </div>
  </div>
);
const Mark: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 20, color: D.appAcc, direction: "ltr", marginBottom: 8 }}>
    <span style={{ fontSize: 24 }}>✻</span> Claude
  </div>
);
type Step = { t: number; text: string };
const WorkLog: React.FC<{ f: number; steps: Step[] }> = ({ f, steps }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10, direction: "ltr" }}>
    {steps.map((s, i) => {
      if (f < s.t) return null;
      const done = i < steps.length - 1 ? f >= steps[i + 1].t : f >= s.t + 14;
      const p = pop(f, s.t, 30, 260, 14);
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 19, color: D.appInk, opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * 20}px 0px` }}>
          <div style={{ width: 26, height: 26, borderRadius: 13, display: "grid", placeItems: "center", background: done ? D.ok : "transparent", border: done ? "none" : `3px solid ${D.appAcc}`, borderTopColor: done ? undefined : "transparent", rotate: done ? "0deg" : `${f * 18}deg`, flexShrink: 0 }}>{done && <Ic n="check" size={18} color="#0A0A0B" w={3} />}</div>
          <span style={{ whiteSpace: "nowrap" }}>{s.text}</span>
        </div>
      );
    })}
  </div>
);

/** Official price card in a dark glass frame, with a counting price tag. */
const PriceCard: React.FC<{ f: number; t: number; img: string; url: string; price: number; suffix?: string; acc: string; x: number; y: number; w?: number; free?: boolean }> = ({ f, t, img, url, price, suffix = "/ شهر", acc, x, y, w = 400, free }) => {
  const p = pop(f, t, 30, 170, 15);
  const v = Math.round(interpolate(f, [t + 8, t + 28], [0, price], clamp));
  const tag = pop(f, t + 14, 30, 240, 11);
  if (f < t - 2) return null;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y + Math.sin(f / 20) * 6, width: w, opacity: Math.min(1, p * 1.5), transform: `perspective(1600px) rotateY(${(1 - p) * -70}deg)`, scale: String(0.85 + 0.15 * p) }}>
      <Glass acc={acc} on style={{ padding: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 8px 10px", direction: "ltr", fontFamily: MONO, fontSize: 18, color: D.ink2 }}>
          <Ic n="lock" size={16} color={D.ink2} /> {url}
        </div>
        <Img src={staticFile(`claudeguide/web/${img}.jpg`)} style={{ display: "block", width: "100%", maxHeight: 560, objectFit: "cover", objectPosition: "top", borderRadius: 18, opacity: 0.92 }} />
      </Glass>
      <div style={{ display: "flex", justifyContent: "center", marginTop: -40 }}>
        <div style={{ padding: "10px 32px 16px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 54, scale: String(tag), boxShadow: `0 20px 60px ${acc}88`, direction: "rtl", whiteSpace: "nowrap" }}>
          {free ? "ببلاش" : `$${v} ${suffix}`}
        </div>
      </div>
    </div>
  );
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
        {n && <div style={{ fontFamily: MONO, fontSize: 30, color: acc, direction: "ltr" }}>{n} / 05</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink, translate: `${(1 - p) * -30}px 0px` }}>{t}</div>
        <div style={{ marginRight: "auto", fontFamily: MONO, fontSize: 22, color: D.muted, direction: "ltr" }}>DABBIRHA · LAB</div>
      </div>
    </>
  );
};
const ALL: Word[] = dabadTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number; acc: string; idx: number };
/** Slow push-in camera with a little drift. */
const Cam: React.FC<{ l: number; d: number; children: React.ReactNode; from?: number; to?: number; ox?: number }> = ({ l, d, children, from = 1.06, to = 1, ox = 0 }) => {
  const t = smooth(Math.min(1, l / Math.max(1, d)));
  return <AbsoluteFill style={{ scale: String(from + (to - from) * t), translate: `${ox * (1 - t)}px 0px`, transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>;
};
const WALL = 24;
const wallImg = (k: number) => staticFile(`claudeguide2/wall/w${String(k % 21).padStart(2, "0")}.jpg`);
// ------------------------------------------------------------ ad pieces: glass task cards, the phone, tags
const CY = "#2DD4BF";
const GLYPH: Record<string, string> = { doc: "📄", car: "🚗", key: "🔑", stamp: "✍️", bag: "🛍️", box: "📦", cam: "🎥", mic: "🎙️", ai: "🤖", pen: "🎨", coin: "💰", chart: "📈", store: "🏪", cart: "🛒", play: "▶️", spark: "✨" };
const TASKS = ["doc", "car", "key", "bag", "cam", "ai", "pen", "coin", "stamp", "box", "mic", "chart"];
/** A floating glass "task card" — the ad's one recurring motif. */
const TaskCard: React.FC<{ g: string; x: number; y: number; s?: number; rot?: number; o?: number; glow?: number }> = ({ g, x, y, s = 1, rot = 0, o = 1, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - 70 * s, top: y - 56 * s, width: 140 * s, height: 112 * s, borderRadius: 24 * s, background: "linear-gradient(150deg, rgba(255,255,255,0.16), rgba(255,255,255,0.04))", border: `${2 * s}px solid ${CY}${glow > 0.5 ? "" : "99"}`, boxShadow: `0 0 ${20 + glow * 40}px ${CY}${glow > 0.5 ? "aa" : "44"}, inset 0 1px 0 rgba(255,255,255,0.2)`, display: "grid", placeItems: "center", fontSize: 56 * s, rotate: `${rot}deg`, opacity: o, backdropFilter: "blur(6px)" }}>
    {GLYPH[g]}
  </div>
);
const PhoneFrame: React.FC<{ x?: number; y?: number; w?: number; children?: React.ReactNode; glow?: number }> = ({ x = 540, y = 360, w = 430, children, glow = 0 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, height: w * 2.05, borderRadius: w * 0.13, background: "linear-gradient(145deg,#2A2A2E,#0E0E10)", padding: 12, boxShadow: `0 40px 120px rgba(0,0,0,0.7), 0 0 ${60 * glow}px ${CY}` }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#0B1B2B" }}>{children}</div>
  </div>
);
const Tags: React.FC<{ f: number; id: string; items: [string, string][]; top?: number; acc: string }> = ({ f, id, items, top = 1040, acc }) => (
  <div dir="rtl" style={{ position: "absolute", top, left: 80, right: 140, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18 }}>
    {items.map(([cue, t], i) => {
      const p = pop(f, (cue ? at(id, cue) : start(id) + 6 + i * 6) - 4, 30, 240, 12);
      return (
        <div key={t} style={{ padding: "10px 30px 16px", borderRadius: 22, background: i === 0 ? acc : "rgba(255,255,255,0.10)", border: `2px solid ${acc}`, color: i === 0 ? "#0A0A0B" : D.ink, fontFamily: SANS, fontWeight: 700, fontSize: 50, scale: String(p), opacity: Math.min(1, p * 1.5) }}>
          {t}
        </div>
      );
    })}
  </div>
);
/** Icons that rise out of the phone and tick. */
const Rise: React.FC<{ f: number; t0: number; gs: string[]; cx?: number; cy?: number }> = ({ f, t0, gs, cx = 540, cy = 760 }) => (
  <>
    {gs.map((g, i) => {
      const p = spring({ frame: f - t0 - i * 7, fps: 30, config: { damping: 13, stiffness: 120, mass: 0.8 } });
      if (p <= 0.01) return null;
      const a = -Math.PI / 2 + (i - (gs.length - 1) / 2) * 0.62;
      const x = cx + Math.cos(a) * 330 * p, y = cy + Math.sin(a) * 300 * p;
      const done = f > t0 + i * 7 + 22;
      return (
        <div key={g + i}>
          <TaskCard g={g} x={x} y={y} s={1.05} rot={(1 - p) * 30} glow={done ? 1 : 0} />
          {done && <div style={{ position: "absolute", left: x + 44, top: y - 70, width: 44, height: 44, borderRadius: 22, background: D.ok, color: "#0A0A0B", display: "grid", placeItems: "center", fontSize: 28, fontWeight: 700, scale: String(pop(f, t0 + i * 7 + 22, 30, 260, 10)) }}>✓</div>}
        </div>
      );
    })}
  </>
);

const SCENES: Record<string, React.FC<SP>> = {
  // 1 — the chaos: a dozen task cards swirl, notifications ping
  A1: ({ f, l, d, acc }) => {
    const sp = 1 + 0.6 * Math.min(1, l / 40);
    return (
      <Cam l={l} d={d} from={1.18} to={1}>
        {TASKS.map((g, i) => {
          const a = (i / TASKS.length) * Math.PI * 2 + (f / 30) * sp * (i % 2 ? 1 : -0.8);
          const r = 260 + (i % 3) * 110 + Math.sin(f / 9 + i) * 30;
          return <TaskCard key={g} g={g} x={540 + Math.cos(a) * r} y={700 + Math.sin(a) * r * 1.15} s={0.95 + (i % 3) * 0.12} rot={Math.sin(f / 7 + i) * 16} o={Math.min(1, pop(f, 2 + i * 2, 30, 240, 12) * 1.4)} />;
        })}
        {[0, 1, 2].map((k) => {
          const t = 4 + k * 9, p = pop(f, t, 30, 260, 10);
          return p > 0.01 && f < t + 40 ? <div key={k} style={{ position: "absolute", left: [180, 720, 400][k], top: [380, 520, 1040][k], width: 60, height: 60, borderRadius: 30, background: D.no, color: "#fff", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 32, scale: String(p) }}>{k + 1}</div> : null;
        })}
        <Kinetic text="عندك شغلة؟!" f={f} t={start("A1") + 6} size={130} top={640} color={D.ink} />
      </Cam>
    );
  },
  // 2 — the cards are pulled into the phone and form a portal
  A2: ({ f, l, acc }) => {
    const u = smooth(Math.min(1, l / 70));
    const ring = interpolate(l, [40, 90], [0, 1], clamp);
    return (
      <>
        {TASKS.map((g, i) => {
          const a = (i / TASKS.length) * Math.PI * 2 + l / 12;
          const r = (1 - u) * 380 + 20;
          return <TaskCard key={g} g={g} x={540 + Math.cos(a) * r} y={620 + Math.sin(a) * r} s={0.95 * (1 - u * 0.7)} o={1 - u * 0.6} />;
        })}
        {ring > 0 && (
          <div style={{ position: "absolute", left: 540 - 330 * ring, top: 620 - 330 * ring, width: 660 * ring, height: 660 * ring, borderRadius: "50%", border: `10px solid ${CY}`, boxShadow: `0 0 120px ${CY}, inset 0 0 120px ${CY}88`, rotate: `${f * 2}deg`, background: "radial-gradient(circle, rgba(45,212,191,0.25) 0%, rgba(45,212,191,0) 70%)" }} />
        )}
        <PhoneFrame x={540} y={980} w={300} glow={0.6 + 0.4 * Math.sin(f / 4)}>
          <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 30%, ${CY}, #0B1B2B 70%)` }} />
        </PhoneFrame>
      </>
    );
  },
  // 3 — the real logo inside a light ring
  A3: ({ f, l, d, acc }) => {
    const k = spring({ frame: l - 2, fps: 30, config: { damping: 11, stiffness: 140, mass: 0.8 } });
    return (
      <Cam l={l} d={d} from={1.08} to={1}>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          return <div key={i} style={{ position: "absolute", left: 540, top: 700, width: 900 * k, height: 4, background: `linear-gradient(90deg, ${CY}aa, transparent)`, transformOrigin: "0 50%", rotate: `${(a * 180) / Math.PI + f * 0.3}deg`, opacity: 0.35 }} />;
        })}
        <div style={{ position: "absolute", left: 540 - 290, top: 700 - 290, width: 580, height: 580, borderRadius: "50%", border: `6px solid ${CY}`, boxShadow: `0 0 100px ${CY}`, scale: String(k) }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 700 - 250, display: "flex", justifyContent: "center", scale: String(k) }}>
          <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 500, height: 500 }} />
        </div>
        <Kinetic text="خدمات متنوعة في مكان واحد" f={f} t={start("A3") + 18} size={62} top={1070} />
      </Cam>
    );
  },
  // 4 — government services
  A4: ({ f, l, d, acc }) => (
    <Cam l={l} d={d}>
      <PhoneFrame x={540} y={720} w={260} glow={0.4}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#123,#0B1B2B)" }} />
      </PhoneFrame>
      <Rise f={f} t0={start("A4") + 4} gs={["car", "doc", "key", "stamp"]} cx={540} cy={820} />
      <Tags f={f} id="A4" acc={acc} items={[["معامله", "معاملات"], ["تجدد", "تجديد"], ["توثق", "توثيق"]]} top={1180} />
    </Cam>
  ),
  // 5 — business: a storefront assembles, boxes slide
  A5: ({ f, l, d, acc }) => {
    const a = pop(f, start("A5") + 4, 30, 160, 13);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", left: 540 - 300, top: 420, width: 600, height: 420, scale: String(a), transformOrigin: "50% 100%" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, display: "flex", overflow: "hidden", borderRadius: "24px 24px 0 0" }}>
            {Array.from({ length: 8 }).map((_, i) => <div key={i} style={{ flex: 1, background: i % 2 ? "#fff" : acc }} />)}
          </div>
          <Glass acc={acc} on style={{ position: "absolute", top: 110, left: 20, right: 20, bottom: 0, borderRadius: "0 0 24px 24px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, padding: 24 }}>
            {["bag", "box", "cart", "store", "coin", "spark"].map((g, i) => (
              <div key={g} style={{ borderRadius: 16, background: "rgba(255,255,255,0.08)", display: "grid", placeItems: "center", fontSize: 58, scale: String(pop(f, start("A5") + 12 + i * 4, 30, 240, 12)) }}>{GLYPH[g]}</div>
            ))}
          </Glass>
        </div>
        {[0, 1, 2].map((i) => {
          const x = interpolate((f + i * 25) % 75, [0, 75], [-120, 1200]);
          return <div key={i} style={{ position: "absolute", left: x, top: 930, fontSize: 80, rotate: `${x / 8}deg` }}>📦</div>;
        })}
        <Tags f={f} id="A5" acc={acc} items={[["مشروعك", "سجل تجاري"], ["", "عمل حر"], ["متجرك", "متجر إلكتروني"]]} top={1080} />
      </Cam>
    );
  },
  // 6 — creators: thumbnails grid + rising graph
  A6: ({ f, l, d, acc }) => {
    const g = interpolate(l, [10, 70], [0, 1], clamp);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 380, left: 120, right: 120, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, direction: "ltr" }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ aspectRatio: "16/10", borderRadius: 14, background: `linear-gradient(135deg, ${["#7C3AED", "#F59E0B", "#0EA5E9", "#EF4444", "#10B981", "#EC4899"][i]}, #0B1B2B)`, display: "grid", placeItems: "center", fontSize: 44, scale: String(pop(f, start("A6") + 4 + i * 3, 30, 240, 12)), boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>▶️</div>
          ))}
        </div>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <polyline points={[0, 1, 2, 3, 4, 5].map((i) => `${160 + i * 150},${960 - [0, 40, 30, 110, 150, 240][i]}`).join(" ")} fill="none" stroke={acc} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - g)} style={{ filter: `drop-shadow(0 0 14px ${acc})` }} />
        </svg>
        <div style={{ position: "absolute", top: 830, left: 120, right: 120, display: "flex", justifyContent: "space-between", fontSize: 70 }}>
          {["cam", "mic"].map((k, i) => <span key={k} style={{ scale: String(pop(f, start("A6") + 10 + i * 5, 30, 240, 12)) }}>{GLYPH[k]}</span>)}
        </div>
        <Tags f={f} id="A6" acc={acc} items={[["قناه", "قناة"], ["", "محتوى"], ["تطورها", "تحليل أداء"]]} top={1080} />
      </Cam>
    );
  },
  // 7 — AI: a neural network pulses and spits out outputs
  A7: ({ f, l, d, acc }) => {
    const nodes = Array.from({ length: 11 }).map((_, i) => ({ x: 200 + (i % 4) * 230 + (Math.floor(i / 4) % 2) * 115, y: 420 + Math.floor(i / 4) * 200 }));
    return (
      <Cam l={l} d={d}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {nodes.map((a, i) => nodes.slice(i + 1).filter((b) => Math.hypot(a.x - b.x, a.y - b.y) < 300).map((b, j) => (
            <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={acc} strokeWidth={3} opacity={0.25 + 0.5 * Math.max(0, Math.sin(f / 6 - i - j))} />
          )))}
          {nodes.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r={14 + 6 * Math.max(0, Math.sin(f / 5 - i))} fill={acc} style={{ filter: `drop-shadow(0 0 16px ${acc})` }} />)}
        </svg>
        {["pen", "play", "doc", "spark"].map((g, i) => {
          const p = pop(f, start("A7") + 20 + i * 8, 30, 220, 12);
          return <TaskCard key={g} g={g} x={240 + i * 200} y={1000 - p * 40} s={0.9} o={p} glow={p} />;
        })}
        <Tags f={f} id="A7" acc={acc} items={[["الذكاء", "فريق ذكاء اصطناعي"], ["شغلك", "تدريب"]]} top={1120} />
      </Cam>
    );
  },
  // 8 — creative + support
  A8: ({ f, l, d, acc }) => (
    <Cam l={l} d={d}>
      {["pen", "spark", "play"].map((g, i) => {
        const p = pop(f, at("A8", i === 0 ? "تصميم" : i === 1 ? "اعلان" : "اعلان") - 4 + i * 4, 30, 200, 12);
        return <TaskCard key={g} g={g} x={300 + i * 240} y={520 + Math.sin(f / 15 + i) * 12} s={1.5} rot={(i - 1) * 8} o={p} glow={p} />;
      })}
      {(() => {
        const p = pop(f, at("A8", "الدعم") - 4, 30, 200, 12);
        return (
          <div style={{ position: "absolute", top: 720, left: 220, right: 220, scale: String(p), opacity: Math.min(1, p * 1.5) }}>
            <Glass acc={acc} on style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 22, direction: "rtl" }}>
              <div style={{ fontSize: 80 }}>📁</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: D.ink }}>ملف التقديم</div>
                <div style={{ height: 12, borderRadius: 6, background: "rgba(255,255,255,0.15)", marginTop: 14, direction: "ltr" }}>
                  <div style={{ width: `${interpolate(f, [at("A8", "الدعم"), at("A8", "عليها")], [10, 100], clamp)}%`, height: "100%", borderRadius: 6, background: acc }} />
                </div>
              </div>
            </Glass>
          </div>
        );
      })()}
      <Tags f={f} id="A8" acc={acc} items={[["تصميم", "هوية"], ["اعلان", "موشن"], ["والتمويل", "دعم وتمويل"]]} top={1080} />
    </Cam>
  ),
  // 9 — the real store inside the phone: scroll, tap «أضف إلى السلة»
  A9: ({ f, l, acc }) => {
    const scroll = interpolate(l, [10, 80], [0, 1], { ...clamp, easing: smooth });
    const tapT = at("A9", "واضفها") - 2;
    const tap = f >= tapT && f < tapT + 24 ? (f - tapT) / 24 : -1;
    const cart = pop(f, tapT + 8, 30, 260, 9);
    return (
      <>
        <PhoneFrame x={540} y={300} w={470} glow={0.5}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, translate: `0px ${-scroll * 420}px` }}>
            <Img src={staticFile(l < 60 ? "ad/screens/01-home-full.png" : "ad/screens/04-category-gov-full.png")} style={{ width: "100%" }} />
          </div>
          {tap >= 0 && <div style={{ position: "absolute", left: 300 - 60 * tap, top: 560 - 60 * tap, width: 120 * tap + 40, height: 120 * tap + 40, borderRadius: "50%", border: `5px solid ${CY}`, opacity: 1 - tap }} />}
        </PhoneFrame>
        {cart > 0.01 && (
          <div style={{ position: "absolute", left: 760, top: 300, width: 130, height: 130, borderRadius: 65, background: acc, display: "grid", placeItems: "center", fontSize: 66, scale: String(cart), boxShadow: `0 0 60px ${acc}` }}>
            🛒
            <div style={{ position: "absolute", top: -6, right: -6, width: 46, height: 46, borderRadius: 23, background: D.no, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 28, display: "grid", placeItems: "center" }}>1</div>
          </div>
        )}
        <div style={{ position: "absolute", top: 1300, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 68, color: "#7FE3E3", direction: "ltr", opacity: pop(f, start("A9") + 6, 30, 220, 12) }}>dabbirha.online</div>
      </>
    );
  },
  // 10 — finale: the cards dock around the real logo
  A10: ({ f, l, acc }) => {
    const u = smooth(Math.min(1, l / 40));
    const k = spring({ frame: l - 18, fps: 30, config: { damping: 11, stiffness: 140, mass: 0.8 } });
    return (
      <>
        {TASKS.map((g, i) => {
          const a = (i / TASKS.length) * Math.PI * 2 + f / 90;
          const r = 420 + (1 - u) * 500;
          return <TaskCard key={g} g={g} x={540 + Math.cos(a) * r} y={600 + Math.sin(a) * r * 0.72} s={0.8} o={0.4 + 0.6 * u} glow={u} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 600 - 240, display: "flex", justifyContent: "center", scale: String(Math.max(0, k)) }}>
          <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 480, height: 480, filter: `drop-shadow(0 0 70px ${CY})` }} />
        </div>
        <Kinetic text="عندك شغلة؟ دبّرها!" f={f} t={at("A10", "عندك") - 4} size={96} top={1000} color={D.ink} />
        <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 70, color: "#7FE3E3", direction: "ltr", opacity: pop(f, at("A10", "عندك"), 30, 220, 12) }}>dabbirha.online</div>
      </>
    );
  },
};

// ------------------------------------------------------------ cover + main
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={0} acc={CY} />
    {TASKS.map((g, i) => {
      const a = (i / TASKS.length) * Math.PI * 2;
      return <TaskCard key={g} g={g} x={540 + Math.cos(a) * 400} y={620 + Math.sin(a) * 420} s={0.9} rot={Math.sin(i) * 12} glow={i % 3 === 0 ? 1 : 0} />;
    })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center" }}>
      <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 440, height: 440, filter: `drop-shadow(0 0 60px ${CY})` }} />
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 1160, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink, fontSize: 110 }}>
      عندك شغلة؟
      <div style={{ color: CY, fontSize: 120 }}>دبّرها!</div>
    </div>
  </AbsoluteFill>
);

export const DabbirhaAd: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = dabadTimeline.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = dabadTimeline.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[dabadTimeline.scenes[idx - 1].id] : acc;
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
        <C f={f} l={l} d={d} acc={acc} idx={idx} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Header f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.85) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={dabadTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={dabadTimeline} src="audio/dabad/music/calm.mp3" />
      {dabadTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="tick" at={4} />
      <Sfx name="tick" at={13} />
      <Sfx name="tick" at={22} />
      <Sfx name="riser" at={start("A2") + 10} gain={0.6} />
      <Sfx name="impact" at={start("A3") + 2} />
      <Sfx name="sparkle" at={start("A3") + 4} />
      <Sfx name="check" at={start("A4") + 26} gain={0.6} />
      <Sfx name="check" at={start("A4") + 40} gain={0.6} />
      <Sfx name="pop" at={start("A5") + 4} />
      <Sfx name="pop" at={start("A6") + 4} />
      <Sfx name="glitch" at={start("A7") + 6} gain={0.5} />
      <Sfx name="pop" at={at("A8", "تصميم") - 4} />
      <Sfx name="tick" at={at("A9", "واضفها") - 2} />
      <Sfx name="ding" at={at("A9", "واضفها") + 8} />
      <Sfx name="riser" at={start("A10") - 6} gain={0.6} />
      <Sfx name="impact" at={start("A10") + 18} />
    </AbsoluteFill>
  );
};
export const DabbirhaAdThumb: React.FC = () => <Cover />;

void [ease, typed, ar, Phone, AppTop, Mark, WorkLog, PriceCard, WALL, wallImg];
