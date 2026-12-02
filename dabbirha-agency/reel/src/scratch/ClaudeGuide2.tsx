import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/claudeguide2-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «خليت الذكاء الاصطناعي يدير قناتي ٩ أيام… وبكم كلّف» — v3, built on the viral "experiment" pattern.
 * Dark, product-keynote look: charcoal, glass panels, one accent per chapter. Voice: Nasser.
 */
export const claudeGuide2Timeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(claudeGuide2Timeline, "audio/claudeguide2");
const T = claudeGuide2Timeline.durationInFrames;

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
const ACC: Record<string, string> = { H1: D.coral, H2: D.coral, H3: D.amber, H4: D.coral, S1: D.coral, S2: D.appAcc, S3: D.appAcc, S4: D.appAcc, S5: D.purple, S6: D.teal, S7: D.amber, S8: D.coral, S9: D.no, S10: D.coral };
const CHAP: Record<string, [string, string]> = { H1: ["", "التجربة"], H2: ["", "التجربة"], H3: ["", "التجربة"], H4: ["", "التجربة"], S1: ["", "الفريق"], S2: ["01", "العقل"], S3: ["02", "التأسيس"], S4: ["02", "التأسيس"], S5: ["03", "الصوت"], S6: ["04", "النشر"], S7: ["05", "التشغيل"], S8: ["", "اللي ما قدر يسويه"], S9: ["", "بصراحة"], S10: ["", "الختام"] };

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
const ALL: Word[] = claudeGuide2Timeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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

