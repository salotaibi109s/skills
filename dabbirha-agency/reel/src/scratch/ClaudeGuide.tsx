import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/claudeguide-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { Backdrop, Card, MONO, P, SANS } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, Voices } from "./kit";

/** «قناة كاملة… بدون برنامج مونتاج» — Claude Code + tools + connectors explainer. Dark/red template, voice: Nasser. */
export const claudeGuideTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(claudeGuideTimeline, "audio/claudeguide");
const T = claudeGuideTimeline.durationInFrames;

// ------------------------------------------------------------ icons (line, 24px grid)
const ICON: Record<string, string[]> = {
  play: ["M9 7.5l8 4.5-8 4.5z"],
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14", "M4 9h4", "M16 9h4", "M4 15h4", "M16 15h4"],
  doc: ["M6 3h9l4 4v14H6z", "M15 3v4h4", "M9 12h7", "M9 16h7"],
  gear: ["M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3", "M4.9 4.9l2.1 2.1", "M17 17l2.1 2.1", "M4.9 19.1l2.1-2.1", "M17 7l2.1-2.1"],
  plug: ["M9 3v5", "M15 3v5", "M6 8h12v3a6 6 0 0 1-12 0z", "M12 17v4"],
  term: ["M3 5h18v14H3z", "M7 10l3 2-3 2", "M12 15h5"],
  cloud: ["M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z"],
  link: ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1", "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"],
  phone: ["M7 2h10v20H7z", "M11 18.5h2"],
  pen: ["M4 20l4-1 11-11-3-3L5 16z", "M14 7l3 3"],
  send: ["M4 12l16-8-6 16-3-7z", "M11 13l9-9"],
  trend: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  warn: ["M12 3l10 18H2z", "M12 10v5", "M12 18h.01"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  mic: ["M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z", "M6 11a6 6 0 0 0 12 0", "M12 17v3.5"],
  comment: ["M4 5h16v11H9l-5 4z"],
  calendar: ["M4 6h16v14H4z", "M4 10h16", "M8 3v4", "M16 3v4"],
  chart: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  search: ["M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14z", "M16 16l5 5"],
  battery: ["M3 7h16v10H3z", "M21 10v4"],
  bolt: ["M13 2L4 14h7l-1 8 9-12h-7z"],
  hand: ["M8 13V5a1.5 1.5 0 0 1 3 0v6", "M11 11V4a1.5 1.5 0 0 1 3 0v7", "M14 11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1.2-5.5-3.5L3.6 14.6a1.5 1.5 0 0 1 2.5-1.7L8 15"],
};
const Line: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 48, color = P.ink, w = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);
const Ring: React.FC<{ icon: string; label?: string; sub?: string; p: number; color?: string; size?: number; fill?: boolean; glow?: number }> = ({ icon, label, sub, p, color = P.clay, size = 120, fill, glow = 0 }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: Math.min(1, p * 1.4), scale: String(Math.max(0, 0.6 + 0.4 * p)) }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, border: `3px solid ${color}`, background: fill ? color : "rgba(255,0,51,0.06)", display: "grid", placeItems: "center", boxShadow: `0 0 ${30 + glow * 50}px ${color}${glow > 0.3 ? "AA" : "33"}` }}>
      <Line n={icon} size={size * 0.46} color={fill ? "#fff" : color} />
    </div>
    {label && (
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: P.ink, whiteSpace: "nowrap" }}>
        {label}
      </div>
    )}
    {sub && <div style={{ fontFamily: MONO, fontSize: 22, color: P.ink2, whiteSpace: "nowrap", direction: "ltr" }}>{sub}</div>}
  </div>
);
const Pill: React.FC<{ p: number; text: string; color?: string; style?: React.CSSProperties; size?: number }> = ({ p, text, color = P.clay, style, size = 36 }) =>
  p > 0.01 ? (
    <div dir="rtl" style={{ display: "inline-block", padding: "8px 26px 14px", borderRadius: 999, background: color, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: size, scale: String(p), whiteSpace: "nowrap", ...style }}>
      {text}
    </div>
  ) : null;
/** A tool name as plain text (no logos). */
const Tag: React.FC<{ p: number; text: string; red?: boolean; style?: React.CSSProperties; size?: number }> = ({ p, text, red, style, size = 30 }) =>
  p > 0.01 ? (
    <div style={{ display: "inline-flex", alignItems: "center", padding: "8px 22px 10px", borderRadius: 14, border: `2px solid ${red ? P.clay : P.border}`, background: red ? P.claySoft : P.card, color: P.ink, fontFamily: MONO, fontWeight: 500, fontSize: size, direction: "ltr", whiteSpace: "nowrap", scale: String(p), ...style }}>
      {text}
    </div>
  ) : null;
const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>{children}</div>;
const typed = (s: string, f: number, t0: number, cps = 1.4) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - t0) * cps))));

/** Terminal window: each line types its command at `at`, then shows its output. */
type TL = { cmd: string; out?: string; at: number; ok?: boolean };
const Term: React.FC<{ f: number; lines: TL[]; w?: number; title?: string; p?: number; size?: number }> = ({ f, lines, w = 920, title = "terminal", p = 1, size = 32 }) => (
  <Card style={{ width: w, padding: 0, overflow: "hidden", scale: String(0.85 + 0.15 * p), opacity: Math.min(1, p * 1.5), boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 20px", background: P.paper2, direction: "ltr" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
      ))}
      <div style={{ marginLeft: 16, fontFamily: MONO, fontSize: 22, color: P.muted }}>{title}</div>
    </div>
    <div style={{ padding: "22px 28px 28px", direction: "ltr", fontFamily: MONO, fontSize: size, lineHeight: 1.55, minHeight: 60 }}>
      {lines.map((ln, i) => {
        if (f < ln.at) return null;
        const t = typed(ln.cmd, f, ln.at, 1.6);
        const done = t.length === ln.cmd.length;
        const outAt = ln.at + ln.cmd.length / 1.6 + 8;
        const last = i === lines.length - 1 || f < lines[i + 1].at;
        return (
          <div key={i}>
            {ln.cmd && <div style={{ color: P.ink, whiteSpace: "pre" }}>
              <span style={{ color: P.clay }}>$ </span>
              {t}
              {last && !done && <span style={{ background: P.ink, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }}>&nbsp;</span>}
            </div>}
            {ln.out && f >= outAt && <div style={{ color: ln.ok === false ? P.clay : P.sage, whiteSpace: "pre" }}>{ln.out}</div>}
          </div>
        );
      })}
    </div>
  </Card>
);

/** Animated line between two points (draws in with p). */
const Wire: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color?: string; dash?: boolean; f?: number }> = ({ x1, y1, x2, y2, p, color = P.clay, dash, f = 0 }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1080} height={1920}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={5} strokeLinecap="round" strokeDasharray={dash ? "14 14" : `${len}`} strokeDashoffset={dash ? -f * 2 : len * (1 - p)} opacity={dash ? p : 1} />
    </svg>
  );
};

