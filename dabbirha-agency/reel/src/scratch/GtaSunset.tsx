import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import setData from "../data/gtaset-timeline.json";
import rateData from "../data/gtarate-timeline.json";
import type { TimelineData } from "../lib/timing";
import { Cam, ShotPlayer, type ShotDef } from "./art";
import { ar, Captions, clamp, ease, jolt, makeStory, MusicBed, pop, RedVignette, SANS, Voices } from "./kit";

/**
 * GTA 6 videos in a «Vice sunset» look (replaces the old neon style):
 * synthwave sunset over the sea, palm silhouettes, a moving neon road grid, and glass UI cards.
 * Voice: Nasser. Ends with the Dabbirha logo.
 */
export const gtaSetTimeline = setData as TimelineData;
export const gtaRateTimeline = rateData as TimelineData;
const txt = { fontFamily: SANS, fontWeight: 700 } as const;
const V = { pink: "#FF3D8B", hot: "#FF5FA2", orange: "#FF9A3D", sun: "#FFD45C", teal: "#22E3D0", violet: "#7B3FF2", deep: "#14062B", ink: "#1A0B2E", glass: "rgba(255,255,255,0.12)", line: "rgba(255,255,255,0.35)", green: "#2FD07A", red: "#FF3B5C" };

// ------------------------------------------------------------ world
const Palm: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; c?: string }> = ({ x, y, s = 1, f, flip, c = "#170824" }) => {
  const sw = Math.sin(f / 35 + x) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M 0 0 Q -30 -260 40 -560 L 62 -556 Q 0 -260 28 0 Z" fill={c} />
      <g transform={`translate(50 -560) rotate(${sw})`}>
        {[-160, -120, -70, -20, 30, 80, 130, 175].map((a, i) => (
          <path key={i} d="M 0 0 Q 120 -60 250 30 Q 130 -20 0 14 Z" fill={c} transform={`rotate(${a + Math.sin(f / 22 + i) * 3})`} />
        ))}
      </g>
    </g>
  );
};

/** Sunset (or night) over the sea: sky, striped sun, skyline, sea glitter, neon grid road, palms. */
const Vice: React.FC<{ f: number; night?: boolean; pan?: number; blur?: number; grid?: number }> = ({ f, night, pan = 0, blur = 0, grid = 1 }) => {
  const H = 1120;
  const sky = night ? ["#050A24", "#14204E", "#3B2A7A", "#8E3FA4"] : ["#22093F", "#6A1A78", "#E23C7C", "#FFB15C"];
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: blur ? `blur(${blur}px)` : undefined }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`sky${night ? "n" : "d"}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={sky[0]} />
            <stop offset="0.45" stopColor={sky[1]} />
            <stop offset="0.8" stopColor={sky[2]} />
            <stop offset="1" stopColor={sky[3]} />
          </linearGradient>
          <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFF07A" />
            <stop offset="0.55" stopColor={V.orange} />
            <stop offset="1" stopColor={V.pink} />
          </linearGradient>
          <linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={night ? "#1C1748" : "#5A1A6A"} />
            <stop offset="1" stopColor={night ? "#060820" : "#1A0630"} />
          </linearGradient>
          <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1A0630" />
            <stop offset="1" stopColor="#0B0218" />
          </linearGradient>
          <clipPath id="sunClip">
            <rect x={0} y={0} width={1080} height={H} />
          </clipPath>
        </defs>
        <rect width={1080} height={H} fill={`url(#sky${night ? "n" : "d"})`} />
        {night &&
          Array.from({ length: 70 }).map((_, i) => (
            <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 800} r={1.5 + random(`sr${i}`) * 2} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 20 + i))} />
          ))}
        <g transform={`translate(${-pan * 0.15} 0)`} clipPath="url(#sunClip)">
          {night ? (
            <>
              <circle cx={820} cy={660} r={130} fill="#FFF3D6" opacity={0.18} />
              <circle cx={820} cy={660} r={86} fill="#FFF6E2" />
            </>
          ) : (
            <g>
              <circle cx={540} cy={H - 40} r={300} fill="url(#sunG)" />
              {Array.from({ length: 7 }).map((_, i) => {
                const y = H - 230 + i * 34 + ((f * 0.6) % 34);
                return <rect key={i} x={200} y={y} width={680} height={6 + i * 2.2} fill={sky[2]} />;
              })}
            </g>
          )}
        </g>
        <g transform={`translate(${-pan * 0.3} 0)`} fill={night ? "#0B0A26" : "#2B0A3E"}>
          {Array.from({ length: 22 }).map((_, i) => {
            const w = 50 + random(`bw${i}`) * 60;
            const h = 60 + random(`bh${i}`) * (i % 5 === 2 ? 300 : 150);
            const x = -200 + i * 70;
            return (
              <g key={i}>
                <rect x={x} y={H - h} width={w} height={h} />
                {Array.from({ length: Math.floor(h / 40) }).map((__, k) =>
                  random(`lw${i}-${k}`) > (night ? 0.4 : 0.7) ? <rect key={k} x={x + 10 + (k % 2) * 20} y={H - h + 14 + k * 34} width={10} height={12} fill={k % 3 ? V.teal : V.hot} opacity={0.8} /> : null,
                )}
              </g>
            );
          })}
        </g>
        <rect y={H} width={1080} height={340} fill="url(#seaG)" />
        {Array.from({ length: 16 }).map((_, i) => {
          const y = H + 10 + i * 20;
          const w = (night ? 120 : 360) * (1 - i / 22) * (0.7 + 0.3 * Math.sin(f / 7 + i));
          return <rect key={i} x={(night ? 820 : 540) - pan * 0.15 - w / 2} y={y} width={w} height={5} rx={3} fill={night ? "#FFF3D6" : V.sun} opacity={0.55 - i * 0.025} />;
        })}
        <rect y={H + 340} width={1080} height={1920 - H - 340} fill="url(#roadG)" />
        <g opacity={grid} stroke={night ? V.teal : V.hot} strokeWidth={3}>
          {Array.from({ length: 17 }).map((_, i) => {
            const x = -1600 + i * 200;
            return <line key={i} x1={540} y1={H + 340} x2={x - pan * 0.8} y2={1920} opacity={0.55} />;
          })}
          {Array.from({ length: 8 }).map((_, i) => {
            const t = ((i + (f / 20) % 1) / 8) ** 2;
            const y = H + 340 + t * (1920 - H - 340);
            return <line key={`h${i}`} x1={0} y1={y} x2={1080} y2={y} opacity={0.2 + 0.6 * t} />;
          })}
        </g>
        <g transform={`translate(${-pan * 1.2} 0)`}>
          <Palm x={60} y={1500} s={1.25} f={f} />
          <Palm x={-40} y={1640} s={1.6} f={f + 30} flip />
          <Palm x={1040} y={1560} s={1.45} f={f + 60} flip />
          <Palm x={1150} y={1700} s={1.8} f={f + 90} />
        </g>
        {Array.from({ length: 16 }).map((_, i) => {
          const y = ((random(`by${i}`) * 1900 - f * (0.6 + random(`bs${i}`))) % 1900 + 1900) % 1900;
          return <circle key={`b${i}`} cx={random(`bx${i}`) * 1080} cy={y} r={3 + random(`bz${i}`) * 5} fill="#fff" opacity={0.18} />;
        })}
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(5,0,20,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ UI pieces
const Glass: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: V.glass, border: `2px solid ${V.line}`, borderRadius: 40, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", boxShadow: "0 30px 80px rgba(10,0,30,0.45)", ...style }}>{children}</div>
);