const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => {
    const day = Math.max(1, Math.min(9, 1 + Math.floor(interpolate(f, [start("H1") + 6, at("H1", "ايام") + 10], [0, 8.99], clamp))));
    const flip = (f % 4) / 4;
    const tags = pop(f, at("H1", "تيك") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d} from={1.12} to={1}>
        <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", direction: "ltr", gap: 30, alignItems: "baseline" }}>
          <span style={{ fontFamily: MONO, fontSize: 60, color: D.ink2, letterSpacing: 8 }}>DAY</span>
          <span style={{ fontFamily: MONO, fontWeight: 500, fontSize: 360, color: D.ink, lineHeight: 1, textShadow: `0 0 80px ${acc}88`, translate: day < 9 ? `0px ${flip * -6}px` : undefined }}>0{day}</span>
        </div>
        <Kinetic text="خليت Claude يدير قناتنا" f={f} t={at("H1", "خليت") - 4} size={84} top={790} />
        <div style={{ position: "absolute", top: 960, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
          {["TikTok", "YouTube"].map((t) => (
            <div key={t} style={{ padding: "10px 30px", borderRadius: 16, border: `2px solid ${acc}`, fontFamily: MONO, fontSize: 38, color: D.ink, scale: String(tags), background: `${acc}22` }}>
              {t}
            </div>
          ))}
        </div>
      </Cam>
    );
  },
  H2: ({ f, l, d, acc }) => {
    const t0 = start("H2") + 2;
    const cnt = Math.round(interpolate(f, [t0, at("H2", "فيديو") + 6], [0, 24], clamp));
    const strike = pop(f, at("H2", "مونتاج") - 2, 30, 240, 11);
    const z = interpolate(l, [0, d], [1.25, 0.92], { ...clamp, easing: smooth });
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ scale: String(z), transformOrigin: "50% 45%" }}>
          <div style={{ position: "absolute", top: 230, left: 60, right: 60, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12, direction: "ltr" }}>
            {Array.from({ length: WALL }).map((_, k) => {
              const p = pop(f, t0 + k * 2, 30, 260, 13);
              return (
                <div key={k} style={{ aspectRatio: "9/16", borderRadius: 12, overflow: "hidden", scale: String(p), opacity: Math.min(1, p * 1.5), boxShadow: "0 10px 30px rgba(0,0,0,0.6)", border: `1px solid ${D.glassB}` }}>
                  <Img src={wallImg(k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,11,0) 35%, rgba(10,10,11,0.85) 62%, rgba(10,10,11,0.95) 100%)" }} />
        <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 24, direction: "rtl" }}>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 220, color: D.ink, textShadow: `0 0 80px ${acc}99` }}>{ar(cnt)}</span>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 80, color: D.ink2 }}>فيديو</span>
        </div>
        {strike > 0.01 && (
          <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ position: "relative", padding: "8px 34px 16px", borderRadius: 18, background: D.glass, border: `1.5px solid ${D.glassB}`, fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.ink2, scale: String(strike) }}>
              برنامج مونتاج: صفر
              <div style={{ position: "absolute", left: 12, right: 12, top: "52%", height: 6, borderRadius: 3, background: D.no, scale: `${ease(f, at("H2", "مونتاج") + 4, at("H2", "مونتاج") + 14)} 1`, transformOrigin: "right" }} />
            </div>
          </div>
        )}
      </AbsoluteFill>
    );
  },
  H3: ({ f, l, d, acc }) => {
    const t = at("H3", "وعشرين") - 4;
    const p = interpolate(f, [t, t + 10], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
    const v = Math.round(interpolate(f, [t, t + 18], [0, 26], clamp));
    const shake = f > t + 8 && f < t + 20 ? Math.sin(f * 2.9) * 10 * (1 - (f - t - 8) / 12) : 0;
    return (
      <Cam l={l} d={d} from={1} to={1.05}>
        <Kinetic text="والتكلفة؟" f={f} t={start("H3") + 2} size={90} top={360} color={D.ink2} />
        {Array.from({ length: 30 }).map((_, k) => {
          const a = random(`h3a${k}`) * Math.PI * 2;
          const r = (1 - p) * (300 + random(`h3r${k}`) * 400);
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 4, top: 760 + Math.sin(a) * r - 4, width: 8, height: 8, borderRadius: 4, background: acc, opacity: p < 1 ? 0.9 : 0 }} />;
        })}
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", translate: `${shake}px 0px` }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 330, color: acc, opacity: p, scale: String(1.6 - 0.6 * p), textShadow: `0 0 120px ${acc}AA`, direction: "ltr" }}>${v}</div>
        </div>
        <Kinetic text="بالشهر" f={f} t={at("H3", "بالشهر") - 4} size={80} top={1010} />
      </Cam>
    );
  },
  H4: ({ f, l, d, acc }) => {
    const lockP = pop(f, at("H4", "الاخير") - 4, 30, 200, 11);
    const shake = Math.sin(f * 1.3) * 3 * lockP;
    return (
      <Cam l={l} d={d}>
        <Kinetic text="الطريقة كاملة" f={f} t={start("H4") + 4} size={96} top={330} />
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", rotate: `${shake}deg` }}>
          <Glass acc={acc} on={lockP > 0.5} style={{ width: 360, height: 360, display: "grid", placeItems: "center", scale: String(lockP), borderRadius: 80 }}>
            <div style={{ position: "relative" }}>
              <Ic n="lock" size={190} color={acc} w={1.6} />
              <div style={{ position: "absolute", top: 92, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 70, color: D.ink }}>؟</div>
            </div>
          </Glass>
        </div>
        <Kinetic text="الشي الوحيد اللي ما قدر يسويه" f={f} t={at("H4", "الوحيد") - 6} size={62} top={1000} color={D.ink2} />
      </Cam>
    );
  },
  S1: ({ f, l, d, acc }) => {
    const roles: [string, string, string, number, number][] = [
      ["فكره", "bulb", "فكرة", 300, 420],
      ["وكتابه", "pen", "كتابة", 780, 420],
      ["وتصميم", "film", "تصميم", 300, 900],
      ["ونشر", "send", "نشر", 780, 900],
    ];
    const hub = pop(f, at("S1", "يمسكها") - 6, 30, 200, 12);
    return (
      <Cam l={l} d={d}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {roles.map(([cue, , , x, y]) => {
            const p = ease(f, at("S1", "يمسكها") - 6, at("S1", "يمسكها") + 10);
            const len = Math.hypot(540 - x, 660 - y);
            return <line key={cue} x1={540} y1={660} x2={x} y2={y + 110} stroke={acc} strokeWidth={4} strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={0.8} />;
          })}
        </svg>
        {roles.map(([cue, ic, lb, x, y]) => {
          const t = at("S1", cue) - 4;
          const p = pop(f, t, 30, 220, 13);
          const on = f >= t && f < t + 24;
          return (
            <div key={lb} style={{ position: "absolute", left: x - 170, top: y, width: 340, scale: String(p), opacity: Math.min(1, p * 1.5) }}>
              <Glass acc={acc} on={on || hub > 0.5} style={{ padding: "34px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Ic n={ic} size={80} color={on || hub > 0.5 ? acc : D.ink} w={1.6} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: D.ink }}>{lb}</div>
              </Glass>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 540 - 120, top: 660 - 120, width: 240, height: 240, borderRadius: 120, background: `radial-gradient(circle, ${acc}, #7A2A18)`, display: "grid", placeItems: "center", scale: String(hub), boxShadow: `0 0 100px ${acc}` }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: "#fff", direction: "ltr" }}>✻ Claude</div>
        </div>
      </Cam>
    );
  },
  S2: ({ f, l, acc, idx }) => {
    const tCode = at("S2", "كود") + 2;
    const tGit = at("S2", "هب") - 2;
    return (
      <AbsoluteFill>
        <Phone x={330} s={0.86} l={l} dir={idx % 2 ? -1 : 1}>
          <AppTop title="Claude" />
          <div style={{ position: "absolute", top: 166, left: 110, right: 110, height: 60, borderRadius: 30, background: "#2A2926", display: "flex", padding: 5, direction: "ltr" }}>
            {["Chat", "Code"].map((t, i) => {
              const on = (f >= tCode ? 1 : 0) === i;
              return (
                <div key={t} style={{ flex: 1, borderRadius: 25, display: "grid", placeItems: "center", background: on ? "#3A3833" : "transparent", fontFamily: SANS, fontWeight: 700, fontSize: 24, color: on ? D.appInk : "#8E8A80" }}>
                  {t}
                </div>
              );
            })}
          </div>
          {f >= tCode && (
            <div style={{ position: "absolute", top: 270, left: 28, right: 28, display: "flex", flexDirection: "column", gap: 16, direction: "ltr", opacity: ease(f, tCode, tCode + 8) }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: D.appInk }}>Claude Code</div>
              <div style={{ height: 64, borderRadius: 16, display: "grid", placeItems: "center", background: f >= tGit + 10 ? D.ok : D.appInk, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>{f >= tGit + 10 ? "✓ GitHub connected" : "Connect GitHub"}</div>
              {f >= tGit + 10 &&
                ["my-channel", "website"].map((r, i) => (
                  <div key={r} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 20px", borderRadius: 18, border: `2px solid ${i === 0 ? D.appAcc : D.appLine}`, fontFamily: MONO, fontSize: 24, color: D.appInk }}>
                    <Ic n="folder" size={28} color={i === 0 ? D.appAcc : "#8E8A80"} /> {r}
                  </div>
                ))}
            </div>
          )}
        </Phone>
        <PriceCard f={f} t={at("S2", "برو") - 4} img="claude-pro" url="claude.com/pricing" price={20} acc={acc} x={800} y={330} w={380} />
      </AbsoluteFill>
    );
  },
  S3: ({ f, l, acc, idx }) => {
    const t0 = start("S3") + 4;
    const prompt = "ثبّت Remotion، وركّب مهارات الموشن والمحتوى، وسوّ لي ٤ وكلاء (مسوّق، كاتب، مصمم، ناشر)، واكتب CLAUDE.md بلهجتنا وجمهورنا وقواعدنا.";
    const sent = at("S3", "ثبت") - 2;
    const steps: Step[] = [
      { t: at("S3", "ريموشن") - 2, text: "npm install remotion" },
      { t: at("S3", "المهارات") - 2, text: ".claude/skills  ×20" },
      { t: at("S3", "وكلاء") - 2, text: ".claude/agents  ×4" },
      { t: at("S3", "القواعد") - 2, text: "CLAUDE.md" },
    ];
    return (
      <AbsoluteFill>
        <Phone l={l} dir={idx % 2 ? -1 : 1} s={0.95} y={260}>
          <AppTop title="my-channel" sub="Claude Code · main" />
          <div style={{ position: "absolute", top: 180, left: 24, right: 24, display: "flex", flexDirection: "column", gap: 18 }}>
            {f >= sent && (
              <div style={{ display: "flex", justifyContent: "flex-end", opacity: ease(f, sent, sent + 8) }}>
                <div dir="rtl" style={{ maxWidth: 460, padding: "14px 20px 18px", borderRadius: "22px 22px 6px 22px", background: "#2E2C28", fontFamily: SANS, fontSize: 21, lineHeight: 1.5, color: D.appInk, unicodeBidi: "plaintext" }}>
                  {prompt}
                </div>
              </div>
            )}
            {f >= sent + 10 && (
              <div>
                <Mark />
                <WorkLog f={f} steps={steps} />
              </div>
            )}
          </div>
          {f < sent && (
            <div style={{ position: "absolute", left: 18, right: 18, bottom: 28, minHeight: 250, borderRadius: 26, background: "#2A2926", border: `2px solid ${D.appAcc}`, padding: "18px 22px 64px" }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontSize: 24, lineHeight: 1.5, color: D.appInk, unicodeBidi: "plaintext" }}>{typed(prompt, f, t0, prompt.length / Math.max(10, sent - t0 - 4))}</div>
              <div style={{ position: "absolute", left: 16, bottom: 12, width: 48, height: 48, borderRadius: 24, background: D.appAcc, display: "grid", placeItems: "center" }}>
                <Ic n="arrowUp" size={26} color="#fff" />
              </div>
            </div>
          )}
        </Phone>
        <div style={{ position: "absolute", top: 230, right: 60, scale: String(pop(f, start("S3") + 4, 30, 220, 12)) }}>
          <div style={{ padding: "8px 22px 12px", borderRadius: 14, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 32 }}>رسالة وحدة</div>
        </div>
      </AbsoluteFill>
    );
  },
  S4: ({ f, l, d, acc }) => {
    const rows: [string, string, string][] = [
      ["لهجتك", "اللهجة", "سعودية ١٠٠٪"],
      ["وجمهورك", "الجمهور", "٢٠–٤٥ سنة"],
      ["والممنوعات", "الممنوعات", "نصايح عامة ✕"],
    ];
    const doc = pop(f, start("S4") + 2, 30, 180, 15);
    const scanT = at("S4", "فيديو") - 6;
    const scan = interpolate(f, [scanT, scanT + 30], [0, 1], clamp);
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 330, left: 120, right: 120, scale: String(0.85 + 0.15 * doc), opacity: doc, transform: `perspective(1800px) rotateX(${(1 - doc) * 25}deg)` }}>
          <Glass acc={acc} on style={{ padding: "34px 40px", position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
              <Ic n="doc" size={56} color={acc} />
              <div style={{ fontFamily: MONO, fontSize: 46, color: D.ink, direction: "ltr" }}>CLAUDE.md</div>
              <div style={{ marginRight: "auto", fontFamily: SANS, fontSize: 30, color: acc }}>السر</div>
            </div>
            {rows.map(([cue, k, v]) => {
              const p = ease(f, at("S4", cue) - 4, at("S4", cue) + 6);
              return (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "18px 0 22px", borderTop: `1px solid ${D.glassB}`, fontFamily: SANS, fontSize: 44, opacity: p, translate: `${(1 - p) * -50}px 0px` }}>
                  <span style={{ fontWeight: 700, color: D.ink }}>{k}</span>
                  <span style={{ color: D.ink2 }}>{v}</span>
                </div>
              );
            })}
            {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 5, background: acc, boxShadow: `0 0 40px ${acc}` }} />}
          </Glass>
        </div>
        {f >= scanT && (
          <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, direction: "ltr" }}>
            {Array.from({ length: 6 }).map((_, k) => (
              <div key={k} style={{ width: 110, height: 196, borderRadius: 12, overflow: "hidden", border: `2px solid ${acc}`, scale: String(pop(f, scanT + 10 + k * 3, 30, 260, 13)) }}>
                <Img src={wallImg(k * 3 + 1)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ))}
          </div>
        )}
      </Cam>
    );
  },
  S5: ({ f, l, acc, idx }) => {
    const tSec = at("S5", "والمفتاح") - 4;
    const no = pop(f, at("S5", "الشات") - 2, 30, 240, 11);
    return (
      <AbsoluteFill>
        <PriceCard f={f} t={at("S5", "لابز") - 4} img="eleven-starter" url="elevenlabs.io/pricing" price={6} suffix="/ شهر" acc={acc} x={300} y={300} w={380} />
        {f >= tSec - 2 && (
          <div style={{ position: "absolute", top: 380, left: 530, width: 480, opacity: ease(f, tSec, tSec + 10), transform: `perspective(1600px) rotateY(${(1 - ease(f, tSec, tSec + 14)) * 60}deg)` }}>
            <Glass acc={acc} on style={{ padding: "28px 30px", direction: "ltr" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: D.ink, marginBottom: 18 }}>
                <Ic n="key" size={36} color={acc} /> Network secrets
              </div>
              {[
                ["Host", "api.elevenlabs.io"],
                ["Value", "••••••••••••"],
              ].map(([k, v], i) => (
                <div key={k} style={{ marginBottom: 14 }}>
                  <div style={{ fontFamily: SANS, fontSize: 20, color: D.ink2, marginBottom: 6 }}>{k}</div>
                  <div style={{ padding: "14px 16px", borderRadius: 12, background: "rgba(0,0,0,0.4)", border: `1.5px solid ${i ? acc : D.glassB}`, fontFamily: MONO, fontSize: 24, color: D.ink }}>{typed(v, f, tSec + 8 + i * 14, 1.5)}</div>
                </div>
              ))}
              <div style={{ height: 56, borderRadius: 14, display: "grid", placeItems: "center", background: f > tSec + 40 ? D.ok : acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>{f > tSec + 40 ? "✓ Saved" : "Save"}</div>
            </Glass>
          </div>
        )}
        {no > 0.01 && (
          <div style={{ position: "absolute", top: 1010, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 34px 18px", borderRadius: 20, background: D.no, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 46, scale: String(no), rotate: "-3deg", boxShadow: `0 20px 60px ${D.no}77` }}>
              <Ic n="x" size={44} color="#0A0A0B" w={3} /> مو في الشات
            </div>
          </div>
        )}
      </AbsoluteFill>
    );
  },
  S6: ({ f, l, d, acc }) => {
    const items: [string, string, string][] = [
      ["ميتريكول", "Metricool", "plug"],
      ["كيو", "vidIQ", "plug"],
      ["تيك", "TikTok", "play"],
      ["ويوتيوب", "YouTube", "play"],
    ];
    const free = pop(f, at("S6", "ببلاش") - 2, 30, 240, 11);
    const done = pop(f, at("S6", "وخلاص") - 2, 30, 240, 10);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 280, left: 120, right: 120, display: "flex", flexDirection: "column", gap: 22, direction: "ltr" }}>
          {items.map(([cue, n, ic], k) => {
            const t = at("S6", cue) - 4;
            const p = pop(f, t, 30, 220, 13);
            const on = f >= t + 14;
            return (
              <div key={n} style={{ translate: `${(1 - p) * (k % 2 ? 300 : -300)}px 0px`, opacity: Math.min(1, p * 1.5) }}>
                <Glass acc={acc} on={on} style={{ padding: "26px 30px", display: "flex", alignItems: "center", gap: 22 }}>
                  <div style={{ width: 76, height: 76, borderRadius: 20, background: on ? `${acc}33` : D.glass, display: "grid", placeItems: "center" }}>
                    <Ic n={ic} size={42} color={on ? acc : D.ink} />
                  </div>
                  <div style={{ flex: 1, fontFamily: MONO, fontSize: 44, color: D.ink }}>{n}</div>
                  <div style={{ padding: "10px 22px", borderRadius: 14, background: on ? acc : "transparent", border: `2px solid ${on ? acc : D.glassB}`, color: on ? "#0A0A0B" : D.ink2, fontFamily: SANS, fontWeight: 700, fontSize: 26 }}>{on ? "✓ متصل" : "اتصال"}</div>
                </Glass>
              </div>
            );
          })}
        </div>
        {free > 0.01 && (
          <div style={{ position: "absolute", top: 1010, left: 150, rotate: "-6deg", scale: String(free) }}>
            <div style={{ padding: "10px 30px 16px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 56, boxShadow: `0 20px 60px ${acc}88` }}>ببلاش</div>
          </div>
        )}
        {done > 0.01 && (
          <div style={{ position: "absolute", top: 1010, right: 170, display: "flex", justifyContent: "center", scale: String(done) }}>
            <div style={{ width: 130, height: 130, borderRadius: 65, background: D.ok, display: "grid", placeItems: "center", boxShadow: `0 0 70px ${D.ok}` }}>
              <Ic n="check" size={80} color="#0A0A0B" w={3} />
            </div>
          </div>
        )}
      </Cam>
    );
  },
  S7: ({ f, l, d, acc }) => {
    const stages: [string, string, string][] = [
      ["برودوس", "bulb", "/produce"],
      ["يكتب", "pen", "سكربت"],
      ["تعتمد", "check", "اعتماد"],
      ["الصوت", "mic", "صوت"],
      ["ويرندر", "film", "رندر"],
      ["ويجدول", "calendar", "جدولة"],
    ];
    const ys = stages.map((_, k) => 290 + k * 150);
    const firstT = at("S7", "برودوس") - 4;
    const lastT = at("S7", "ويجدول");
    const pulse = interpolate(f, [firstT, lastT], [0, stages.length - 1], clamp);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", left: 540 - 3, top: ys[0] + 50, width: 6, height: ys[ys.length - 1] - ys[0], background: D.glassB, borderRadius: 3 }} />
        <div style={{ position: "absolute", left: 540 - 3, top: ys[0] + 50, width: 6, height: (ys[ys.length - 1] - ys[0]) * (pulse / (stages.length - 1)), background: acc, borderRadius: 3, boxShadow: `0 0 30px ${acc}` }} />
        {stages.map(([cue, ic, lb], k) => {
          const t = at("S7", cue) - 4;
          const on = f >= t;
          const p = pop(f, t, 30, 240, 12);
          const left = k % 2 === 0;
          return (
            <div key={lb} style={{ position: "absolute", top: ys[k], left: 0, right: 0 }}>
              <div style={{ position: "absolute", left: 540 - 50, width: 100, height: 100, borderRadius: 50, background: on ? acc : "#1A1A1C", border: `3px solid ${on ? acc : D.glassB}`, display: "grid", placeItems: "center", boxShadow: on ? `0 0 50px ${acc}` : "none", scale: String(on ? 0.8 + 0.2 * p : 0.8) }}>
                <Ic n={ic} size={48} color={on ? "#0A0A0B" : D.ink2} />
              </div>
              <div style={{ position: "absolute", top: 22, [left ? "right" : "left"]: 600, fontFamily: lb.startsWith("/") ? MONO : SANS, fontWeight: 700, fontSize: 48, color: on ? D.ink : D.muted, opacity: on ? Math.min(1, p * 1.4) : 0.4, translate: `${(1 - (on ? p : 0)) * (left ? -40 : 40)}px 0px` }}>
                {lb}
              </div>
            </div>
          );
        })}
      </Cam>
    );
  },
  S8: ({ f, l, d, acc }) => {
    const open = ease(f, at("S8", "يعرف") - 4, at("S8", "يعرف") + 10);
    const heart = pop(f, at("S8", "جمهورك") - 2, 30, 200, 11);
    const you = pop(f, at("S8", "عليك") - 2, 30, 260, 10);
    return (
      <Cam l={l} d={d} from={1.1} to={1}>
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Glass acc={acc} on style={{ width: 340, height: 340, display: "grid", placeItems: "center", borderRadius: 80 }}>
            <div style={{ translate: `0px ${open * -20}px` }}>
              <Ic n={open > 0.5 ? "unlock" : "lock"} size={180} color={acc} w={1.6} />
            </div>
          </Glass>
        </div>
        {heart > 0.01 && (
          <div style={{ position: "absolute", top: 700, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20, alignItems: "center", scale: String(heart) }}>
            <Ic n="heart" size={70} color={acc} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink }}>وش يعجب جمهورك</div>
          </div>
        )}
        {you > 0.01 && (
          <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, direction: "rtl", scale: String(you) }}>
            {[
              ["bulb", "الفكرة"],
              ["eye", "المراجعة"],
            ].map(([ic, t]) => (
              <Glass key={t} acc={acc} on style={{ padding: "16px 30px 22px", display: "flex", alignItems: "center", gap: 14 }}>
                <Ic n={ic} size={46} color={acc} />
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: D.ink }}>{t}</span>
              </Glass>
            ))}
            <div style={{ alignSelf: "center", padding: "10px 30px 16px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 52 }}>= عليك</div>
          </div>
        )}
      </Cam>
    );
  },
  S9: ({ f, l, d, acc }) => {
    const fake = pop(f, start("S9") + 4, 30, 200, 13);
    const stamp = pop(f, at("S9", "تصدقه") - 2, 30, 260, 9);
    const tool = pop(f, at("S9", "اداه") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", scale: String(fake) }}>
            <Glass style={{ padding: "30px 60px", direction: "rtl" }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 110, color: D.ink2, direction: "ltr" }}>$10,000 / mo</div>
              <div style={{ fontFamily: SANS, fontSize: 40, color: D.muted, textAlign: "center" }}>«من أول شهر»</div>
            </Glass>
            {stamp > 0.01 && (
              <div style={{ position: "absolute", top: 30, left: 40, padding: "6px 30px 14px", border: `8px solid ${acc}`, borderRadius: 18, color: acc, fontFamily: SANS, fontWeight: 700, fontSize: 90, rotate: "-12deg", scale: String(2.2 - 1.2 * stamp), opacity: Math.min(1, stamp * 1.4), background: "rgba(10,10,11,0.8)" }}>لا تصدقه</div>
            )}
          </div>
        </div>
        {tool > 0.01 && (
          <div dir="rtl" style={{ position: "absolute", top: 800, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, scale: String(tool) }}>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 72, color: D.ink }}>أداة</span>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 72, color: D.muted, textDecoration: "line-through" }}>معجزة</span>
          </div>
        )}
      </Cam>
    );
  },
  S10: ({ f, l, d, acc }) => {
    const endAt = at("S10", "وتابع") - 4;
    if (f < endAt) {
      const desc = pop(f, start("S10") + 4, 30, 200, 13);
      return (
        <Cam l={l} d={d}>
          <div style={{ position: "absolute", top: 320, left: 140, right: 140, scale: String(desc) }}>
            <Glass acc={acc} on style={{ padding: "30px 34px" }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: acc, marginBottom: 14 }}>
                ⬇ في الوصف
              </div>
              <div dir="rtl" style={{ fontFamily: SANS, fontSize: 30, lineHeight: 1.6, color: D.ink2, unicodeBidi: "plaintext" }}>
                «ثبّت Remotion، وركّب مهارات الموشن والمحتوى، وسوّ لي ٤ وكلاء…»
              </div>
            </Glass>
          </div>
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink, opacity: pop(f, at("S10", "بالتعليقات") - 2, 30, 220, 12) }}>
              <Ic n="comment" size={56} color={acc} /> اكتب الخطوة بالتعليقات
            </div>
          </div>
        </Cam>
      );
    }
    const e = f - endAt;
    const logo = pop(e, 2, 30, 150, 12);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: `0 0 120px ${acc}88` }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.03 * Math.sin(f / 5))) }}>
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
    <Backdrop f={0} acc={D.coral} />
    <div style={{ position: "absolute", top: 150, left: 50, right: 50, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, opacity: 0.35, direction: "ltr" }}>
      {Array.from({ length: 18 }).map((_, k) => (
        <div key={k} style={{ aspectRatio: "9/16", borderRadius: 10, overflow: "hidden" }}>
          <Img src={wallImg(k)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      ))}
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,11,0.2) 0%, rgba(10,10,11,0.9) 55%)" }} />
    <div dir="rtl" style={{ position: "absolute", top: 820, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 86, lineHeight: 1.25 }}>خليت الذكاء الاصطناعي</div>
      <div style={{ fontSize: 86, lineHeight: 1.25 }}>
        يدير قناتي <span style={{ color: D.coral }}>٩ أيام</span>
      </div>
      <div style={{ display: "inline-block", marginTop: 40, padding: "10px 44px 22px", borderRadius: 24, background: D.coral, color: "#0A0A0B", fontSize: 64 }}>وكلّف $26 بس</div>
    </div>
  </AbsoluteFill>
);