// ------------------------------------------------------------ chapter bar + captions
const CHAPTERS: [string, string][] = [
  ["S01", "المقدمة"],
  ["S03", "الخريطة"],
  ["S04", "١ · التثبيت"],
  ["S06", "٢ · الدستور"],
  ["S07", "٣ · الفريق"],
  ["S09", "٤ · الاستوديو"],
  ["S11", "٥ · الربط"],
  ["S13", "٦ · أمر واحد"],
  ["S15", "٧ · بصراحة"],
  ["S16", "الختام"],
];
const mm = (f: number) => {
  const s = Math.floor(f / 30);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const ChapterBar: React.FC<{ f: number }> = ({ f }) => {
  const left = 60;
  const width = 960;
  const x = (fr: number) => left + (fr / T) * width;
  let title = CHAPTERS[0][1];
  CHAPTERS.forEach(([id, t]) => {
    if (f >= start(id)) title = t;
  });
  return (
    <>
      {CHAPTERS.map(([id], i) => {
        const a = x(start(id)) + (i ? 4 : 0);
        const bF = i < CHAPTERS.length - 1 ? start(CHAPTERS[i + 1][0]) : T;
        const b = x(bF) - 4;
        const fill = Math.max(0, Math.min(1, (f - start(id)) / Math.max(1, bF - start(id))));
        return (
          <div key={id} style={{ position: "absolute", left: a, top: 110, width: b - a, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: P.clay }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: x(f) - 11, top: 103, width: 22, height: 22, borderRadius: 11, background: P.clay, boxShadow: "0 0 14px rgba(255,0,51,0.9)" }} />
      <div style={{ position: "absolute", left, top: 140, width, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: SANS, fontSize: 30, color: P.ink2 }}>
        <div dir="ltr" style={{ fontFamily: MONO }}>
          {mm(f)} / {mm(T)}
        </div>
        <div dir="rtl" style={{ fontWeight: 700, color: P.ink }}>
          {title}
        </div>
      </div>
    </>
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
    <div dir="rtl" style={{ position: "absolute", top, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 76, lineHeight: 1.45, scale: String(1.08 - 0.08 * punch) }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 10, stiffness: 340, mass: 0.45 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 40}px`, scale: String((0.5 + 0.5 * s) * (active ? 1.08 : 1)), color: "#fff", unicodeBidi: "isolate", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
            {active && <span style={{ position: "absolute", left: "-6%", right: "-6%", top: "10%", bottom: "2%", borderRadius: 14, background: P.clay, zIndex: -1 }} />}
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes (visual area ≈ 250–1000)
type SceneProps = { f: number; l: number; d: number; i: number };
/** Slow camera: alternating push-in / pull-out with a little drift. */
const Cam: React.FC<{ l: number; d: number; i: number; children: React.ReactNode; punch?: number }> = ({ l, d, i, children, punch = 0 }) => {
  const inward = i % 2 === 0;
  const z = interpolate(l, [0, d], inward ? [1.06, 1] : [0.98, 1.04], clamp) + punch * 0.06;
  const dx = interpolate(l, [0, d], inward ? [14, -14] : [-14, 14], clamp);
  return <AbsoluteFill style={{ scale: String(z), translate: `${dx}px 0px`, transformOrigin: "50% 40%" }}>{children}</AbsoluteFill>;
};
const punchAt = (f: number, t: number) => Math.max(0, 1 - Math.abs(f - t - 4) / 10) * (f >= t ? 1 : 0);

const SCENES: Record<string, React.FC<SceneProps>> = {
  // «هذا الفيديو… ما انفتح فيه برنامج مونتاج، ولا مرة.»
  S01: ({ f, l, d, i }) => {
    const ed = pop(f, 2, 30, 170, 16);
    const xT = at("S01", "مونتاج") + 4;
    const xp = ease(f, xT, xT + 12);
    const shake = f > xT && f < xT + 14 ? Math.sin(f * 2.3) * 8 * (1 - (f - xT) / 14) : 0;
    const zero = pop(f, at("S01", "مره") - 2, 30, 240, 10);
    const head = ((l * 6) % 820) + 40;
    const tracks = [
      [0, 220, 300, 180, 520, 260],
      [60, 160, 260, 300, 600, 160],
      [0, 380, 420, 220],
    ];
    return (
      <Cam l={l} d={d} i={i} punch={punchAt(f, xT)}>
        <div style={{ position: "absolute", left: 90, top: 270, translate: `${shake}px 0px`, scale: String(0.9 + 0.1 * ed), opacity: Math.min(1, ed * 1.4) }}>
          <Card style={{ width: 900, padding: 0, overflow: "hidden" }}>
            <div style={{ display: "flex", gap: 14, padding: 18, background: P.paper2 }}>
              <div style={{ width: 520, height: 292, borderRadius: 10, background: "linear-gradient(135deg,#3a1018,#151515)", display: "grid", placeItems: "center" }}>
                <Line n="play" size={90} color={P.ink2} />
              </div>
              <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {Array.from({ length: 6 }).map((_, k) => (
                  <div key={k} style={{ borderRadius: 8, background: "rgba(255,255,255,0.06)", border: `1px solid ${P.border}` }} />
                ))}
              </div>
            </div>
            <div style={{ position: "relative", padding: "18px 18px 24px", direction: "ltr" }}>
              {tracks.map((tr, r) => (
                <div key={r} style={{ position: "relative", height: 52, marginBottom: 10, borderRadius: 6, background: "rgba(255,255,255,0.04)" }}>
                  {Array.from({ length: tr.length / 2 }).map((_, k) => (
                    <div key={k} style={{ position: "absolute", left: tr[k * 2], width: tr[k * 2 + 1] - 8, top: 4, bottom: 4, borderRadius: 6, background: r === 2 ? "#2B6CB0" : r === 1 ? "#6B46C1" : "#C05621", opacity: 0.85 }} />
                  ))}
                </div>
              ))}
              <div style={{ position: "absolute", left: head, top: 8, bottom: 14, width: 4, background: "#fff" }} />
            </div>
          </Card>
          {xp > 0 && (
            <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={900} height={560}>
              <line x1={80} y1={40} x2={80 + 740 * Math.min(1, xp * 2)} y2={40 + 480 * Math.min(1, xp * 2)} stroke={P.clay} strokeWidth={34} strokeLinecap="round" />
              {xp > 0.5 && <line x1={820} y1={40} x2={820 - 740 * (xp * 2 - 1)} y2={40 + 480 * (xp * 2 - 1)} stroke={P.clay} strokeWidth={34} strokeLinecap="round" />}
            </svg>
          )}
        </div>
        <Center top={880}>
          <Pill p={zero} text="✕ صفر مونتاج" size={50} />
        </Center>
      </Cam>
    );
  },
  // «لا قص، ولا تايم لاين، ولا سحب وإفلات. كل حركة فيه انكتبت بالكلام… داخل محادثة مع كلود.»
  S02: ({ f, l, d, i }) => {
    const words: [string, string][] = [
      ["قص", "قص ✂"],
      ["تايم", "تايم لاين"],
      ["وافلات", "سحب وإفلات"],
    ];
    const chatAt = at("S02", "انكتبت") - 6;
    const msg = "خلّ الكاميرا تزوم على الحاسبة… وبعدها انتقال سريع";
    const bub = pop(f, chatAt, 30, 200, 13);
    const vidAt = at("S02", "محادثه");
    const vid = pop(f, vidAt, 30, 200, 13);
    const zoom = interpolate(f, [vidAt + 10, vidAt + 40], [1, 1.6], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
    return (
      <Cam l={l} d={d} i={i}>
        <div dir="rtl" style={{ position: "absolute", top: 270, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
          {words.map(([cueW, label]) => {
            const t = at("S02", cueW);
            const p = pop(f, t - 6, 30, 220, 12);
            const s = ease(f, t + 4, t + 12);
            return (
              <div key={label} style={{ position: "relative", padding: "10px 28px 18px", borderRadius: 18, background: P.card, border: `2px solid ${P.border}`, fontFamily: SANS, fontWeight: 700, fontSize: 40, scale: String(p), opacity: s > 0 ? 0.55 : 1 }}>
                {label}
                <div style={{ position: "absolute", left: 10, right: 10, top: "52%", height: 7, borderRadius: 4, background: P.clay, scale: `${s} 1`, transformOrigin: "right" }} />
              </div>
            );
          })}
        </div>
        {bub > 0.01 && (
          <div dir="rtl" style={{ position: "absolute", top: 430, right: 100, maxWidth: 760, padding: "22px 34px 30px", borderRadius: "34px 34px 8px 34px", background: P.paper2, border: `2px solid ${P.border}`, fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.5, scale: String(bub), transformOrigin: "right bottom" }}>
            {typed(msg, f, chatAt + 4, 1.3)}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, fontSize: 24, color: P.muted, fontFamily: MONO, direction: "ltr", justifyContent: "flex-end" }}>
              <Line n="comment" size={26} color={P.muted} /> Claude Code
            </div>
          </div>
        )}
        {vid > 0.01 && (
          <div style={{ position: "absolute", top: 700, left: 140, scale: String(vid), opacity: Math.min(1, vid * 1.5) }}>
            <Card style={{ width: 800, padding: 0, overflow: "hidden" }}>
              <div style={{ position: "relative", height: 300, background: "linear-gradient(180deg,#3a1018,#151515)", overflow: "hidden" }}>
                <div style={{ position: "absolute", inset: 0, scale: String(zoom), transformOrigin: "62% 60%" }}>
                  <div style={{ position: "absolute", left: 440, top: 140, width: 120, height: 150, borderRadius: 12, background: "#2c2c2c", border: "3px solid #555" }}>
                    {Array.from({ length: 6 }).map((_, k) => (
                      <div key={k} style={{ position: "absolute", left: 14 + (k % 3) * 34, top: 56 + Math.floor(k / 3) * 38, width: 26, height: 26, borderRadius: 5, background: k === 5 ? P.clay : "#666" }} />
                    ))}
                    <div style={{ position: "absolute", left: 14, right: 14, top: 14, height: 30, borderRadius: 4, background: "#9AE6B4" }} />
                  </div>
                </div>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "rgba(255,255,255,0.2)" }}>
                  <div style={{ width: `${Math.min(1, (f - vidAt) / 80) * 100}%`, height: "100%", background: P.clay }} />
                </div>
              </div>
            </Card>
          </div>
        )}
        {vid > 0.01 && (
          <div style={{ position: "absolute", top: 640, left: 520, scale: String(vid), rotate: "90deg" }}>
            <Line n="send" size={54} color={P.clay} />
          </div>
        )}
      </Cam>
    );
  },
  // roadmap of the 7 chapters
  S03: ({ f, l, d, i }) => {
    const items: [string, string][] = [
      ["gear", "التثبيت"],
      ["doc", "الدستور"],
      ["user", "الفريق"],
      ["film", "الاستوديو"],
      ["plug", "الربط"],
      ["term", "أمر واحد"],
      ["warn", "بصراحة"],
    ];
    const t0 = start("S03") + 4;
    const pos = (k: number) => {
      const row = k < 4 ? 0 : 1;
      const col = k < 4 ? k : k - 4;
      const n = row ? 3 : 4;
      const gap = 230;
      return { x: 540 + (col - (n - 1) / 2) * gap * -1, y: 360 + row * 260 };
    };
    const yt = pop(f, at("S03", "يوتيوب") - 3, 30, 220, 12);
    const tk = pop(f, at("S03", "تيك") - 3, 30, 220, 12);
    const secret = at("S03", "يقولونها") - 4;
    return (
      <Cam l={l} d={d} i={i}>
        {items.map(([ic, lb], k) => {
          const p = pop(f, t0 + k * 7, 30, 200, 12);
          const { x, y } = pos(k);
          const hot = k === 6 && f >= secret;
          return (
            <div key={lb} style={{ position: "absolute", left: x - 90, top: y, width: 180, display: "flex", justifyContent: "center" }}>
              <div style={{ position: "relative" }}>
                <Ring icon={ic} label={lb} p={p} fill={hot} glow={hot ? 1 : 0} size={hot ? 140 : 120} />
                <div style={{ position: "absolute", top: -8, right: -6, width: 46, height: 46, borderRadius: 23, background: P.ink, color: P.paper, fontFamily: SANS, fontWeight: 700, fontSize: 28, display: "grid", placeItems: "center", opacity: p }}>{"١٢٣٤٥٦٧"[k]}</div>
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
          <Tag p={yt} text="YouTube" red />
          <Tag p={tk} text="TikTok" red />
        </div>
      </Cam>
    );
  },
  // install: node, claude code, rclone
  S04: ({ f, l, d, i }) => {
    const term = pop(f, start("S04") + 2, 30, 180, 15);
    const a = at("S04", "نود") - 4;
    const b = at("S04", "ينزل") - 6;
    const c = at("S04", "كلون") - 4;
    const tags: [number, string, string][] = [
      [at("S04", "المحرك"), "Node.js", "المحرّك"],
      [at("S04", "بسطر"), "Claude Code", "سطر واحد"],
      [at("S04", "درايف"), "rclone ⇄ Drive", "التخزين"],
    ];
    return (
      <Cam l={l} d={d} i={i}>
        <div style={{ position: "absolute", top: 270, left: 80 }}>
          <Term
            f={f}
            p={term}
            title="~ — install"
            size={31}
            lines={[
              { cmd: "node -v", out: "v22.12.0  ✓", at: a },
              { cmd: "npm i -g @anthropic-ai/claude-code", out: "added 1 package  ✓", at: b },
              { cmd: "brew install rclone", out: "rclone installed  ✓", at: c },
            ]}
          />
        </div>
        <div style={{ position: "absolute", top: 760, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
          {tags.map(([t, name, sub], k) => {
            const p = pop(f, t - 2, 30, 220, 12);
            return (
              <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: 300 }}>
                <Tag p={p} text={name} red={k === 1} />
                <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: P.ink2, opacity: p }}>
                  {sub}
                </div>
              </div>
            );
          })}
        </div>
      </Cam>
    );
  },
  // open + login; not a chat — reads, writes, runs
  S05: ({ f, l, d, i }) => {
    const t1 = start("S05") + 4;
    const t2 = at("S05", "تكتب") - 2;
    const welcome = pop(f, at("S05", "وتسجل"), 30, 200, 13);
    const phase2 = at("S05", "شات") - 6;
    const chat = pop(f, phase2, 30, 220, 12);
    const strike = ease(f, at("S05", "نصايح") + 6, at("S05", "نصايح") + 16);
    const rings: [string, string, string, string][] = [
      ["يقرا", "doc", "يقرا ملفاتك", "Read"],
      ["ويكتب", "pen", "يكتب الكود", "Write"],
      ["ويشغل", "term", "يشغّل الأوامر", "Bash"],
    ];
    if (f < phase2) {
      return (
        <Cam l={l} d={d} i={i}>
          <div style={{ position: "absolute", top: 280, left: 80 }}>
            <Term
              f={f}
              size={34}
              lines={[
                { cmd: "cd dabbirha-agency", at: t1 },
                { cmd: "claude", at: t2 },
              ]}
            />
          </div>
          {welcome > 0.01 && (
            <div style={{ position: "absolute", top: 600, left: 140, scale: String(welcome) }}>
              <div style={{ width: 800, padding: "26px 34px", borderRadius: 18, border: `3px solid ${P.clay}`, background: P.card, fontFamily: MONO, fontSize: 32, direction: "ltr", color: P.ink }}>
                <div>
                  <span style={{ color: P.clay }}>✻</span> Welcome to Claude Code
                </div>
                <div style={{ color: P.ink2, fontSize: 26, marginTop: 10 }}>Login with your claude.ai account ✓</div>
              </div>
            </div>
          )}
        </Cam>
      );
    }
    return (
      <Cam l={l} d={d} i={i}>
        <div dir="rtl" style={{ position: "absolute", top: 280, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", padding: "18px 36px 26px", borderRadius: "34px 34px 34px 8px", background: P.paper2, border: `2px solid ${P.border}`, fontFamily: SANS, fontWeight: 600, fontSize: 40, color: P.ink2, scale: String(chat) }}>
            💬 «جرّب تنشر الصبح… واستخدم هاشتاقات»
            <div style={{ position: "absolute", left: 14, right: 14, top: "48%", height: 8, borderRadius: 4, background: P.clay, scale: `${strike} 1`, transformOrigin: "right" }} />
          </div>
        </div>
        <Center top={420}>
          <Pill p={strike} text="مو شات نصايح" color={P.paper2} style={{ border: `2px solid ${P.clay}` }} />
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 600, left: 60, right: 60, display: "flex", justifyContent: "space-around" }}>
          {rings.map(([cue, ic, lb, en], k) => {
            const t = at("S05", cue);
            const p = pop(f, t - 4, 30, 220, 12);
            const on = f >= t && (k === 2 || f < at("S05", rings[k + 1][0]));
            return <Ring key={lb} icon={ic} label={lb} sub={en} p={p} fill={on} glow={on ? 1 : 0} size={150} />;
          })}
        </div>
      </Cam>
    );
  },
  // CLAUDE.md = the channel constitution
  S06: ({ f, l, d, i }) => {
    const doc = pop(f, at("S06", "ملف") - 4, 30, 190, 14);
    const rows: [string, string, string][] = [
      ["اللهجه", "اللهجة", "سعودية بيضاء"],
      ["والجمهور", "الجمهور", "٢٠–٤٥ سنة"],
      ["وصوت", "الصوت", "ناصر · فهد · جداوي"],
      ["والممنوعات", "الممنوعات", "ادعاءات بلا مصدر"],
    ];
    const scanT = at("S06", "جلسه") - 4;
    const scan = interpolate(f, [scanT, scanT + 40], [0, 1], clamp);
    const ruleT = at("S06", "النصايح") - 4;
    const rule = pop(f, ruleT, 30, 220, 11);
    const bounceT = at("S06", "يخالفه") - 4;
    const fly = interpolate(f, [bounceT, bounceT + 14, bounceT + 26], [-420, 60, -80], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 2) });
    const stamp = pop(f, at("S06", "يرجع") - 2, 30, 260, 9);
    return (
      <Cam l={l} d={d} i={i} punch={punchAt(f, at("S06", "يرجع") - 2)}>
        <div dir="rtl" style={{ position: "absolute", top: 260, left: 150, width: 780, scale: String(0.85 + 0.15 * doc), opacity: Math.min(1, doc * 1.5) }}>
          <Card style={{ padding: "24px 34px 30px", position: "relative", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
              <Line n="doc" size={52} color={P.clay} />
              <div style={{ fontFamily: MONO, fontSize: 40, fontWeight: 500, direction: "ltr" }}>CLAUDE.md</div>
              <div style={{ marginRight: "auto", fontFamily: SANS, fontSize: 28, color: P.ink2 }}>دستور القناة</div>
            </div>
            {rows.map(([cue, k, v]) => {
              const p = ease(f, at("S06", cue) - 4, at("S06", cue) + 6);
              return (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0 16px", borderTop: `1px solid ${P.border}`, fontFamily: SANS, fontSize: 36, opacity: p, translate: `${(1 - p) * -40}px 0px` }}>
                  <span style={{ fontWeight: 700 }}>{k}</span>
                  <span style={{ color: P.ink2 }}>{v}</span>
                </div>
              );
            })}
            {rule > 0.01 && (
              <div style={{ marginTop: 10, padding: "12px 22px 18px", borderRadius: 14, background: P.claySoft, border: `3px solid ${P.clay}`, fontFamily: SANS, fontWeight: 700, fontSize: 38, scale: String(rule) }}>
                ✕ النصائح العامة مرفوضة
              </div>
            )}
            {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 6, background: P.clay, boxShadow: "0 0 30px rgba(255,0,51,0.9)" }} />}
          </Card>
          {scan > 0 && (
            <div style={{ position: "absolute", top: -26, left: 20, opacity: interpolate(f, [scanT, scanT + 6, scanT + 50, scanT + 60], [0, 1, 1, 0], clamp) }}>
              <Pill p={1} text="كل جلسة تقراه أول" size={28} color={P.paper2} style={{ border: `2px solid ${P.clay}` }} />
            </div>
          )}
        </div>
        {f >= bounceT && (
          <div dir="rtl" style={{ position: "absolute", top: 860, left: 140 + fly, width: 330, padding: "16px 22px 20px", borderRadius: 16, background: P.paper2, border: `2px solid ${P.border}`, rotate: `${-4 + (fly > 0 ? 0 : 4)}deg` }}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>سكربت: «٣ نصايح…»</div>
            {[0, 1].map((k) => (
              <div key={k} style={{ height: 10, borderRadius: 5, marginTop: 12, width: `${80 - k * 25}%`, background: "rgba(255,255,255,0.15)" }} />
            ))}
            {stamp > 0.01 && <div style={{ position: "absolute", top: 14, left: -30, padding: "4px 20px 10px", border: `5px solid ${P.clay}`, borderRadius: 12, color: P.clay, fontFamily: SANS, fontWeight: 700, fontSize: 48, rotate: "-14deg", scale: String(2 - stamp), opacity: Math.min(1, stamp * 1.4), background: "rgba(15,15,15,0.85)" }}>مرفوض</div>}
          </div>
        )}
      </Cam>
    );
  },
  // the team: 4 agents = 4 files
  S07: ({ f, l, d, i }) => {
    const agents: [string, string, string, string][] = [
      ["المسوق", "trend", "المسوّق", "marketer.md"],
      ["والكاتب", "pen", "الكاتب", "content-writer.md"],
      ["ومصمم", "film", "مصمم الموشن", "motion-designer.md"],
      ["والناشر", "send", "الناشر", "publisher.md"],
    ];
    const t0 = at("S07", "اربع") - 6;
    const file = ease(f, at("S07", "ملف") - 4, at("S07", "ملف") + 8);
    const xy = (k: number) => ({ x: k % 2 === 0 ? 560 : 120, y: 300 + Math.floor(k / 2) * 330 });
    return (
      <Cam l={l} d={d} i={i}>
        {[0, 1, 2].map((k) => {
          const a = xy(k);
          const b = xy(k + 1);
          const t = at("S07", agents[k + 1][0]);
          return <Wire key={k} x1={a.x + 200} y1={a.y + 140} x2={b.x + 200} y2={b.y + 140} p={ease(f, t - 10, t)} />;
        })}
        {agents.map(([cue, ic, name, fileName], k) => {
          const p = pop(f, t0 + k * 5, 30, 200, 13);
          const t = at("S07", cue);
          const on = f >= t - 2 && (k === 3 || f < at("S07", agents[k + 1][0]) - 2);
          const { x, y } = xy(k);
          return (
            <div key={name} style={{ position: "absolute", left: x, top: y, width: 400, scale: String(p * (on ? 1.06 : 1)), opacity: Math.min(1, p * 1.5) }}>
              <Card style={{ padding: "22px 20px 24px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, border: `3px solid ${on ? P.clay : P.border}`, boxShadow: on ? "0 0 50px rgba(255,0,51,0.45)" : "none" }}>
                <div style={{ width: 110, height: 110, borderRadius: 55, background: on ? P.clay : P.paper2, display: "grid", placeItems: "center" }}>
                  <Line n={ic} size={56} color="#fff" />
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38 }}>{name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 24, color: P.ink2, opacity: 0.35 + 0.65 * file, direction: "ltr" }}>
                  <Line n="doc" size={26} color={P.ink2} /> {fileName}
                </div>
              </Card>
            </div>
          );
        })}
      </Cam>
    );
  },
  // 20 skills
  S08: ({ f, l, d, i }) => {
    const names = ["best-practices", "captions", "create", "docs", "interactivity", "license", "maps", "markup", "multimedia", "render", "saas", "studio", "upgrade", "hooks", "captions-ctas", "short-form", "ideas", "tiktok", "shorts", "reels"];
    const t0 = at("S08", "عشرين") - 6;
    const red = at("S08", "ثلاطعش") - 4;
    const white = at("S08", "وسبع") - 4;
    const count = Math.round(interpolate(f, [t0, t0 + 40], [0, 20], clamp));
    const pills: [string, string][] = [
      ["الهوك", "الهوك"],
      ["والكابشن", "الكابشن"],
      ["وخوارزميه", "خوارزمية كل منصة"],
    ];
    return (
      <Cam l={l} d={d} i={i}>
        <Center top={250}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, display: "flex", gap: 18, alignItems: "baseline", direction: "rtl" }}>
            <span style={{ color: P.clay, fontSize: 110 }}>{count.toLocaleString("ar-EG")}</span> مهارة
          </div>
        </Center>
        <div style={{ position: "absolute", top: 400, left: 110, right: 110, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, direction: "ltr" }}>
          <span style={{ color: P.clay, opacity: f >= red ? 1 : 0.3 }}>remotion-* ×13</span>
          <span style={{ color: "#fff", opacity: f >= white ? 1 : 0.3 }}>viral-* ×7</span>
        </div>
        <div style={{ position: "absolute", top: 450, left: 110, right: 110, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, direction: "ltr" }}>
          {names.map((n, k) => {
            const p = pop(f, t0 + k * 2, 30, 260, 13);
            const isR = k < 13;
            const lit = isR ? f >= red : f >= white;
            const dim = (isR && f >= white) || (!isR && f >= red && f < white);
            return (
              <div key={n} style={{ height: 66, borderRadius: 12, display: "grid", placeItems: "center", fontFamily: MONO, fontSize: 22, scale: String(p), background: lit ? (isR ? P.clay : "#fff") : P.card, color: lit && !isR ? P.paper : P.ink, border: `2px solid ${P.border}`, opacity: dim ? 0.35 : 1 }}>
                {n}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16, direction: "rtl" }}>
          {pills.map(([cue, txt]) => (
            <Pill key={txt} p={pop(f, at("S08", cue) - 3, 30, 240, 12)} text={txt} size={32} color={P.paper2} style={{ border: `2px solid ${P.clay}` }} />
          ))}
        </div>
      </Cam>
    );
  },
  // Remotion: the video is code
  S09: ({ f, l, d, i }) => {
    const code = pop(f, at("S09", "ريموشن") - 4, 30, 200, 14);
    const zT = at("S09", "الزوم");
    const z = interpolate(f, [zT, zT + 20], [1, 1.3], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
    const tT = at("S09", "والانتقال");
    const whip = Math.max(0, 1 - Math.abs(f - tT - 6) / 6);
    const cT = at("S09", "الكاميرا");
    const x = interpolate(f, [cT, cT + 24], [0, -120], { ...clamp, easing: (v) => v * v * (3 - 2 * v) });
    const askT = at("S09", "بجمله") - 4;
    const ask = pop(f, askT, 30, 220, 12);
    const z2 = interpolate(f, [askT + 14, askT + 30], [0, 0.25], clamp);
    const zz = z + z2;
    const hiZ = (f >= zT && f < zT + 24) || (f >= askT + 14 && f < askT + 34);
    const hiX = f >= cT && f < cT + 28;
    const val = (v: number, hi: boolean) => <span style={{ color: hi ? "#fff" : "#F6AD55", background: hi ? P.clay : "transparent", borderRadius: 6, padding: "0 6px" }}>{v.toFixed(2)}</span>;
    return (
      <Cam l={l} d={d} i={i}>
        <div style={{ position: "absolute", top: 260, left: 90, scale: String(code), opacity: Math.min(1, code * 1.5) }}>
          <Card style={{ width: 900, padding: "24px 32px", direction: "ltr", fontFamily: MONO, fontSize: 34, lineHeight: 1.6 }}>
            <div style={{ color: P.muted, fontSize: 24 }}>// Scene.tsx — Remotion</div>
            <div>
              <span style={{ color: "#F687B3" }}>{"<Camera"}</span>
            </div>
            <div>
              {"  "}scale={"{"}
              {val(zz, hiZ)}
              {"}"}
            </div>
            <div>
              {"  "}x={"{"}
              {val(x, hiX)}
              {"}"}
            </div>
            <div>
              {"  "}transition=<span style={{ color: "#9AE6B4", background: whip > 0.2 ? P.clay : "transparent", borderRadius: 6 }}>"whip"</span>
            </div>
            <div style={{ color: "#F687B3" }}>{"/>"}</div>
          </Card>
        </div>
        <div style={{ position: "absolute", top: 640, left: 190 }}>
          <Card style={{ width: 700, padding: 0, overflow: "hidden" }}>
            <div style={{ position: "relative", height: 340, background: "linear-gradient(180deg,#5a1a24,#1a1a1a)", overflow: "hidden", filter: `blur(${whip * 10}px)` }}>
              <div style={{ position: "absolute", inset: 0, scale: String(zz), translate: `${x + whip * 200}px 0px`, transformOrigin: "50% 60%" }}>
                <div style={{ position: "absolute", left: 470, top: 50, width: 90, height: 90, borderRadius: 45, background: "#FBD38D" }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: "#2D3748" }} />
                <div style={{ position: "absolute", left: 250, bottom: 90, width: 200, height: 130, background: "#E2E8F0" }} />
                <div style={{ position: "absolute", left: 230, bottom: 220, width: 0, height: 0, borderLeft: "120px solid transparent", borderRight: "120px solid transparent", borderBottom: `80px solid ${P.clay}` }} />
                <div style={{ position: "absolute", left: 320, bottom: 90, width: 60, height: 80, background: "#4A5568" }} />
              </div>
            </div>
          </Card>
        </div>
        {ask > 0.01 && (
          <div dir="rtl" style={{ position: "absolute", top: 600, right: 70, padding: "12px 26px 18px", borderRadius: "26px 26px 6px 26px", background: P.clay, fontFamily: SANS, fontWeight: 700, fontSize: 34, scale: String(ask), transformOrigin: "right bottom" }}>
            «زوّد الزوم شوي»
          </div>
        )}
      </Cam>
    );
  },
  // ElevenLabs: timing of every character
  S10: ({ f, l, d, i }) => {
    const wv = pop(f, start("S10") + 2, 30, 190, 14);
    const charT = at("S10", "حرف") - 6;
    const letters = ["د", "ب", "ّ", "ر", "ه", "ا"];
    const times = ["0.21", "0.27", "0.31", "0.36", "0.44", "0.50"];
    const capT = at("S10", "يتلون") - 4;
    const cap = pop(f, capT, 30, 200, 13);
    const capWords = ["الكابشن", "يتلوّن", "مع", "الكلمة"];
    const active = Math.floor(Math.max(0, f - capT - 6) / 9) % capWords.length;
    const handT = at("S10", "بيدك") - 4;
    const hand = pop(f, handT, 30, 220, 11);
    return (
      <Cam l={l} d={d} i={i}>
        <div style={{ position: "absolute", top: 260, left: 90, scale: String(wv), opacity: Math.min(1, wv * 1.5) }}>
          <Card style={{ width: 900, padding: "22px 28px", display: "flex", alignItems: "center", gap: 20, direction: "ltr" }}>
            <Line n="mic" size={54} color={P.clay} />
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 5, height: 110 }}>
              {Array.from({ length: 46 }).map((_, k) => {
                const h = 16 + Math.abs(Math.sin(k * 0.9 + f / 3) * Math.cos(k * 0.37 + f / 7)) * 90 * (0.4 + random(`w${k}`) * 0.6);
                return <div key={k} style={{ flex: 1, height: h, borderRadius: 3, background: k / 46 < ((f - start("S10")) % 90) / 90 ? P.clay : "rgba(255,255,255,0.3)" }} />;
              })}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: P.ink2 }}>ElevenLabs</div>
          </Card>
        </div>
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 12, direction: "rtl" }}>
          {letters.map((ch, k) => {
            const p = pop(f, charT + k * 4, 30, 240, 12);
            return (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, scale: String(p) }}>
                <div style={{ width: 120, height: 120, borderRadius: 16, background: P.card, border: `2px solid ${P.clay}`, display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 70 }}>{ch === "ّ" ? "ـّ" : ch}</div>
                <div style={{ fontFamily: MONO, fontSize: 24, color: P.clay, direction: "ltr" }}>{times[k]}s</div>
              </div>
            );
          })}
        </div>
        {cap > 0.01 && (
          <div dir="rtl" style={{ position: "absolute", top: 740, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, scale: String(cap) }}>
            {capWords.map((w, k) => (
              <span key={w} style={{ position: "relative", fontFamily: SANS, fontWeight: 700, fontSize: 58, padding: "0 14px 8px", borderRadius: 12, background: k === active ? P.clay : "transparent" }}>
                {w}
              </span>
            ))}
          </div>
        )}
        {hand > 0.01 && (
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, scale: String(hand) }}>
            <div style={{ position: "relative" }}>
              <Line n="hand" size={70} color={P.ink2} />
              <div style={{ position: "absolute", left: -6, right: -6, top: "46%", height: 7, background: P.clay, rotate: "-30deg", borderRadius: 4 }} />
            </div>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>بدون مزامنة يدوية</div>
          </div>
        )}
      </Cam>
    );
  },
  // connectors hub
  S11: ({ f, l, d, i }) => {
    const hub = pop(f, start("S11") + 4, 30, 190, 13);
    const mT = at("S11", "ميتريكول") - 4;
    const vT = at("S11", "كيو") - 6;
    const mcpT = at("S11", "سلاش") - 6;
    const C = { x: 540, y: 400 };
    const M = { x: 280, y: 640 };
    const V = { x: 800, y: 640 };
    const mFeat: [string, string, string][] = [
      ["يجدول", "calendar", "جدولة"],
      ["وقت", "eye", "أفضل وقت"],
      ["الارقام", "chart", "الأرقام"],
    ];
    const vFeat = ["كلمات", "ترند", "منافسين"];
    const vFeatCue = ["للكلمات", "والترند", "والمنافسين"];
    const mcp = pop(f, mcpT, 30, 200, 14);
    const dim = 1 - 0.65 * ease(f, mcpT, mcpT + 10);
    const Node: React.FC<{ x: number; y: number; p: number; name: string; red?: boolean }> = ({ x, y, p, name, red }) => (
      <div style={{ position: "absolute", left: x - 150, top: y - 50, width: 300, display: "flex", justifyContent: "center", scale: String(p), opacity: Math.min(1, p * 1.5) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 26px", borderRadius: 18, background: red ? P.clay : P.card, border: `3px solid ${P.clay}`, fontFamily: MONO, fontSize: 34, fontWeight: 500, direction: "ltr" }}>
          <Line n="plug" size={36} color="#fff" /> {name}
        </div>
      </div>
    );
    return (
      <Cam l={l} d={d} i={i}>
        <AbsoluteFill style={{ opacity: dim }}>
          <Wire x1={C.x} y1={C.y} x2={M.x} y2={M.y} p={ease(f, mT - 4, mT + 10)} />
          <Wire x1={C.x} y1={C.y} x2={V.x} y2={V.y} p={ease(f, vT - 4, vT + 10)} />
          <Wire x1={M.x} y1={M.y} x2={M.x - 110} y2={M.y + 140} p={ease(f, at("S11", "تيك"), at("S11", "تيك") + 8)} />
          <Wire x1={M.x} y1={M.y} x2={M.x + 110} y2={M.y + 140} p={ease(f, at("S11", "ويوتيوب"), at("S11", "ويوتيوب") + 8)} />
          <div style={{ position: "absolute", left: C.x - 130, top: C.y - 130, width: 260, height: 260, borderRadius: 130, background: P.ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, scale: String(hub), boxShadow: "0 0 80px rgba(255,0,51,0.35)" }}>
            <Line n="term" size={70} color={P.paper} />
            <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 32, color: P.paper }}>Claude Code</div>
          </div>
          <Node x={M.x} y={M.y} p={pop(f, mT, 30, 220, 12)} name="Metricool" red={f >= mT && f < vT} />
          <Node x={V.x} y={V.y} p={pop(f, vT, 30, 220, 12)} name="vidIQ" red={f >= vT && f < mcpT} />
          <div style={{ position: "absolute", left: M.x - 110 - 90, top: M.y + 150, width: 180, display: "flex", justifyContent: "center" }}>
            <Tag p={pop(f, at("S11", "تيك"), 30, 240, 12)} text="TikTok" size={26} />
          </div>
          <div style={{ position: "absolute", left: M.x + 110 - 90, top: M.y + 150, width: 180, display: "flex", justifyContent: "center" }}>
            <Tag p={pop(f, at("S11", "ويوتيوب"), 30, 240, 12)} text="YouTube" size={26} />
          </div>
          <div dir="rtl" style={{ position: "absolute", top: 260, left: 120, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
            {mFeat.map(([cue, ic, txt]) => {
              const p = pop(f, at("S11", cue) - 3, 30, 240, 12);
              return (
                <div key={txt} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 30, scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                  <Line n={ic} size={34} color={P.clay} /> {txt}
                </div>
              );
            })}
          </div>
          <div dir="rtl" style={{ position: "absolute", top: 760, left: V.x - 130, width: 260, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {vFeat.map((txt, k) => {
              const p = pop(f, at("S11", vFeatCue[k]) - 3, 30, 240, 12);
              return (
                <div key={txt} style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 30, scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                  <Line n={k === 0 ? "search" : k === 1 ? "trend" : "user"} size={32} color={P.clay} /> {txt}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
        {mcp > 0.01 && (
          <div style={{ position: "absolute", top: 500, left: 110 }}>
            <Term
              f={f}
              p={mcp}
              w={860}
              title="claude"
              size={32}
              lines={[
                { cmd: "/mcp", at: mcpT + 4 },
                { cmd: "", out: "Metricool   ✔ connected\nvidIQ       ✔ connected", at: mcpT + 10 },
              ]}
            />
          </div>
        )}
      </Cam>
    );
  },
  // why Google Drive: Metricool needs a link
  S12: ({ f, l, d, i }) => {
    const q = pop(f, start("S12") + 2, 30, 220, 11);
    const linkT = at("S12", "رابط") - 4;
    const fileT = at("S12", "ملف") - 4;
    const flowT = at("S12", "يرفعه") - 6;
    const nodes: [string, string, string][] = [
      ["film", "video.mp4", "ملف"],
      ["cloud", "Google Drive", "rclone"],
      ["link", "https://…", "رابط"],
      ["calendar", "Metricool", "جدولة"],
    ];
    const prog = interpolate(f, [flowT, flowT + 60], [0, 3], clamp);
    const y = 680;
    const xs = [930, 670, 410, 150];
    return (
      <Cam l={l} d={d} i={i}>
        <Center top={250}>
          <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, scale: String(q) }}>
            ليش <span style={{ fontFamily: MONO, fontWeight: 500 }}>Google Drive</span>؟
          </div>
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
          <Pill p={pop(f, linkT, 30, 240, 12)} text="✓ يبغى رابط" color={P.sage} />
          <Pill p={pop(f, fileT, 30, 240, 12)} text="✕ مو ملف" />
        </div>
        {xs.slice(0, 3).map((x, k) => (
          <Wire key={k} x1={x - 70} y1={y} x2={xs[k + 1] + 70} y2={y} p={ease(f, flowT - 10 + k * 6, flowT + k * 6)} color={P.border} />
        ))}
        {f >= flowT && prog < 3 && (
          <div style={{ position: "absolute", left: interpolate(prog, [0, 1, 2, 3], xs) - 16, top: y - 16, width: 32, height: 32, borderRadius: 16, background: P.clay, boxShadow: "0 0 30px rgba(255,0,51,0.9)" }} />
        )}
        {nodes.map(([ic, name, sub], k) => {
          const p = pop(f, flowT - 12 + k * 5, 30, 220, 12);
          const reached = prog >= k - 0.05 && f >= flowT;
          return (
            <div key={name} style={{ position: "absolute", left: xs[k] - 120, top: y - 70, width: 240, display: "flex", justifyContent: "center" }}>
              <Ring icon={ic} p={p} size={140} fill={reached} glow={reached ? 0.6 : 0} label={sub} sub={name} />
            </div>
          );
        })}
      </Cam>
    );
  },
  // one command: /produce
  S13: ({ f, l, d, i }) => {
    const t0 = at("S13", "برودوس") - 8;
    const stages: [string, string, string, string][] = [
      ["المسوق", "trend", "المسوّق", "💡 فكرة"],
      ["والكاتب", "pen", "الكاتب", "brief.md"],
      ["والمصمم", "film", "المصمم", "video.mp4"],
      ["والناشر", "send", "الناشر", "✓ مجدول"],
    ];
    const phoneT = at("S13", "توافق") - 6;
    const repT = at("S13", "ريبورت") - 6;
    const phone = pop(f, phoneT, 30, 200, 13);
    const rep = pop(f, repT, 30, 200, 13);
    const out = 1 - ease(f, phoneT - 4, phoneT + 6);
    return (
      <Cam l={l} d={d} i={i}>
        <div style={{ position: "absolute", top: 250, left: 190 }}>
          <Term f={f} w={700} size={38} lines={[{ cmd: f >= repT ? "/report" : "/produce", at: f >= repT ? repT : t0 }]} title="claude" />
        </div>
        <div style={{ position: "absolute", top: 450, left: 80, right: 80, display: "flex", justifyContent: "space-between", direction: "rtl", opacity: 0.25 + 0.75 * out }}>
          {stages.map(([cue, ic, name, outp], k) => {
            const t = at("S13", cue);
            const on = f >= t - 2;
            const p = pop(f, t0 + 10 + k * 4, 30, 220, 13);
            const render = k === 2 ? interpolate(f, [t, t + 24], [0, 1], clamp) : 1;
            return (
              <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, width: 210, scale: String(p) }}>
                <Ring icon={ic} label={name} p={1} fill={on} glow={on && f < t + 20 ? 1 : 0} size={130} />
                <div style={{ fontFamily: MONO, fontSize: 24, padding: "8px 14px", borderRadius: 10, background: P.card, border: `2px solid ${on ? P.clay : P.border}`, opacity: on ? 1 : 0.3, direction: "ltr", whiteSpace: "nowrap" }}>{outp}</div>
                {k === 2 && on && (
                  <div style={{ width: 160, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.15)", direction: "ltr" }}>
                    <div style={{ width: `${render * 100}%`, height: "100%", borderRadius: 5, background: P.clay }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {phone > 0.01 && f < repT - 2 && (
          <div dir="rtl" style={{ position: "absolute", top: 560, left: 160, width: 760, translate: `0px ${(1 - phone) * -120}px`, opacity: Math.min(1, phone * 1.5) }}>
            <Card style={{ padding: "22px 28px", display: "flex", alignItems: "center", gap: 20, boxShadow: "0 30px 80px rgba(0,0,0,0.7)", border: `2px solid ${P.clay}` }}>
              <div style={{ width: 90, height: 90, borderRadius: 22, background: P.clay, display: "grid", placeItems: "center" }}>
                <Line n="phone" size={50} color="#fff" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34 }}>جاهز للنشر — وافق؟</div>
                <div style={{ fontFamily: SANS, fontSize: 26, color: P.ink2 }}>تيك توك + يوتيوب · ٩:٠٠ م</div>
              </div>
              <div style={{ padding: "10px 26px 16px", borderRadius: 999, background: f > phoneT + 30 ? P.sage : P.ink, color: f > phoneT + 30 ? "#fff" : P.paper, fontFamily: SANS, fontWeight: 700, fontSize: 30 }}>{f > phoneT + 30 ? "✓ تم" : "نشر"}</div>
            </Card>
          </div>
        )}
        {rep > 0.01 && (
          <div style={{ position: "absolute", top: 560, left: 190, scale: String(rep) }}>
            <Card style={{ width: 700, padding: "22px 28px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, color: P.ink2, direction: "ltr" }}>
                <span>reports/week-49.md</span>
                <Line n="chart" size={34} color={P.clay} />
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 180, marginTop: 14, direction: "ltr" }}>
                {[0.35, 0.5, 0.42, 0.7, 0.62, 0.9, 0.78].map((h, k) => (
                  <div key={k} style={{ flex: 1, height: `${h * 100 * ease(f, repT + k * 3, repT + k * 3 + 14)}%`, borderRadius: 6, background: k === 5 ? P.clay : "rgba(255,255,255,0.25)" }} />
                ))}
              </div>
            </Card>
          </div>
        )}
      </Cam>
    );
  },
  // real example: the farm episode
  S14: ({ f, l, d, i }) => {
    const ph = pop(f, start("S14") + 2, 30, 180, 15);
    const stats: [string, number, string, string][] = [
      ["واربعين", 46, "جملة", "comment"],
      ["اصوات", 6, "أصوات", "mic"],
      ["لقطه", 0, "حركة كاميرا لكل لقطة", "film"],
    ];
    return (
      <Cam l={l} d={d} i={i}>
        <div style={{ position: "absolute", top: 250, right: 80 }}>
          <Pill p={pop(f, start("S14") + 4, 30, 220, 12)} text="مثال حقيقي" size={34} />
        </div>
        <div style={{ position: "absolute", top: 340, left: 150, width: 380, height: 676, borderRadius: 50, border: "12px solid #2a2a2a", background: "#000", overflow: "hidden", scale: String(ph), rotate: `${interpolate(l, [0, d], [-4, 2], clamp)}deg`, boxShadow: "0 30px 90px rgba(0,0,0,0.7)" }}>
          <Sequence from={start("S14")} layout="none">
            <OffthreadVideo src={staticFile("claudeguide/farm-clip.mp4")} muted style={{ width: 356, height: 633 }} />
          </Sequence>
        </div>
        <div dir="rtl" style={{ position: "absolute", top: 400, left: 580, width: 400, display: "flex", flexDirection: "column", gap: 34 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, opacity: ph }}>مزرعة ابوهشام</div>
          {stats.map(([cue, n, lb, ic]) => {
            const t = at("S14", cue) - 6;
            const p = pop(f, t, 30, 220, 12);
            const v = Math.round(interpolate(f, [t, t + 20], [0, n], clamp));
            return (
              <div key={lb} style={{ display: "flex", alignItems: "center", gap: 18, scale: String(p), opacity: Math.min(1, p * 1.5), transformOrigin: "right" }}>
                <Line n={ic} size={54} color={P.clay} />
                {n > 0 && <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 84, color: P.clay }}>{v.toLocaleString("ar-EG")}</span>}
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: n > 0 ? 40 : 34 }}>{lb}</span>
              </div>
            );
          })}
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: P.ink2, opacity: pop(f, at("S14", "بالكلام") - 4, 30, 220, 12) }}>💬 كلها انطلبت بالكلام</div>
        </div>
      </Cam>
    );
  },
  // honest limits
  S15: ({ f, l, d, i }) => {
    const cards: [string, string, string, string][] = [
      ["رصيد", "battery", "رصيد الصوت يخلص", "احسب قبل التوليد"],
      ["وميتريكول", "warn", "ميتريكول المجاني له حد", "وصلناه ← ننزل يدوي بنصوص جاهزة"],
      ["والاهم", "eye", "المراجعة عليك", "لا ينشر شي قبل ما تشوفه"],
    ];
    const bat = interpolate(f, [at("S15", "يخلص"), at("S15", "يخلص") + 30], [1, 0.15], clamp);
    const lim = interpolate(f, [at("S15", "حد") - 6, at("S15", "وصلناه")], [0.3, 1], clamp);
    return (
      <Cam l={l} d={d} i={i} punch={punchAt(f, at("S15", "عليك") - 2)}>
        <div dir="rtl" style={{ position: "absolute", top: 260, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 26 }}>
          {cards.map(([cue, ic, title, sub], k) => {
            const t = at("S15", cue) - 6;
            const p = pop(f, t, 30, 200, 13);
            const last = k === 2;
            const on = f >= t && (k === 2 || f < at("S15", cards[k + 1][0]) - 6);
            return (
              <div key={title} style={{ translate: `${(1 - p) * 300}px 0px`, opacity: Math.min(1, p * 1.5) * (on ? 1 : 0.55) }}>
                <Card style={{ padding: "22px 28px", display: "flex", alignItems: "center", gap: 24, border: `3px solid ${on ? P.clay : P.border}`, background: last && on ? P.claySoft : P.card }}>
                  <div style={{ width: 100, height: 100, borderRadius: 50, background: on ? P.clay : P.paper2, display: "grid", placeItems: "center", flexShrink: 0 }}>
                    <Line n={ic} size={52} color="#fff" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>{title}</div>
                    <div style={{ fontFamily: SANS, fontSize: 30, color: P.ink2, marginTop: 4 }}>{sub}</div>
                    {k < 2 && (
                      <div style={{ marginTop: 12, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.12)", direction: "ltr" }}>
                        <div style={{ width: `${(k === 0 ? bat : lim) * 100}%`, height: "100%", borderRadius: 7, background: (k === 0 ? bat < 0.3 : lim > 0.95) ? P.clay : P.sage }} />
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      </Cam>
    );
  },
  // outro
  S16: ({ f, l, d, i }) => {
    const endAt = at("S16", "وتابع") - 4;
    if (f < endAt) {
      const tools = ["Claude Code", "Remotion", "ElevenLabs", "Metricool", "vidIQ", "rclone"];
      return (
        <Cam l={l} d={d} i={i}>
          <Center top={270}>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, scale: String(pop(f, start("S16") + 2, 30, 220, 12)) }}>
              وش أول أداة نشرحها؟
            </div>
          </Center>
          <div style={{ position: "absolute", top: 420, left: 90, right: 90, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20 }}>
            {tools.map((t, k) => (
              <Tag key={t} p={pop(f, start("S16") + 8 + k * 4, 30, 240, 12)} text={t} red={k === Math.floor(f / 10) % tools.length} size={34} />
            ))}
          </div>
          <Center top={720}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 42, color: P.ink2, opacity: pop(f, at("S16", "بالتعليقات") - 2, 30, 220, 12) }}>
              <Line n="comment" size={52} color={P.clay} /> اكتبها بالتعليقات
            </div>
          </Center>
        </Cam>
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
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 640 + Math.sin(a) * dd - 6 + e, width: 12, height: 12, borderRadius: 3, background: k % 2 ? P.clay : "#fff", opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 0 80px rgba(255,0,51,0.4)" }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: P.clay, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.04 * Math.sin(f / 5))) }}>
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
    <Backdrop />
    <div dir="rtl" style={{ position: "absolute", top: 280, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: P.ink }}>
      <div style={{ fontSize: 110, lineHeight: 1.15 }}>قناة كاملة</div>
      <div style={{ fontSize: 76, color: P.ink2, marginTop: 10 }}>بدون برنامج مونتاج</div>
      <div style={{ display: "inline-block", marginTop: 50, padding: "12px 50px 26px", borderRadius: 24, background: P.clay, color: "#fff", fontSize: 72, rotate: "-3deg" }}>
        <span style={{ fontFamily: MONO, fontWeight: 500 }}>Claude</span> + الأدوات
      </div>
    </div>
    <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
      {["term", "doc", "user", "film", "plug"].map((ic, k) => (
        <Ring key={ic} icon={ic} p={1} size={150} fill={k === 0} />
      ))}
    </div>
    <div style={{ position: "absolute", top: 1300, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 20 }}>
      <Tag p={1} text="YouTube" red size={40} />
      <Tag p={1} text="TikTok" red size={40} />
    </div>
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
  const whip = idx > 0 ? interpolate(l, [0, 9], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const dir = idx % 2 ? 1 : -1;
  return (
    <AbsoluteFill style={{ background: P.paper, fontFamily: SANS, color: P.ink }}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 5], [0, 1], clamp), scale: "1.13", transformOrigin: "50% 18%", translate: `${dir * whip * 260}px 0px`, filter: whip > 0.02 ? `blur(${whip * 14}px)` : undefined }}>
        <C f={f} l={l} d={d} i={Math.max(0, idx)} />
      </AbsoluteFill>
      {whip > 0.3 &&
        Array.from({ length: 7 }).map((_, k) => (
          <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 260 + k * 120 + random(`st${k}`) * 60, height: 3 + random(`sh${k}`) * 4, background: `linear-gradient(90deg, transparent, rgba(255,${k % 2 ? 0 : 255},${k % 2 ? 51 : 255},${whip * 0.6}), transparent)` }} />
        ))}
      <ChapterBar f={f} />
      <Captions f={f} top={1180} />
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, fontFamily: SANS, fontWeight: 700, fontSize: 96, direction: "ltr" }}>
        <span style={{ color: P.ink }}>{mm(f)}</span>
        <span style={{ color: P.muted }}>/</span>
        <span style={{ color: P.muted }}>{mm(T)}</span>
      </div>
      <div style={{ position: "absolute", top: 1740, left: 80, right: 80, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.18)", direction: "ltr" }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", borderRadius: 7, background: P.ink2 }} />
        <div style={{ position: "absolute", left: `calc(${(f / T) * 100}% - 12px)`, top: -8, width: 24, height: 30, borderRadius: 6, background: "#fff" }} />
      </div>

      <Voices timeline={claudeGuideTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={claudeGuideTimeline} src="audio/claudeguide/music/calm.mp3" />
      {claudeGuideTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.5} />
      ))}
      <Sfx name="pop" at={2} />
      <Sfx name="impact" at={at("S01", "مونتاج") + 4} />
      <Sfx name="ding" at={at("S01", "مره") - 2} />
      <Sfx name="swish" at={at("S02", "قص") + 4} />
      <Sfx name="swish" at={at("S02", "تايم") + 4} />
      <Sfx name="swish" at={at("S02", "وافلات") + 4} />
      <Sfx name="type" at={at("S02", "انكتبت") - 2} />
      <Sfx name="sparkle" at={at("S02", "محادثه")} />
      <Sfx name="type" at={at("S04", "نود") - 4} gain={0.6} />
      <Sfx name="type" at={at("S04", "ينزل") - 6} gain={0.6} />
      <Sfx name="type" at={at("S04", "كلون") - 4} gain={0.6} />
      <Sfx name="enter" at={at("S05", "تكتب") + 4} />
      <Sfx name="swish" at={at("S05", "نصايح") + 6} />
      <Sfx name="check" at={at("S05", "يقرا")} />
      <Sfx name="check" at={at("S05", "ويكتب")} />
      <Sfx name="check" at={at("S05", "ويشغل")} />
      <Sfx name="riser" at={at("S06", "جلسه") - 4} gain={0.5} />
      <Sfx name="glitch" at={at("S06", "النصايح") - 4} />
      <Sfx name="impact" at={at("S06", "يرجع") - 2} />
      <Sfx name="pop" at={at("S07", "المسوق")} />
      <Sfx name="pop" at={at("S07", "والكاتب")} />
      <Sfx name="pop" at={at("S07", "ومصمم")} />
      <Sfx name="pop" at={at("S07", "والناشر")} />
      <Sfx name="level" at={at("S08", "عشرين") - 6} />
      <Sfx name="tick" at={at("S09", "الزوم")} />
      <Sfx name="whoosh" at={at("S09", "والانتقال")} />
      <Sfx name="pop" at={at("S09", "بجمله") - 4} />
      <Sfx name="sparkle" at={at("S10", "حرف") - 6} />
      <Sfx name="check" at={at("S10", "بيدك") - 4} />
      <Sfx name="enter" at={at("S11", "ميتريكول") - 4} />
      <Sfx name="enter" at={at("S11", "كيو") - 6} />
      <Sfx name="type" at={at("S11", "سلاش") - 2} />
      <Sfx name="check" at={at("S11", "سلاش") + 14} />
      <Sfx name="swish" at={at("S12", "يرفعه") - 6} />
      <Sfx name="ding" at={at("S12", "الرابط")} />
      <Sfx name="type" at={at("S13", "برودوس") - 8} />
      <Sfx name="ding" at={at("S13", "توافق") - 6} />
      <Sfx name="check" at={at("S13", "توافق") + 24} />
      <Sfx name="level" at={at("S13", "ريبورت") - 6} />
      <Sfx name="pop" at={at("S14", "واربعين") - 6} />
      <Sfx name="pop" at={at("S14", "اصوات") - 6} />
      <Sfx name="thud" at={at("S15", "رصيد") - 6} gain={0.6} />
      <Sfx name="thud" at={at("S15", "وميتريكول") - 6} gain={0.6} />
      <Sfx name="impact" at={at("S15", "عليك") - 2} />
      <Sfx name="riser" at={at("S16", "وتابع") - 16} />
      <Sfx name="pop" at={at("S16", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ClaudeGuideThumb: React.FC = () => <Cover />;
