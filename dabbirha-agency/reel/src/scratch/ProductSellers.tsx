import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/sellers-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «عندك منتج؟ ٦ أشياء يسويها لك Claude» — the winning dark template, for product sellers.
 * Dark, product-keynote look: charcoal, glass panels, one accent per chapter. Voice: Nasser.
 */
export const sellersTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(sellersTimeline, "audio/sellers");
const T = sellersTimeline.durationInFrames;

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
const ACC: Record<string, string> = { H1: D.amber, H2: D.amber, E0: D.amber, S1: D.coral, S1b: D.coral, S2: D.purple, S3: D.teal, S4: D.coral, S5: D.ok, S6: D.amber, S6b: D.amber, S7: D.no, S8: D.amber };
const CHAP: Record<string, [string, string]> = { H1: ["", "لأصحاب المنتجات"], H2: ["", "لأصحاب المنتجات"], E0: ["", "المثال"], S1: ["01", "زوايا البيع"], S1b: ["01", "زوايا البيع"], S2: ["02", "الهوكات"], S3: ["03", "الإعلان"], S4: ["04", "صفحة المنتج"], S5: ["05", "الواتساب"], S6: ["06", "العروض"], S6b: ["06", "العروض"], S7: ["", "بصراحة"], S8: ["", "الختام"] };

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
        {n && <div style={{ fontFamily: MONO, fontSize: 30, color: acc, direction: "ltr" }}>{n} / 06</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink, translate: `${(1 - p) * -30}px 0px` }}>{t}</div>
        <div style={{ marginRight: "auto", fontFamily: MONO, fontSize: 22, color: D.muted, direction: "ltr" }}>DABBIRHA · LAB</div>
      </div>
    </>
  );
};
const ALL: Word[] = sellersTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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
// ------------------------------------------------------------ scene helpers for the sellers video
const Chat: React.FC<{ f: number; t: number; q: string; children?: React.ReactNode; top?: number }> = ({ f, t, q, children, top = 300 }) => {
  const p = pop(f, t, 30, 200, 14);
  return (
    <div style={{ position: "absolute", top, left: 90, right: 90, opacity: Math.min(1, p * 1.5), translate: `0px ${(1 - p) * 40}px` }}>
      <Glass style={{ padding: "26px 30px" }}>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div dir="rtl" style={{ maxWidth: 760, padding: "16px 24px 20px", borderRadius: "24px 24px 6px 24px", background: "rgba(255,255,255,0.10)", fontFamily: SANS, fontSize: 34, lineHeight: 1.5, color: D.ink }}>{q}</div>
        </div>
        {children && (
          <div style={{ marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: D.appAcc, direction: "ltr", marginBottom: 10 }}>
              <span style={{ fontSize: 30 }}>✻</span> Claude
            </div>
            {children}
          </div>
        )}
      </Glass>
    </div>
  );
};
const Line2: React.FC<{ f: number; t: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, t, children, style }) => {
  const p = pop(f, t, 30, 220, 13);
  return f >= t - 1 ? <div dir="rtl" style={{ opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * 30}px 0px`, fontFamily: SANS, fontSize: 34, lineHeight: 1.6, color: D.ink, ...style }}>{children}</div> : null;
};
/** The product: a real-looking photo of the bag, with a slow Ken Burns, a light sweep and a soft halo. */
const Bag: React.FC<{ size?: number }> = ({ size = 260 }) => {
  const f = useCurrentFrame();
  const w = size, h = size * 1.24;
  const sweep = ((f % 120) / 120) * 1.8 - 0.4;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 26, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)" }}>
      <Img src={staticFile("sellers/bag-clean.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(1.06 + 0.04 * Math.sin(f / 50)), translate: `${Math.sin(f / 70) * 6}px ${Math.cos(f / 60) * 5}px` }} />
      <div style={{ position: "absolute", top: -40, bottom: -40, left: `${sweep * 100}%`, width: w * 0.25, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.22), rgba(255,255,255,0))", rotate: "16deg" }} />
    </div>
  );
};
/** Roasted beans drifting through the frame. */
const Beans: React.FC<{ f: number; n?: number }> = ({ f, n = 14 }) => (
  <>
    {Array.from({ length: n }).map((_, k) => {
      const x = random(`bx${k}`) * 1080, sp = 0.6 + random(`bs${k}`) * 1.4;
      const y = ((f * sp + random(`by${k}`) * 2100) % 2100) - 120;
      const r = 16 + random(`br${k}`) * 16;
      return (
        <div key={k} style={{ position: "absolute", left: x, top: y, width: r * 1.4, height: r, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #8a5a33, #3b2412)", rotate: `${f * (k % 2 ? 1 : -1) + k * 40}deg`, opacity: 0.55, boxShadow: "inset -3px 0 0 rgba(0,0,0,0.35)" }}>
          <div style={{ position: "absolute", left: "48%", top: "12%", bottom: "12%", width: 2, background: "rgba(20,10,5,0.7)", borderRadius: 2 }} />
        </div>
      );
    })}
  </>
);
/** A big number or word that slams in and settles. */
const Slam: React.FC<{ f: number; t: number; text: string; acc: string; top: number; size?: number }> = ({ f, t, text, acc, top, size = 120 }) => {
  if (f < t) return null;
  const p = spring({ frame: f - t, fps: 30, config: { damping: 11, stiffness: 180, mass: 0.7 } });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color: acc, scale: String(2.4 - 1.4 * p), opacity: Math.min(1, p * 1.6), textShadow: `0 0 80px ${acc}aa`, direction: "rtl" }}>{text}</div>
    </div>
  );
};
const Price: React.FC<{ v: string; acc: string; p: number; style?: React.CSSProperties }> = ({ v, acc, p, style }) => (
  <div style={{ padding: "10px 30px 16px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 60, scale: String(p), boxShadow: `0 20px 60px ${acc}88`, direction: "rtl", whiteSpace: "nowrap", ...style }}>{v}</div>
);

const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => {
    const n = pop(f, start("H1") + 2, 30, 160, 11);
    const icons = ["☕", "🧴", "🌴", "👜"];
    return (
      <Cam l={l} d={d} from={1.12} to={1}>
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 380, color: acc, lineHeight: 1, scale: String(n), textShadow: `0 0 100px ${acc}99` }}>٦</div>
        </div>
        <Kinetic text="أشياء يسويها لك Claude" f={f} t={at("H1", "ست") - 4} size={78} top={700} />
        <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          {icons.map((ic, k) => (
            <Glass key={ic} acc={acc} on={k === Math.floor(f / 12) % 4} style={{ width: 150, height: 150, display: "grid", placeItems: "center", fontSize: 76, scale: String(pop(f, at("H1", "منتج") - 4 + k * 4, 30, 220, 12)) }}>
              {ic}
            </Glass>
          ))}
        </div>
      </Cam>
    );
  },
  H2: ({ f, l, d, acc }) => {
    const p = pop(f, start("H2") + 2, 30, 200, 11);
    const shake = Math.sin(f * 1.4) * 4 * p;
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", rotate: `${shake}deg` }}>
          <Glass acc={acc} on style={{ width: 380, height: 480, borderRadius: 50, padding: 30, scale: String(p) }}>
            <div style={{ height: 120, borderRadius: 20, background: "rgba(0,0,0,0.5)", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 90, color: acc }}>؟</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginTop: 24 }}>
              {Array.from({ length: 9 }).map((_, k) => (
                <div key={k} style={{ height: 70, borderRadius: 14, background: k === 8 ? acc : "rgba(255,255,255,0.12)" }} />
              ))}
            </div>
          </Glass>
        </div>
        <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, direction: "rtl" }}>
          <Price v="يربح ✓" acc={D.ok} p={pop(f, at("H2", "يربح") - 2, 30, 240, 11)} />
          <Price v="يخسر ✕" acc={D.no} p={pop(f, at("H2", "ويخسر") - 2, 30, 240, 11)} />
        </div>
      </Cam>
    );
  },
  E0: ({ f, l, d, acc }) => {
    const p = pop(f, start("E0") + 4, 30, 180, 13);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "6px 24px 10px", borderRadius: 999, border: `2px dashed ${D.ink2}`, fontFamily: SANS, fontSize: 30, color: D.ink2 }}>مثال افتراضي</div>
        </div>
        <Beans f={f} />
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(p), rotate: `${(1 - p) * -8 + Math.sin(f / 30) * 1.5}deg`, transform: `perspective(1800px) rotateY(${(1 - p) * 40}deg)` }}>
          <Bag size={320} />
        </div>
        <Kinetic text="محمصة صغيرة" f={f} t={at("E0", "محمصه") - 4} size={70} top={790} />
        <div style={{ position: "absolute", top: 920, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Price v="٤٥ ريال" acc={acc} p={pop(f, at("E0", "ريال") - 6, 30, 240, 11)} />
        </div>
      </Cam>
    );
  },
  S1: ({ f, acc }) => (
    <>
      <Kinetic text="١ · زوايا البيع" f={f} t={start("S1") + 2} size={62} top={150} color={acc} />
      <Chat f={f} t={at("S1", "تعطيه") - 4} q="هذي ٣٠ تقييم لقهوة منافسة… وش يمدحون، ووش يشتكون؟" top={330} />
      <div style={{ position: "absolute", top: 640, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 14, direction: "rtl" }}>
        {["«النكهة رهيبة» ⭐⭐⭐⭐⭐", "«التحميص غامق مرة» ⭐⭐", "«الطلب تأخر ٥ أيام» ⭐⭐"].map((r, k) => (
          <div key={r} style={{ padding: "14px 22px", borderRadius: 16, background: "rgba(255,255,255,0.06)", border: `1px solid ${D.glassB}`, fontFamily: SANS, fontSize: 30, color: D.ink2, opacity: pop(f, at("S1", "يمدحون") - 4 + k * 5, 30, 220, 12) }}>
            {r}
          </div>
        ))}
      </div>
    </>
  ),
  S1b: ({ f, acc }) => {
    const ang = pop(f, at("S1b", "زاويتك") - 4, 30, 220, 11);
    return (
      <>
        <Chat f={f} t={start("S1b") - 30} q="وش يمدحون، ووش يشتكون؟" top={250}>
          <div style={{ display: "flex", gap: 18, direction: "rtl" }}>
            <Glass style={{ flex: 1, padding: "18px 20px" }}>
              <Line2 f={f} t={at("S1b", "يحبون") - 3} style={{ color: D.ok, fontWeight: 700 }}>
                👍 يمدحون
              </Line2>
              <Line2 f={f} t={at("S1b", "النكهه") - 3}>النكهة</Line2>
            </Glass>
            <Glass style={{ flex: 1, padding: "18px 20px" }}>
              <Line2 f={f} t={at("S1b", "ويشتكون") - 3} style={{ color: D.no, fontWeight: 700 }}>
                👎 يشتكون
              </Line2>
              <Line2 f={f} t={at("S1b", "غامق") - 3}>التحميص غامق</Line2>
              <Line2 f={f} t={at("S1b", "يتاخر") - 3}>التوصيل يتأخر</Line2>
            </Glass>
          </div>
        </Chat>
        {ang > 0.01 && (
          <div style={{ position: "absolute", top: 860, left: 120, right: 120, scale: String(ang) }}>
            <Glass acc={acc} on style={{ padding: "24px 30px", textAlign: "center" }}>
              <div style={{ fontFamily: SANS, fontSize: 30, color: acc, fontWeight: 700 }}>زاويتك 🎯</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: D.ink }}>تحميص فاتح… يوصلك خلال يوم</div>
            </Glass>
          </div>
        )}
      </>
    );
  },
  S2: ({ f, acc }) => {
    const hooks = ["إذا قهوتك مُرّة… المشكلة مو في البن.", "٣ أشياء تخرب كوبك قبل لا تشربه", "ليش محمصة صغيرة تتفوق على الكبار؟", "جرّبت ١٠ أنواع… وهذا اللي رجعت له", "لا تشتري قهوة قبل تشوف هذا"];
    const pick = pop(f, at("S2", "مثل") - 4, 30, 200, 12);
    return (
      <>
        <Kinetic text="٢ · عشر هوكات" f={f} t={start("S2") + 2} size={62} top={150} color={acc} />
        <div style={{ position: "absolute", top: 290, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 14 }}>
          {hooks.map((h, k) => {
            const on = k === 0 && pick > 0.5;
            return (
              <div key={h} dir="rtl" style={{ padding: "16px 24px", borderRadius: 18, background: on ? acc : "rgba(255,255,255,0.06)", border: `1px solid ${on ? acc : D.glassB}`, fontFamily: SANS, fontWeight: on ? 700 : 500, fontSize: on ? 40 : 32, color: on ? "#0A0A0B" : D.ink2, opacity: pop(f, start("S2") + 10 + k * 5, 30, 220, 12), scale: String(on ? 1 + 0.04 * pick : 1) }}>
                {"١٢٣٤٥"[k]}) {h}
              </div>
            );
          })}
          <div style={{ textAlign: "center", fontFamily: MONO, fontSize: 28, color: D.muted }}>… +5</div>
        </div>
      </>
    );
  },
  S3: ({ f, acc }) => {
    const cards: [string, string, string][] = [
      ["مشكله", "😖 مشكلة", "قهوتك مُرّة؟"],
      ["منتجك", "☕ منتجك", "تحميص فاتح، يوصلك بيوم"],
      ["دعوه", "🛒 اطلب الحين", "الرابط في البايو"],
    ];
    const timer = Math.min(15, Math.floor(interpolate(f, [at("S3", "خمسطعش") - 4, end("S3") - 10], [0, 15], clamp)));
    return (
      <>
        <Kinetic text="٣ · إعلان ١٥ ثانية" f={f} t={start("S3") + 2} size={62} top={150} color={acc} />
        <div style={{ position: "absolute", top: 290, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: MONO, fontSize: 64, color: acc, direction: "ltr" }}>00:{String(timer).padStart(2, "0")}</div>
        <div style={{ position: "absolute", top: 430, left: 90, right: 90, display: "flex", gap: 20, direction: "rtl" }}>
          {cards.map(([cue, t1, t2], k) => {
            const p = pop(f, at("S3", cue) - 4, 30, 220, 12);
            return (
              <Glass key={t1} acc={acc} on={p > 0.5} style={{ flex: 1, padding: "26px 18px", minHeight: 360, textAlign: "center", scale: String(0.6 + 0.4 * p), opacity: Math.min(1, p * 1.5) }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink }}>{t1}</div>
                <div style={{ fontFamily: SANS, fontSize: 30, color: D.ink2, marginTop: 18, lineHeight: 1.5 }}>{t2}</div>
              </Glass>
            );
          })}
        </div>
        <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: SANS, fontSize: 40, color: D.ink2, opacity: pop(f, at("S3", "بجوالك") - 4, 30, 220, 12) }}>📱 صوّره بجوالك</div>
      </>
    );
  },
  S4: ({ f, acc }) => {
    const after = pop(f, at("S4", "يكتب") - 4, 30, 200, 13);
    return (
      <>
        <Kinetic text="٤ · صفحة المنتج" f={f} t={start("S4") + 2} size={62} top={150} color={acc} />
        <div style={{ position: "absolute", top: 300, left: 110, right: 110 }}>
          <Glass style={{ padding: "22px 28px", opacity: pop(f, at("S4", "بدل") - 4, 30, 220, 12) }}>
            <div style={{ fontFamily: MONO, fontSize: 24, color: D.no }}>قبل ✕</div>
            <div dir="rtl" style={{ fontFamily: SANS, fontSize: 42, color: D.ink2, textDecoration: after > 0.5 ? "line-through" : "none" }}>قهوة إثيوبي ٢٥٠ جرام</div>
          </Glass>
        </div>
        <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 60, opacity: after }}>⬇</div>
        <div style={{ position: "absolute", top: 610, left: 110, right: 110, scale: String(after) }}>
          <Glass acc={acc} on style={{ padding: "24px 28px" }}>
            <div style={{ fontFamily: MONO, fontSize: 24, color: D.ok }}>بعد ✓</div>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: D.ink, lineHeight: 1.5 }}>قهوة إثيوبية يرقاتشيفي، تحميص فاتح، نكهة توت وياسمين، ٢٥٠ جرام</div>
            <div style={{ display: "flex", gap: 10, marginTop: 14, direction: "rtl", flexWrap: "wrap" }}>
              {["🔍 يطلع في البحث", "✍️ وصف يبيع"].map((t, k) => (
                <div key={t} style={{ padding: "6px 18px 10px", borderRadius: 999, background: "rgba(255,255,255,0.1)", fontFamily: SANS, fontSize: 26, color: D.ink2, opacity: pop(f, at("S4", k ? "يبيع" : "البحث") - 3, 30, 220, 12) }}>
                  {t}
                </div>
              ))}
            </div>
          </Glass>
        </div>
      </>
    );
  },
  S5: ({ f, acc }) => {
    const qa: [string, string, string][] = [
      ["الرياض", "كم يوصل الرياض؟", "يوصلك خلال يوم عمل 🚚"],
      ["استرجاع", "فيه استرجاع؟", "إيه، خلال ٧ أيام إذا الكيس مقفول ✓"],
    ];
    return (
      <>
        <Kinetic text="٥ · ردود الواتساب" f={f} t={start("S5") + 2} size={62} top={150} color={acc} />
        <div style={{ position: "absolute", top: 300, left: 100, right: 100, display: "flex", flexDirection: "column", gap: 22 }}>
          {qa.map(([cue, q, a], k) => (
            <div key={q} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ alignSelf: "flex-end", padding: "14px 22px 18px", borderRadius: "22px 22px 22px 6px", background: "rgba(255,255,255,0.10)", fontFamily: SANS, fontSize: 34, color: D.ink, opacity: pop(f, at("S5", cue) - 6, 30, 220, 12) }} dir="rtl">
                {q}
              </div>
              <div style={{ alignSelf: "flex-start", padding: "14px 22px 18px", borderRadius: "22px 22px 6px 22px", background: "#1F6B4A", fontFamily: SANS, fontSize: 34, color: "#fff", opacity: pop(f, at("S5", "جاهزه") - 4 + k * 6, 30, 220, 12) }} dir="rtl">
                {a}
              </div>
            </div>
          ))}
          <div style={{ textAlign: "center", fontFamily: SANS, fontSize: 32, color: D.ink2, opacity: pop(f, at("S5", "تنسخها") - 3, 30, 220, 12) }}>📋 تنسخ… وترسل</div>
        </div>
      </>
    );
  },
  S6: ({ f, acc }) => {
    const p = pop(f, at("S6", "كيسين") - 4, 30, 200, 12);
    return (
      <>
        <Beans f={f} n={10} />
        <Kinetic text="٦ · حسبة العروض" f={f} t={start("S6") + 2} size={66} top={150} color={acc} />
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, alignItems: "center", scale: String(p) }}>
          <Bag size={150} />
          <Bag size={150} />
          <Price v="بـ ٨٠ ريال؟" acc={acc} p={1} />
        </div>
        <Slam f={f} t={at("S6", "اساله") - 4} text="🧮 اسأله قبل" acc={D.ink} top={700} size={64} />
      </>
    );
  },
  S6b: ({ f, acc }) => {
    const a = pop(f, at("S6b", "خمسين") - 6, 30, 220, 12);
    const b = pop(f, at("S6b", "لاربعين") - 4, 30, 220, 12);
    const c = pop(f, at("S6b", "وعشرين") - 4, 30, 240, 10);
    return (
      <>
        <div style={{ position: "absolute", top: 250, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 20, direction: "ltr" }}>
          <Glass style={{ padding: "22px 28px", opacity: a }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontSize: 28, color: D.ink2 }}>بالسعر العادي</div>
            <div style={{ fontFamily: MONO, fontSize: 44, color: D.ink }}>2 × (45 − 20) = <b style={{ color: D.ok }}>50</b></div>
          </Glass>
          <Glass acc={D.no} on={b > 0.5} style={{ padding: "22px 28px", opacity: b }}>
            <div dir="rtl" style={{ fontFamily: SANS, fontSize: 28, color: D.ink2 }}>بالعرض «كيسين بـ ٨٠»</div>
            <div style={{ fontFamily: MONO, fontSize: 44, color: D.ink }}>80 − 40 = <b style={{ color: D.no }}>40</b></div>
          </Glass>
        </div>
        <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Price v="تحتاج +٢٥٪ طلبات" acc={acc} p={c} style={{ rotate: `${(1 - c) * -6}deg` }} />
        </div>
      </>
    );
  },
  S7: ({ f, acc }) => {
    const st = pop(f, at("S7", "راجعه") - 4, 30, 260, 9);
    return (
      <>
        <Kinetic text="بس انتبه" f={f} t={start("S7") + 2} size={84} top={260} color={acc} />
        <div style={{ position: "absolute", top: 460, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            ["منتجك", "أنت تعرف منتجك أكثر منه"],
            ["ارقامك", "الأرقام لازم تكون أرقامك"],
          ].map(([cue, t]) => (
            <Glass key={t} style={{ padding: "18px 26px", opacity: pop(f, at("S7", cue) - 4, 30, 220, 12) }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontSize: 38, color: D.ink }}>{t}</div>
            </Glass>
          ))}
        </div>
        {st > 0.01 && (
          <div style={{ position: "absolute", top: 820, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "8px 34px 16px", border: `7px solid ${D.ok}`, borderRadius: 18, color: D.ok, fontFamily: SANS, fontWeight: 700, fontSize: 60, rotate: "-8deg", scale: String(2 - st), opacity: Math.min(1, st * 1.4) }}>راجعه قبل النشر ✓</div>
          </div>
        )}
      </>
    );
  },
  S8: ({ f, l, d, acc }) => {
    const endAt = at("S8", "وتابع") - 4;
    if (f < endAt) {
      return (
        <Cam l={l} d={d}>
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 200, scale: String(pop(f, start("S8") + 2, 30, 200, 11)) }}>🔖</div>
          <Kinetic text="احفظ الفيديو… وجرّبها اليوم" f={f} t={start("S8") + 4} size={66} top={680} />
        </Cam>
      );
    }
    const logo = pop(f - endAt, 2, 30, 150, 12);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 440, height: 440, scale: String(logo), filter: `drop-shadow(0 0 60px ${acc}88)` }} />
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo) }}>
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
    <Backdrop f={0} acc={D.amber} />
    <Beans f={40} n={10} />
    <div style={{ position: "absolute", top: 180, left: 0, right: 0, display: "flex", justifyContent: "center", rotate: "-4deg" }}>
      <Bag size={380} />
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 720, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 96, lineHeight: 1.25 }}>عندك منتج؟</div>
      <div style={{ fontSize: 76, lineHeight: 1.3 }}>
        <span style={{ color: D.amber }}>٦ أشياء</span> يسويها لك Claude
      </div>
      <div style={{ display: "inline-block", marginTop: 40, padding: "10px 44px 22px", borderRadius: 24, background: D.amber, color: "#0A0A0B", fontSize: 60 }}>والأخيرة أهمها 👀</div>
    </div>
  </AbsoluteFill>
);

export const ProductSellers: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = sellersTimeline.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = sellersTimeline.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[sellersTimeline.scenes[idx - 1].id] : acc;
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
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String((["H1", "H2", "E0", "S8"].includes(sc.id) ? 1.04 : 1.16) * (1 + 0.035 * Math.min(1, l / Math.max(1, d))) + cut * 0.08), transformOrigin: "50% 12%", translate: `${(idx % 2 ? 1 : -1) * cut * 260 + Math.sin(f / 45) * 6}px ${(["H1", "H2", "E0", "S8"].includes(sc.id) ? 90 : 120) + Math.cos(f / 55) * 5}px`, filter: cut > 0.03 ? `blur(${cut * 10}px)` : undefined }}>
        <C f={f} l={l} d={d} acc={acc} idx={idx} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Header f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.85) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={sellersTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={sellersTimeline} src="audio/sellers/music/calm.mp3" />
      {sellersTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="impact" at={start("H1") + 4} />
      <Sfx name="thud" at={at("H2", "يربح") - 2} gain={0.6} />
      <Sfx name="thud" at={at("H2", "ويخسر") - 2} gain={0.6} />
      <Sfx name="pop" at={start("E0") + 4} />
      <Sfx name="ding" at={at("E0", "ريال") - 6} />
      <Sfx name="type" at={at("S1", "تعطيه") - 4} gain={0.6} />
      <Sfx name="sparkle" at={at("S1b", "زاويتك") - 4} />
      <Sfx name="check" at={at("S2", "مثل") - 4} />
      {["مشكله", "منتجك", "دعوه"].map((w) => (
        <Sfx key={w} name="pop" at={at("S3", w) - 4} gain={0.6} />
      ))}
      <Sfx name="swish" at={at("S4", "يكتب") - 4} />
      <Sfx name="pop" at={at("S5", "الرياض") - 6} gain={0.6} />
      <Sfx name="pop" at={at("S5", "استرجاع") - 6} gain={0.6} />
      <Sfx name="tick" at={at("S6", "كيسين") - 4} />
      <Sfx name="thud" at={at("S6b", "لاربعين") - 4} gain={0.7} />
      <Sfx name="impact" at={at("S6b", "وعشرين") - 4} />
      <Sfx name="impact" at={at("S7", "راجعه") - 4} gain={0.7} />
      <Sfx name="riser" at={at("S8", "وتابع") - 16} />
      <Sfx name="pop" at={at("S8", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ProductSellersThumb: React.FC = () => <Cover />;
void [ease, typed, ar, Phone, AppTop, Mark, WorkLog, PriceCard, WALL, wallImg]; // shared template parts kept for later scenes