export const ClaudeGuide2: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = claudeGuide2Timeline.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = claudeGuide2Timeline.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[claudeGuide2Timeline.scenes[idx - 1].id] : acc;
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

      <Voices timeline={claudeGuide2Timeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={claudeGuide2Timeline} src="audio/claudeguide2/music/calm.mp3" />
      {claudeGuide2Timeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="tick" at={start("H1") + 6} />
      <Sfx name="sparkle" at={start("H2") + 2} />
      <Sfx name="swish" at={at("H2", "مونتاج") + 4} />
      <Sfx name="impact" at={at("H3", "وعشرين") + 4} />
      <Sfx name="riser" at={at("H4", "الاخير") - 16} gain={0.5} />
      <Sfx name="thud" at={at("H4", "الاخير") - 4} />
      {["فكره", "وكتابه", "وتصميم", "ونشر"].map((w) => (
        <Sfx key={w} name="pop" at={at("S1", w) - 4} gain={0.6} />
      ))}
      <Sfx name="level" at={at("S1", "يمسكها") - 6} />
      <Sfx name="ding" at={at("S2", "برو") + 10} />
      <Sfx name="tick" at={at("S2", "كود") + 2} />
      <Sfx name="type" at={start("S3") + 4} />
      <Sfx name="enter" at={at("S3", "ثبت") - 2} />
      <Sfx name="riser" at={at("S4", "فيديو") - 12} gain={0.5} />
      <Sfx name="ding" at={at("S5", "لابز") + 10} />
      <Sfx name="thud" at={at("S5", "الشات") - 2} />
      <Sfx name="check" at={at("S6", "ميتريكول") + 10} />
      <Sfx name="check" at={at("S6", "كيو") + 10} />
      <Sfx name="check" at={at("S6", "تيك") + 10} />
      <Sfx name="check" at={at("S6", "ويوتيوب") + 10} />
      <Sfx name="impact" at={at("S6", "وخلاص") - 2} gain={0.6} />
      {["برودوس", "يكتب", "تعتمد", "الصوت", "ويرندر", "ويجدول"].map((w) => (
        <Sfx key={w} name="tick" at={at("S7", w) - 4} gain={0.7} />
      ))}
      <Sfx name="sparkle" at={at("S8", "يعرف") - 4} />
      <Sfx name="impact" at={at("S8", "عليك") - 2} />
      <Sfx name="impact" at={at("S9", "تصدقه") - 2} />
      <Sfx name="riser" at={at("S10", "وتابع") - 16} />
      <Sfx name="pop" at={at("S10", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ClaudeGuide2Thumb: React.FC = () => <Cover />;