type Ctl = { kind: "slider"; from: number; to: number; max: number } | { kind: "toggle"; from: boolean; to: boolean } | { kind: "select"; from: string; to: string };
const Row: React.FC<{ en: string; arLabel: string; ctl: Ctl; t: number; hi?: boolean }> = ({ en, arLabel, ctl, t, hi }) => {
  const k = Math.min(1, Math.max(0, t));
  let right: React.ReactNode = null;
  if (ctl.kind === "slider") {
    const v = interpolate(k, [0, 1], [ctl.from, ctl.to]);
    right = (
      <div style={{ display: "flex", alignItems: "center", gap: 18, direction: "ltr" }}>
        <div style={{ position: "relative", width: 260, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.2)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${(v / ctl.max) * 100}%`, borderRadius: 7, background: `linear-gradient(90deg, ${V.teal}, ${V.pink})` }} />
          <div style={{ position: "absolute", left: `calc(${(v / ctl.max) * 100}% - 17px)`, top: -10, width: 34, height: 34, borderRadius: 17, background: "#fff", boxShadow: `0 0 20px ${V.pink}` }} />
        </div>
        <div style={{ ...txt, fontSize: 48, color: "#fff", width: 40, textAlign: "center", fontFamily: "monospace" }}>{Math.round(v)}</div>
      </div>
    );
  } else if (ctl.kind === "toggle") {
    const on = k > 0.5 ? ctl.to : ctl.from;
    right = (
      <div style={{ width: 130, height: 66, borderRadius: 33, background: on ? V.green : "rgba(255,255,255,0.25)", position: "relative", direction: "ltr" }}>
        <div style={{ position: "absolute", top: 6, left: on ? 70 : 6, width: 54, height: 54, borderRadius: 27, background: "#fff" }} />
      </div>
    );
  } else {
    const val = k > 0.5 ? ctl.to : ctl.from;
    right = (
      <div style={{ display: "flex", alignItems: "center", gap: 14, direction: "ltr", ...txt, fontSize: 42, color: "#fff" }}>
        <span style={{ opacity: 0.6 }}>‹</span>
        <span style={{ padding: "4px 22px 10px", borderRadius: 18, background: k > 0.5 ? "rgba(34,227,208,0.25)" : "transparent", fontFamily: "Arial, sans-serif" }}>{val}</span>
        <span style={{ opacity: 0.6 }}>›</span>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 34px", borderRadius: 28, background: hi ? "rgba(255,61,139,0.22)" : "rgba(255,255,255,0.06)", border: hi ? `2px solid ${V.pink}` : "2px solid transparent", direction: "ltr" }}>
      <div>
        <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 44, color: "#fff" }}>{en}</div>
        <div dir="rtl" style={{ ...txt, fontSize: 34, color: "rgba(255,255,255,0.7)", textAlign: "left" }}>
          {arLabel}
        </div>
      </div>
      {right}
    </div>
  );
};

const NumBadge: React.FC<{ n: number; p: number; label: string; icon: string }> = ({ n, p, label, icon }) => (
  <div dir="rtl" style={{ position: "absolute", top: 520, left: 70, right: 70, display: "flex", alignItems: "center", gap: 30, scale: String(p), transformOrigin: "100% 50%" }}>
    <div style={{ width: 190, height: 190, borderRadius: 54, background: `linear-gradient(135deg, ${V.pink}, ${V.orange})`, display: "grid", placeItems: "center", ...txt, fontSize: 130, color: "#fff", boxShadow: `0 0 60px ${V.pink}` }}>{ar(n)}</div>
    <div style={{ flex: 1, ...txt, fontSize: 74, color: "#fff", lineHeight: 1.2, textShadow: "0 6px 24px rgba(0,0,0,0.5)" }}>{label}</div>
    <div style={{ fontSize: 100 }}>{icon}</div>
  </div>
);

const Chip: React.FC<{ p: number; text: string; top: number; color?: string; rot?: number }> = ({ p, text, top, color = V.pink, rot = -3 }) =>
  p > 0.01 ? (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div dir="rtl" style={{ padding: "12px 46px 24px", borderRadius: 30, background: color, ...txt, fontSize: 64, color: "#fff", scale: String(p), rotate: `${rot}deg`, boxShadow: `0 16px 50px ${color}88` }}>
        {text}
      </div>
    </div>
  ) : null;

/** Dabbirha end card on the sunset. */
const EndLogo: React.FC<{ l: number; tFollow: number; line: string; f: number; night?: boolean }> = ({ l, tFollow, line, f, night }) => {
  const logo = pop(l, 2, 30, 160, 12);
  const btn = pop(l, tFollow - 2, 30, 240, 11);
  return (
    <AbsoluteFill>
      <Vice f={f} night={night} grid={0.6} />
      {Array.from({ length: 28 }).map((_, i) => {
        const a = random(`ec${i}`) * Math.PI * 2;
        const v = 6 + random(`ev${i}`) * 12;
        const d = v * l * Math.exp(-l / 36);
        const c = [V.sun, "#fff", V.teal, V.pink][i % 4];
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * d - 6, top: 860 + Math.sin(a) * d - 6 + l * 1.2, width: 12, height: 12, borderRadius: 3, background: c, rotate: `${l * 9 + i * 40}deg`, opacity: interpolate(l, [0, 40, 70], [1, 1, 0], clamp) }} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
        <div style={{ width: 430, height: 430, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: `0 0 90px ${V.pink}aa` }}>
          <Img src={staticFile("brand/logo-color.png")} style={{ width: 360 }} />
        </div>
        <div dir="rtl" style={{ ...txt, fontSize: 70, color: "#fff", opacity: logo, textShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
          {line}
        </div>
        <div dir="rtl" style={{ padding: "14px 70px 26px", borderRadius: 60, background: "#FE2C55", color: "#fff", ...txt, fontSize: 68, scale: String(btn * (1 + 0.04 * Math.sin(l / 5))), opacity: Math.min(1, btn * 1.4), boxShadow: "0 18px 50px rgba(254,44,85,0.5)" }}>
          + تابع دبّرها
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Frame: React.FC<{ l: number; d: number; f: number; night?: boolean; pan?: [number, number]; z?: [number, number]; children?: React.ReactNode; blur?: number }> = ({ l, d, f, night, pan = [0, 60], z = [1.06, 1.0], children, blur }) => {
  const t = Math.min(1, l / d);
  return (
    <AbsoluteFill>
      <Vice f={f} night={night} pan={interpolate(t, [0, 1], pan)} blur={blur} />
      <Cam l={l} d={d} a={[540, 960, z[0]]} b={[540, 960, z[1]]}>
        {children}
      </Cam>
    </AbsoluteFill>
  );
};

// ============================================================ video 1 — settings
const A = makeStory(gtaSetTimeline, "audio/gtaset");

const SettingShot: React.FC<{ id: string; n: number; label: string; icon: string; rows: { en: string; ar: string; ctl: Ctl; cue: [string, number] }[]; l: number; d: number; extra?: (f: number) => React.ReactNode; pan: [number, number] }> = ({ id, n, label, icon, rows, l, d, extra, pan }) => {
  const f = A.start(id) + l;
  const badge = pop(f, A.start(id) + 2, 30, 220, 11);
  const card = pop(f, A.start(id) + 10, 30, 180, 14);
  return (
    <Frame l={l} d={d} f={f} pan={pan}>
      <NumBadge n={n} p={badge} label={label} icon={icon} />
      <div style={{ position: "absolute", top: 790, left: 60, right: 60, opacity: Math.min(1, card * 1.3), translate: `0px ${(1 - card) * 80}px` }}>
        <Glass style={{ padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
          {rows.map((r, i) => {
            const c = r.cue[1];
            const t = ease(f, c - 4, c + 10);
            return <Row key={i} en={r.en} arLabel={r.ar} ctl={r.ctl} t={t} hi={f >= c - 4 && f < c + 40} />;
          })}
        </Glass>
      </div>
      {extra?.(f)}
    </Frame>
  );
};

const setShots: ShotDef[] = [
  {
    at: 0,
    C: ({ l, d }) => {
      const f = l;
      const calm = ease(f, A.at("S01", "الإعدادات") - 4, A.at("S01", "الإعدادات") + 10);
      const sh = 1 - calm;
      const dizzy = pop(f, A.at("S01", "تهتز") - 2, 30, 200, 9);
      const gear = pop(f, A.at("S01", "الإعدادات") - 2, 30, 220, 10);
      return (
        <AbsoluteFill style={{ translate: `${Math.sin(f * 1.9) * 26 * sh}px ${Math.cos(f * 2.3) * 20 * sh}px`, rotate: `${Math.sin(f * 1.3) * 2.5 * sh}deg`, scale: String(1.08) }}>
          <Frame l={l} d={d} f={f} pan={[0, 120]} z={[1.1, 1.0]} blur={10 * sh}>
            <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", fontSize: 330, scale: String(dizzy * (1 - gear)), rotate: `${f * 6}deg` }}>😵‍💫</div>
            <div style={{ position: "absolute", top: 640, left: 0, right: 0, textAlign: "center", fontSize: 330, scale: String(gear), rotate: `${f * 3}deg` }}>⚙️</div>
          </Frame>
          <Chip p={pop(f, A.at("S01", "المشكلة") - 2, 30, 220, 11)} text="٥ إعدادات غيّرها الحين" top={1450} />
        </AbsoluteFill>
      );
    },
  },
  {
    at: A.start("S02"),
    C: ({ l, d }) => {
      const f = A.start("S02") + l;
      const menu = pop(f, A.start("S02") + 2, 30, 200, 13);
      const sel = ease(f, A.at("S02", "وادخل") - 2, A.at("S02", "الإعدادات") + 4);
      const items = ["Map", "Brief", "Stats", "Settings", "Gallery"];
      const cur = Math.round(sel * 3);
      return (
        <Frame l={l} d={d} f={f} pan={[40, 120]} z={[1.08, 1.0]}>
          <div style={{ position: "absolute", top: 560, left: 140, right: 140, scale: String(menu), opacity: Math.min(1, menu * 1.3) }}>
            <Glass style={{ padding: "40px 36px", display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: 10, textAlign: "center", marginBottom: 10 }}>PAUSED</div>
              {items.map((it, i) => (
                <div key={it} style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 52, color: i === cur ? V.deep : "#fff", padding: "14px 30px", borderRadius: 20, background: i === cur ? `linear-gradient(90deg, ${V.teal}, ${V.sun})` : "transparent", direction: "ltr" }}>
                  {it === "Settings" ? "⚙️ " : ""}
                  {it}
                </div>
              ))}
            </Glass>
          </div>
          <Chip p={pop(f, A.at("S02", "أهمها") - 2, 30, 240, 11)} text="رقم ١ أهمها 👀" top={1430} color={V.violet} />
        </Frame>
      );
    },
  },
  {
    at: A.start("S03"),
    C: ({ l, d }) => (
      <SettingShot
        id="S03"
        n={5}
        label="الخريطة الصغيرة"
        icon="🗺️"
        l={l}
        d={d}
        pan={[0, 90]}
        rows={[{ en: "Minimap", ar: "الخريطة الصغيرة", ctl: { kind: "select", from: "Off", to: "Always On" }, cue: ["S03", A.at("S03", "ظاهرة")] }]}
        extra={(f) => {
          const p = pop(f, A.at("S03", "تحفظ") - 2, 30, 200, 12);
          return (
            <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(p) }}>
              <svg width={360} height={360} viewBox="-180 -180 360 360">
                <circle r={170} fill="rgba(10,0,30,0.65)" stroke={V.teal} strokeWidth={8} />
                {[[-150, -40, 150, -40], [-60, -150, -60, 150], [20, -150, 120, 150], [-150, 70, 150, 90]].map((r, i) => (
                  <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke="rgba(255,255,255,0.45)" strokeWidth={14} strokeLinecap="round" />
                ))}
                <path d="M -60 -40 L 20 -40 L 60 80" stroke={V.pink} strokeWidth={10} fill="none" strokeDasharray="300" strokeDashoffset={300 - (f % 90) * 3.3} />
                <path d="M 0 -18 L 14 14 L 0 6 L -14 14 Z" fill={V.sun} transform="translate(-60 -40)" />
              </svg>
            </div>
          );
        }}
      />
    ),
  },
  {
    at: A.start("S04"),
    C: ({ l, d }) => (
      <SettingShot
        id="S04"
        n={4}
        label="التصويب"
        icon="🎯"
        l={l}
        d={d}
        pan={[90, 0]}
        rows={[
          { en: "Targeting Mode", ar: "طريقة التصويب", ctl: { kind: "select", from: "Free Aim", to: "Partial" }, cue: ["S04", A.at("S04", "الجزئي")] },
          { en: "Aim Assist Strength", ar: "قوة المساعدة", ctl: { kind: "slider", from: 1, to: 4, max: 10 }, cue: ["S04", A.at("S04", "أربعة", 1)] },
        ]}
        extra={(f) => {
          const lock = ease(f, A.at("S04", "أربعة", 1), A.at("S04", "تصيب"));
          return (
            <div style={{ position: "absolute", top: 1260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <svg width={300} height={300} viewBox="-150 -150 300 300">
                <circle cx={40} cy={-20} r={44} fill={V.red} opacity={0.85} />
                <g transform={`translate(${interpolate(lock, [0, 1], [-70, 40])} ${interpolate(lock, [0, 1], [60, -20])})`}>
                  <circle r={70} fill="none" stroke="#fff" strokeWidth={6} />
                  <line x1={-100} y1={0} x2={-40} y2={0} stroke="#fff" strokeWidth={6} />
                  <line x1={40} y1={0} x2={100} y2={0} stroke="#fff" strokeWidth={6} />
                  <line x1={0} y1={-100} x2={0} y2={-40} stroke="#fff" strokeWidth={6} />
                  <line x1={0} y1={40} x2={0} y2={100} stroke="#fff" strokeWidth={6} />
                  <circle r={8} fill={lock > 0.95 ? V.green : "#fff"} />
                </g>
              </svg>
            </div>
          );
        }}
      />
    ),
  },
  {
    at: A.start("S05"),
    C: ({ l, d }) => (
      <SettingShot
        id="S05"
        n={3}
        label="الترجمة"
        icon="💬"
        l={l}
        d={d}
        pan={[0, 110]}
        rows={[
          { en: "Subtitles", ar: "الترجمة", ctl: { kind: "select", from: "Missions Only", to: "On" }, cue: ["S05", A.at("S05", "لكل")] },
          { en: "Text Size", ar: "حجم الخط", ctl: { kind: "select", from: "Small", to: "Large" }, cue: ["S05", A.at("S05", "وكبّر")] },
          { en: "Speaker Names", ar: "أسماء المتكلمين", ctl: { kind: "toggle", from: false, to: true }, cue: ["S05", A.at("S05", "أسماء")] },
        ]}
        extra={(f) => {
          const big = ease(f, A.at("S05", "وكبّر"), A.at("S05", "الخط") + 6);
          const who = A.at("S05", "لوسيا") <= f ? "LUCIA" : "JASON";
          const show = f >= A.at("S05", "جيسون") - 4;
          return show ? (
            <div style={{ position: "absolute", top: 1430, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
              <div style={{ padding: "12px 30px", borderRadius: 14, background: "rgba(0,0,0,0.6)", fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 30 + 14 * big, color: "#fff", direction: "ltr" }}>
                <span style={{ color: who === "LUCIA" ? V.hot : V.teal }}>{who}:</span> {who === "LUCIA" ? "Let's get out of here." : "Stay close."}
              </div>
            </div>
          ) : null;
        }}
      />
    ),
  },
  {
    at: A.start("S06"),
    C: ({ l, d }) => {
      const off = ease(A.start("S06") + l, A.at("S06", "طفّه") - 4, A.at("S06", "طفّه") + 10);
      const f = A.start("S06") + l;
      return (
        <AbsoluteFill style={{ translate: `${Math.sin(f * 1.7) * 18 * (1 - off)}px ${Math.cos(f * 2.1) * 14 * (1 - off)}px` }}>
          <SettingShot
            id="S06"
            n={2}
            label="اهتزاز الكاميرا"
            icon="📷"
            l={l}
            d={d}
            pan={[100, 20]}
            rows={[
              { en: "Camera Shake", ar: "اهتزاز الكاميرا", ctl: { kind: "toggle", from: true, to: false }, cue: ["S06", A.at("S06", "طفّه")] },
              { en: "Camera Bob", ar: "اهتزاز المشي", ctl: { kind: "slider", from: 7, to: 3, max: 10 }, cue: ["S06", A.at("S06", "لثلاثة")] },
            ]}
          />
        </AbsoluteFill>
      );
    },
  },
  {
    at: A.start("S07"),
    C: ({ l, d }) => {
      const f = A.start("S07") + l;
      const boom = pop(f, A.start("S07") + 1, 30, 200, 9);
      const v = ease(f, A.at("S07", "نزّلها") - 2, A.at("S07", "لصفر") + 6);
      const cmp = pop(f, A.at("S07", "وشوف") - 2, 30, 200, 12);
      const Mini: React.FC<{ b: number }> = ({ b }) => (
        <div style={{ width: 440, height: 380, borderRadius: 28, overflow: "hidden", position: "relative", border: "3px solid rgba(255,255,255,0.6)" }}>
          <div style={{ position: "absolute", inset: -40, filter: `blur(${b}px)`, translate: `${b * 2}px 0px` }}>
            <svg width={520} height={460} viewBox="0 0 520 460">
              <rect width={520} height={260} fill="#E23C7C" />
              <circle cx={260} cy={260} r={110} fill={V.sun} />
              <rect y={260} width={520} height={200} fill="#1A0630" />
              <Palm x={90} y={440} s={0.6} f={f} />
              <Palm x={460} y={440} s={0.7} f={f} flip />
              <g transform="translate(260 380)">
                <rect x={-110} y={-40} width={220} height={60} rx={20} fill={V.teal} />
                <path d="M -70 -40 L -40 -80 L 50 -80 L 80 -40 Z" fill="#127C7A" />
                <circle cx={-60} cy={22} r={22} fill="#111" />
                <circle cx={60} cy={22} r={22} fill="#111" />
              </g>
            </svg>
          </div>
        </div>
      );
      return (
        <Frame l={l} d={d} f={f} pan={[0, 80]} z={[1.1, 1.0]}>
          <NumBadge n={1} p={boom} label="ضبابية الحركة — الأهم" icon="🔥" />
          <div style={{ position: "absolute", top: 790, left: 60, right: 60, opacity: 1 - cmp }}>
            <Glass style={{ padding: 26 }}>
              <Row en="Motion Blur" arLabel="ضبابية الحركة" ctl={{ kind: "slider", from: 3, to: 0, max: 10 }} t={v} hi />
            </Glass>
          </div>
          {cmp > 0.01 && (
            <div style={{ position: "absolute", top: 820, left: 40, right: 40, display: "flex", justifyContent: "space-between", scale: String(cmp) }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Mini b={10} />
                <div style={{ ...txt, fontSize: 52, color: V.red }}>قبل (٣) 😵</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Mini b={0} />
                <div style={{ ...txt, fontSize: 52, color: V.green }}>بعد (٠) 😎</div>
              </div>
            </div>
          )}
        </Frame>
      );
    },
  },
  {
    at: A.start("S08"),
    C: ({ l, d }) => {
      const f = A.start("S08") + l;
      const p = pop(f, A.at("S08", "زر") - 2, 30, 220, 11);
      return (
        <Frame l={l} d={d} f={f} pan={[60, 0]} z={[1.05, 1.0]}>
          <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(p) }}>
            <Glass style={{ padding: "34px 60px", display: "flex", alignItems: "center", gap: 26, direction: "ltr" }}>
              <div style={{ fontSize: 90, rotate: `${-f * 6}deg` }}>↺</div>
              <div>
                <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 54, color: "#fff" }}>Restore Defaults</div>
                <div dir="rtl" style={{ ...txt, fontSize: 38, color: "rgba(255,255,255,0.75)", textAlign: "left" }}>
                  يرجّع القسم للأصل
                </div>
              </div>
            </Glass>
          </div>
        </Frame>
      );
    },
  },
  {
    at: A.start("S09"),
    C: ({ l, d }) => {
      const f = A.start("S09") + l;
      const save = pop(f, A.at("S09", "احفظ") - 2, 30, 240, 11) * (1 - ease(f, A.at("S09", "ولو") - 6, A.at("S09", "ولو") + 2));
      if (f < A.at("S09", "ولو") - 2)
        return (
          <Frame l={l} d={d} f={f} pan={[0, 60]}>
            <Chip p={save} text="🔖 احفظه قبل تفتح اللعبة" top={860} color={V.violet} rot={0} />
          </Frame>
        );
      return <EndLogo l={f - (A.at("S09", "ولو") - 2)} tFollow={A.at("S09", "تابع") - (A.at("S09", "ولو") - 2)} line="دبّرها… حتى في القيمنق 🎮" f={f} />;
    },
  },
];

const Countdown: React.FC<{ f: number }> = ({ f }) => {
  const ids = ["S03", "S04", "S05", "S06", "S07"];
  if (f < A.start("S03") - 6 || f >= A.start("S08")) return null;
  let cur = 0;
  ids.forEach((id, i) => {
    if (f >= A.start(id)) cur = i;
  });
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16, direction: "ltr" }}>
      {[5, 4, 3, 2, 1].map((n, i) => (
        <div key={n} style={{ width: 70, height: 70, borderRadius: 20, display: "grid", placeItems: "center", ...txt, fontSize: 40, color: i === cur ? V.deep : "#fff", background: i === cur ? V.sun : i < cur ? "rgba(255,61,139,0.6)" : "rgba(255,255,255,0.15)", scale: i === cur ? "1.15" : "1" }}>
          {ar(n)}
        </div>
      ))}
    </div>
  );
};

const SetCover: React.FC = () => (
  <AbsoluteFill>
    <Vice f={0} />
    <div dir="rtl" style={{ position: "absolute", top: 260, left: 50, right: 50, textAlign: "center", ...txt }}>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 150, color: "#fff", letterSpacing: 6, textShadow: `0 0 40px ${V.pink}` }}>GTA 6</div>
      <div style={{ fontSize: 120, color: V.sun, lineHeight: 1.2, WebkitTextStroke: "6px #14062B", paintOrder: "stroke fill" }}>٥ إعدادات</div>
      <div style={{ fontSize: 96, color: "#fff", lineHeight: 1.2, WebkitTextStroke: "6px #14062B", paintOrder: "stroke fill" }}>غيّرها قبل تكمل ⚙️</div>
      <div style={{ display: "inline-block", marginTop: 40, padding: "10px 40px 22px", borderRadius: 30, background: V.pink, color: "#fff", fontSize: 64 }}>رقم ١ أهمها 🔥</div>
    </div>
  </AbsoluteFill>
);

export const GtaSettings: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <SetCover />;
  return (
    <AbsoluteFill style={{ background: V.deep }}>
      <ShotPlayer f={f} shots={setShots} total={gtaSetTimeline.durationInFrames} />
      <Countdown f={f} />
      <Captions timeline={gtaSetTimeline} top={250} />
      <Voices timeline={gtaSetTimeline} SceneVoice={A.SceneVoice} />
      <MusicBed timeline={gtaSetTimeline} src="audio/gtaset/music/calm.mp3" />
      {setShots.slice(1).map((s, i) => (
        <A.Sfx key={i} name="whoosh" at={s.at - 2} gain={0.55} />
      ))}
      <A.Sfx name="glitch" at={2} />
      <A.Sfx name="pop" at={A.at("S01", "الإعدادات")} />
      <A.Sfx name="tick" at={A.at("S02", "الإعدادات")} />
      {["S03", "S04", "S05", "S06"].map((id) => (
        <A.Sfx key={id} name="level" at={A.start(id) + 2} gain={0.6} />
      ))}
      <A.Sfx name="impact" at={A.start("S07") + 1} />
      <A.Sfx name="check" at={A.at("S07", "لصفر")} />
      <A.Sfx name="ding" at={A.at("S08", "زر")} />
      <A.Sfx name="riser" at={A.at("S09", "ولو") - 12} />
      <A.Sfx name="pop" at={A.at("S09", "تابع")} />
    </AbsoluteFill>
  );
};
export const GtaSettingsThumb: React.FC = () => <SetCover />;

// ============================================================ video 2 — Saudi rating 21+
const B = makeStory(gtaRateTimeline, "audio/gtarate");

const Step: React.FC<{ n: number; en: string; arText: string; p: number; hi?: boolean }> = ({ n, en, arText, p, hi }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * 60}px 0px`, padding: "20px 28px", borderRadius: 26, background: hi ? "rgba(34,227,208,0.18)" : "rgba(255,255,255,0.06)", border: hi ? `2px solid ${V.teal}` : "2px solid transparent", direction: "ltr" }}>
    <div style={{ width: 70, height: 70, borderRadius: 35, background: V.teal, display: "grid", placeItems: "center", ...txt, fontSize: 40, color: V.deep, flexShrink: 0 }}>{ar(n)}</div>
    <div>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 42, color: "#fff" }}>{en}</div>
      <div dir="rtl" style={{ ...txt, fontSize: 34, color: "rgba(255,255,255,0.75)", textAlign: "left" }}>
        {arText}
      </div>
    </div>
  </div>
);

const Kid: React.FC<{ age: string }> = ({ age }) => (
  <svg width={360} height={420} viewBox="-180 -260 360 420">
    <rect x={-110} y={0} width={220} height={160} rx={60} fill={V.teal} />
    <circle cy={-80} r={92} fill="#F0C8A2" />
    <path d="M -92 -100 Q -80 -190 0 -186 Q 86 -186 92 -96 Q 40 -140 -20 -130 Q -60 -126 -92 -100 Z" fill="#2A1A12" />
    <circle cx={-32} cy={-82} r={9} fill="#1A0B2E" />
    <circle cx={32} cy={-82} r={9} fill="#1A0B2E" />
    <path d="M -24 -40 Q 0 -24 24 -40" stroke="#1A0B2E" strokeWidth={7} fill="none" strokeLinecap="round" />
    <g transform="translate(110 -190)">
      <rect x={-70} y={-50} width={140} height={90} rx={28} fill="#fff" />
      <text textAnchor="middle" y={22} {...txt} fontSize={62} fill={V.deep}>
        {age}
      </text>
    </g>
  </svg>
);

const rateShots: ShotDef[] = [
  {
    at: 0,
    C: ({ l, d }) => {
      const f = l;
      const hit = B.at("R01", "هالرقم");
      const badge = pop(f, hit - 6, 30, 260, 9);
      const j = jolt(f, hit);
      return (
        <AbsoluteFill style={{ translate: `${j.sx}px ${j.sy}px` }}>
          <Frame l={l} d={d} f={f} night pan={[0, 100]} z={[1.12, 1.0]}>
            <div style={{ position: "absolute", top: 640, left: 120, scale: String(pop(f, 2, 30, 200, 12)) }}>
              <Kid age={ar(15)} />
            </div>
            <div style={{ position: "absolute", top: 700, right: 90, width: 380, height: 380, borderRadius: 60, background: V.red, display: "grid", placeItems: "center", ...txt, fontSize: 170, color: "#fff", scale: String(badge), rotate: `${(1 - badge) * 40 + 6}deg`, boxShadow: `0 0 80px ${V.red}` }}>
              <span style={{ direction: "ltr" }}>21+</span>
            </div>
          </Frame>
          <RedVignette k={j.k * 0.7} />
        </AbsoluteFill>
      );
    },
  },
  {
    at: B.start("R02"),
    C: ({ l, d }) => {
      const f = B.start("R02") + l;
      const climb = ease(f, B.at("R02", "صنّفتها"), B.at("R02", "وفوق") + 6);
      const top = pop(f, B.at("R02", "أعلى") - 2, 30, 220, 11);
      const steps = 6;
      return (
        <Frame l={l} d={d} f={f} night pan={[80, 0]}>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Glass style={{ padding: "16px 40px 26px", borderRadius: 30 }}>
              <div dir="rtl" style={{ ...txt, fontSize: 52, color: "#fff" }}>
                هيئة الإعلام — التصنيف العمري
              </div>
            </Glass>
          </div>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {Array.from({ length: steps }).map((_, i) => {
              const on = climb * steps > i;
              const last = i === steps - 1;
              return (
                <g key={i} transform={`translate(${180 + i * 120} ${1420 - i * 100})`}>
                  <rect x={0} y={0} width={120} height={100 + i * 100} fill={last ? (on ? V.red : "rgba(255,255,255,0.15)") : on ? "rgba(34,227,208,0.55)" : "rgba(255,255,255,0.12)"} stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
                </g>
              );
            })}
          </svg>
          <div style={{ position: "absolute", top: 760, left: 760, scale: String(top), direction: "ltr", padding: "10px 30px 18px", borderRadius: 26, background: V.red, ...txt, fontSize: 90, color: "#fff", boxShadow: `0 0 60px ${V.red}` }}>21+</div>
          <Chip p={top} text="أعلى تصنيف 🔝" top={1520} color={V.violet} rot={0} />
        </Frame>
      );
    },
  },
  {
    at: B.start("R03"),
    C: ({ l, d }) => {
      const f = B.start("R03") + l;
      const items: [string, string, string][] = [
        ["💥", "عنف", "عنف"],
        ["🤬", "ألفاظ", "وألفاظ"],
        ["🔞", "للكبار", "ومشاهد"],
      ];
      return (
        <Frame l={l} d={d} f={f} night pan={[0, 70]}>
          <div dir="rtl" style={{ position: "absolute", top: 700, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
            {items.map(([ic, label, cue]) => {
              const p = pop(f, B.at("R03", cue) - 2, 30, 220, 11);
              return (
                <Glass key={label} style={{ width: 290, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                  <div style={{ fontSize: 140 }}>{ic}</div>
                  <div style={{ ...txt, fontSize: 56, color: "#fff" }}>{label}</div>
                </Glass>
              );
            })}
          </div>
        </Frame>
      );
    },
  },
  {
    at: B.start("R04"),
    C: ({ l, d }) => {
      const f = B.start("R04") + l;
      const head = pop(f, B.start("R04") + 2, 30, 220, 12);
      const s1 = pop(f, B.at("R04", "الإعدادات") - 2, 30, 200, 13);
      const s2 = pop(f, B.at("R04", "العائلة") - 2, 30, 200, 13);
      const s3 = pop(f, B.at("R04", "وحدد") - 2, 30, 200, 13);
      return (
        <Frame l={l} d={d} f={f} night pan={[0, 90]} z={[1.08, 1.0]}>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(head) }}>
            <div style={{ padding: "10px 40px 20px", borderRadius: 30, background: "#2C5BE0", ...txt, fontSize: 60, color: "#fff", direction: "ltr" }}>🎮 PS5</div>
          </div>
          <div style={{ position: "absolute", top: 700, left: 60, right: 60 }}>
            <Glass style={{ padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
              <Step n={1} en="Settings ⚙️" arText="الإعدادات" p={s1} hi={s2 < 0.5} />
              <Step n={2} en="Family and Parental Controls" arText="العائلة والرقابة الأبوية" p={s2} hi={s2 >= 0.5 && s3 < 0.5} />
              <Step n={3} en="Age Level for Games" arText="حدد عمر الألعاب لحساب ولدك" p={s3} hi={s3 >= 0.5} />
            </Glass>
          </div>
        </Frame>
      );
    },
  },
  {
    at: B.start("R05"),
    C: ({ l, d }) => {
      const f = B.start("R05") + l;
      const phone = pop(f, B.at("R05", "نزّل") - 2, 30, 180, 13);
      const age = ease(f, B.at("R05", "العمر") - 2, B.at("R05", "العمر") + 14);
      const ask = ease(f, B.at("R05", "اسأل") - 2, B.at("R05", "اسأل") + 6);
      return (
        <Frame l={l} d={d} f={f} night pan={[90, 10]} z={[1.08, 1.0]}>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, B.start("R05") + 2, 30, 220, 12)) }}>
            <div style={{ padding: "10px 40px 20px", borderRadius: 30, background: "#1E9E4A", ...txt, fontSize: 60, color: "#fff", direction: "ltr" }}>🎮 Xbox</div>
          </div>
          <div style={{ position: "absolute", top: 660, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(phone), translate: `0px ${(1 - phone) * 200}px` }}>
            <div style={{ width: 520, height: 880, borderRadius: 70, background: "#0E0A1E", border: "10px solid #2A2540", padding: "60px 30px", display: "flex", flexDirection: "column", gap: 26, boxShadow: `0 0 70px ${V.teal}55` }}>
              <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 38, color: "#fff", textAlign: "center", direction: "ltr" }}>Xbox Family Settings</div>
              <div style={{ padding: 24, borderRadius: 26, background: "rgba(255,255,255,0.08)", direction: "ltr" }}>
                <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 32, color: "rgba(255,255,255,0.8)" }}>Content filter · Age</div>
                <div style={{ ...txt, fontSize: 90, color: V.sun, textAlign: "center" }}>{ar(Math.round(interpolate(age, [0, 1], [21, 12])))}</div>
              </div>
              <div style={{ padding: 24, borderRadius: 26, background: ask > 0.5 ? "rgba(47,208,122,0.2)" : "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between", direction: "ltr" }}>
                <div>
                  <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 700, fontSize: 34, color: "#fff" }}>Ask a parent</div>
                  <div dir="rtl" style={{ ...txt, fontSize: 28, color: "rgba(255,255,255,0.7)", textAlign: "left" }}>
                    اسأل ولي الأمر قبل الشراء
                  </div>
                </div>
                <div style={{ width: 110, height: 58, borderRadius: 29, background: ask > 0.5 ? V.green : "rgba(255,255,255,0.25)", position: "relative" }}>
                  <div style={{ position: "absolute", top: 5, left: ask > 0.5 ? 57 : 5, width: 48, height: 48, borderRadius: 24, background: "#fff" }} />
                </div>
              </div>
            </div>
          </div>
        </Frame>
      );
    },
  },
  {
    at: B.start("R06"),
    C: ({ l, d }) => {
      const f = B.start("R06") + l;
      const lock = pop(f, B.at("R06", "كلمة") - 2, 30, 220, 10);
      const pw = ease(f, B.at("R06", "طلب") - 2, B.at("R06", "المرور") + 4);
      const lim = ease(f, B.at("R06", "حد") - 2, B.at("R06", "صفر") + 4);
      const bill = pop(f, B.at("R06", "بفاتورة") - 2, 30, 240, 10);
      return (
        <Frame l={l} d={d} f={f} night pan={[0, 80]} z={[1.1, 1.0]}>
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ position: "relative", width: 460, height: 280, borderRadius: 30, background: `linear-gradient(135deg, ${V.violet}, ${V.pink})`, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" }}>
              <div style={{ position: "absolute", top: 50, left: 40, width: 80, height: 60, borderRadius: 12, background: V.sun }} />
              <div style={{ position: "absolute", bottom: 40, left: 40, fontFamily: "monospace", fontSize: 38, color: "#fff", letterSpacing: 4 }}>•••• •••• •••• 2025</div>
              <div style={{ position: "absolute", top: -60, right: -40, fontSize: 170, scale: String(lock) }}>🔒</div>
            </div>
          </div>
          <div style={{ position: "absolute", top: 900, left: 60, right: 60 }}>
            <Glass style={{ padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
              <Row en="Require Password at Checkout" arLabel="طلب كلمة المرور عند الشراء" ctl={{ kind: "toggle", from: false, to: true }} t={pw} hi={pw > 0.5 && lim < 0.5} />
              <Row en="Child · Monthly Spending Limit" arLabel="حد الصرف لحساب ولدك" ctl={{ kind: "slider", from: 10, to: 0, max: 10 }} t={lim} hi={lim > 0.5} />
            </Glass>
          </div>
          <Chip p={bill} text="لا فواتير مفاجئة 🧾❌" top={1440} color={V.violet} rot={0} />
        </Frame>
      );
    },
  },
  {
    at: B.start("R07"),
    C: ({ l, d }) => {
      const f = B.start("R07") + l;
      const a = pop(f, B.at("R07", "استمتع") - 2, 30, 220, 11);
      const s = pop(f, B.at("R07", "ارسله") - 2, 30, 220, 11);
      return (
        <Frame l={l} d={d} f={f} night pan={[60, 0]}>
          <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 50 }}>
            <Glass style={{ width: 400, height: 420, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: String(a) }}>
              <div style={{ fontSize: 150 }}>🎮</div>
              <div dir="rtl" style={{ ...txt, fontSize: 52, color: "#fff" }}>
                فوق ٢١؟ استمتع
              </div>
            </Glass>
            <Glass style={{ width: 400, height: 420, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: String(s) }}>
              <div style={{ fontSize: 150 }}>📤</div>
              <div dir="rtl" style={{ ...txt, fontSize: 52, color: "#fff" }}>
                ارسله لأهل بيتك
              </div>
            </Glass>
          </div>
        </Frame>
      );
    },
  },
  {
    at: B.start("R08"),
    C: ({ l }) => {
      const f = B.start("R08") + l;
      return <EndLogo l={l} tFollow={B.at("R08", "وتابع") - B.start("R08")} line="دبّرها… وبيتك بأمان 🛡️" f={f} night />;
    },
  },
];

const RateCover: React.FC = () => (
  <AbsoluteFill>
    <Vice f={0} night />
    <div dir="rtl" style={{ position: "absolute", top: 240, left: 50, right: 50, textAlign: "center", ...txt }}>
      <div style={{ fontSize: 104, color: "#fff", lineHeight: 1.2, WebkitTextStroke: "6px #050A24", paintOrder: "stroke fill" }}>ولدك يبغى</div>
      <div style={{ fontFamily: "Arial, sans-serif", fontWeight: 900, fontSize: 150, color: "#fff", textShadow: `0 0 40px ${V.teal}`, direction: "ltr" }}>GTA 6</div>
      <div style={{ display: "inline-block", marginTop: 30, padding: "10px 50px 24px", borderRadius: 40, background: V.red, color: "#fff", fontSize: 130, direction: "ltr", boxShadow: `0 0 70px ${V.red}` }}>21+</div>
      <div style={{ fontSize: 70, color: V.sun, marginTop: 40, WebkitTextStroke: "4px #050A24", paintOrder: "stroke fill" }}>شوف هذا قبل تشتريها 🔒</div>
    </div>
  </AbsoluteFill>
);

export const GtaRating: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <RateCover />;
  return (
    <AbsoluteFill style={{ background: V.deep }}>
      <ShotPlayer f={f} shots={rateShots} total={gtaRateTimeline.durationInFrames} />
      <Captions timeline={gtaRateTimeline} top={250} />
      <Voices timeline={gtaRateTimeline} SceneVoice={B.SceneVoice} />
      <MusicBed timeline={gtaRateTimeline} src="audio/gtarate/music/calm.mp3" />
      {rateShots.slice(1).map((s, i) => (
        <B.Sfx key={i} name="whoosh" at={s.at - 2} gain={0.55} />
      ))}
      <B.Sfx name="impact" at={B.at("R01", "هالرقم")} />
      <B.Sfx name="level" at={B.at("R02", "وفوق")} />
      <B.Sfx name="pop" at={B.at("R03", "عنف")} />
      <B.Sfx name="pop" at={B.at("R03", "وألفاظ")} />
      <B.Sfx name="pop" at={B.at("R03", "ومشاهد")} />
      <B.Sfx name="tick" at={B.at("R04", "العائلة")} />
      <B.Sfx name="check" at={B.at("R04", "وحدد")} />
      <B.Sfx name="check" at={B.at("R05", "اسأل")} />
      <B.Sfx name="thud" at={B.at("R06", "كلمة")} />
      <B.Sfx name="ding" at={B.at("R06", "صفر")} />
      <B.Sfx name="riser" at={B.start("R08") - 12} />
      <B.Sfx name="pop" at={B.at("R08", "وتابع")} />
    </AbsoluteFill>
  );
};
export const GtaRatingThumb: React.FC = () => <RateCover />;
