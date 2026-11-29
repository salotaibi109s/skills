import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, spring, staticFile } from "remotion";
import data from "../data/nb1-timeline.json";
import mouthData from "../data/nb1-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { Shikhbout } from "./Shikhbout";
import { runPose, StickHero, type StickProps } from "./Stick";

const T = data as TimelineData;
const { line, at, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "nb1");
const S = (id: string) => line(id).from;
export const INK = "#151515";
export const PEN = "#4A4A55";
export const GROUND = 1480;

/* ------------------------------------------------------------------ helpers */

export const Cam: React.FC<{ fx: number; fy: number; z: number; rot?: number; shake?: number; f?: number; children: React.ReactNode }> = ({ fx, fy, z, rot = 0, shake = 0, f = 0, children }) => {
  const sx = shake ? Math.sin(f * 2.7) * shake : 0;
  const sy = shake ? Math.cos(f * 3.3) * shake : 0;
  return <g transform={`translate(${540 + sx} ${960 + sy}) rotate(${rot}) scale(${z}) translate(${-fx} ${-fy})`}>{children}</g>;
};

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

/** Notebook paper world: lines, red margin, spiral holes; width spans x0..x1. */
export const Page: React.FC<{ x0?: number; x1?: number; erased?: [number, number] | null; tint?: string }> = ({ x0 = -1600, x1 = 3200, erased, tint = "#FBFAF3" }) => (
  <g>
    <rect x={x0} y={-600} width={x1 - x0} height={3200} fill={tint} />
    {Array.from({ length: 44 }).map((_, i) => (
      <line key={i} x1={x0} x2={x1} y1={-560 + i * 74} y2={-560 + i * 74} stroke="#C9DAEA" strokeWidth={4} />
    ))}
    <line x1={x0} x2={x1} y1={GROUND} y2={GROUND} stroke="#9DB7D0" strokeWidth={6} />
    {erased && <rect x={erased[0]} y={-600} width={erased[1] - erased[0]} height={3200} fill={tint} />}
  </g>
);

export const Doodle: React.FC<{ kind: "house" | "tree" | "sun" | "car" | "cloud" | "star"; x: number; y: number; s?: number; o?: number }> = ({ kind, x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={PEN} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={o}>
    {kind === "house" && (
      <>
        <path d="M-120 0 v-160 h240 v160 M-150 -150 L0 -270 L150 -150" />
        <rect x={-30} y={-90} width={60} height={90} />
        <rect x={-95} y={-130} width={45} height={45} />
        <rect x={50} y={-130} width={45} height={45} />
      </>
    )}
    {kind === "tree" && (
      <>
        <path d="M0 0 v-150" />
        <path d="M-90 -170 q-30 -80 40 -110 q40 -70 110 -10 q80 20 30 100 q-20 50 -90 30 q-60 30 -90 -10Z" />
      </>
    )}
    {kind === "sun" && (
      <>
        <circle r={60} />
        {Array.from({ length: 10 }).map((_, i) => (
          <path key={i} d={`M${Math.cos(i * 0.628) * 80} ${Math.sin(i * 0.628) * 80} L${Math.cos(i * 0.628) * 120} ${Math.sin(i * 0.628) * 120}`} />
        ))}
      </>
    )}
    {kind === "car" && (
      <>
        <path d="M-130 -30 h260 v-50 h-60 l-40 -50 h-80 l-40 50 h-40Z" />
        <circle cx={-70} cy={-20} r={28} />
        <circle cx={70} cy={-20} r={28} />
      </>
    )}
    {kind === "cloud" && <path d="M-100 0 q-40 -50 20 -70 q20 -60 90 -30 q60 -20 70 40 q50 20 10 60Z" />}
    {kind === "star" && <path d="M0 -50 L14 -14 L52 -14 L22 8 L32 46 L0 24 L-32 46 L-22 8 L-52 -14 L-14 -14Z" />}
  </g>
);

export const SpeedLines: React.FC<{ f: number; dir?: 1 | -1; o?: number }> = ({ f, dir = 1, o = 0.5 }) => (
  <g opacity={o}>
    {Array.from({ length: 14 }).map((_, i) => {
      const y = 200 + ((i * 131) % 1500);
      const x = ((f * 90 * dir + i * 377) % 1600) - 260;
      return <line key={i} x1={x} x2={x + 220 * dir} y1={y} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);

export const RadialLines: React.FC<{ f: number; o?: number }> = ({ f, o = 0.35 }) => (
  <g opacity={o}>
    {Array.from({ length: 24 }).map((_, i) => {
      const a = (i / 24) * Math.PI * 2 + (f % 2) * 0.05;
      const r0 = 520 + ((i * 53 + f * 20) % 120);
      return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0} x2={540 + Math.cos(a) * 1400} y2={960 + Math.sin(a) * 1400} stroke={INK} strokeWidth={8} />;
    })}
  </g>
);

/** Running hero; dir -1 runs left. */
export const Runner: React.FC<Omit<StickProps, "x" | "y"> & { x: number; f: number; dirn?: 1 | -1; k?: number; speed?: number }> = ({ x, f, dirn = -1, k = 1, speed = 0.55, ...p }) => {
  const r = runPose(f * speed, k);
  return <StickHero x={x} y={GROUND - r.bob} flip={dirn < 0} lean={r.lean} legL={r.legL} legR={r.legR} armL={r.armL} armR={r.armR} {...p} />;
};

export const Ruler: React.FC<{ x: number; y: number; s: number; r?: number }> = ({ x, y, s, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-260} y={-34} width={520} height={68} rx={8} fill="#FFD23F" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 26 }).map((_, i) => (
      <line key={i} x1={-240 + i * 19} x2={-240 + i * 19} y1={-34} y2={i % 5 === 0 ? 6 : -12} stroke={INK} strokeWidth={4} />
    ))}
  </g>
);

export const Pencil: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-900} width={120} height={800} fill="#FFC83D" stroke={INK} strokeWidth={8} />
    <rect x={-60} y={-980} width={120} height={80} fill="#F28CA8" stroke={INK} strokeWidth={8} />
    <rect x={-60} y={-905} width={120} height={30} fill="#B8C2CC" stroke={INK} strokeWidth={6} />
    <path d="M-60 -100 L0 40 L60 -100Z" fill="#F2D3A6" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-18 -2 L0 40 L18 -2Z" fill={INK} />
  </g>
);

export const Hole: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <path d={`M${x} ${GROUND} l20 30 l25 -20 l30 40 l25 -25 l30 30 l${w - 130} 0 l-20 -30 l-25 20 l-30 -40 l-25 25 Z`} fill="#2A2A33" stroke={INK} strokeWidth={6} />
);

/** Page flip overlay: a page sweeping across (k 0..1). */
export const PageFlip: React.FC<{ k: number }> = ({ k }) =>
  k <= 0 || k >= 1 ? null : (
    <AbsoluteFill style={{ perspective: 1800, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `rotateY(${-k * 180}deg)`, background: "#FBFAF3", backgroundImage: "repeating-linear-gradient(#FBFAF3 0 70px, #C9DAEA 70px 74px)", boxShadow: `${30 - k * 60}px 0 60px rgba(0,0,0,0.35)`, backfaceVisibility: "hidden" }} />
    </AbsoluteFill>
  );

export const Caption: React.FC<{ text: string; color?: string; top?: number; k?: number; stroke?: string }> = ({ text, color = INK, top = 260, k = 1, stroke = "#fff" }) => (
  <div dir="rtl" style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 92, color, transform: `scale(${0.6 + 0.4 * k}) rotate(-3deg)`, opacity: k, textShadow: `6px 6px 0 ${stroke}, -6px -6px 0 ${stroke}, 6px -6px 0 ${stroke}, -6px 6px 0 ${stroke}` }}>
    {text}
  </div>
);

/* ------------------------------------------------------------------ episode */

export const NotebookA: React.FC = () => {
  const s2 = S("B02-S");
  const s3 = S("B03-H");
  const s4 = S("B04-N");
  const s5 = S("B05-Z");
  const s6 = S("B06-S");
  const s7 = S("B07-Z");
  const s8 = S("B08-N");
  const bulb = at("B08-N") - 10;
  const s9 = S("B09-H");
  const s10 = S("B10-N");
  const s11 = S("B11-S");
  const s12 = S("B12-Z");
  const hi5 = at("B12-Z") - 20;
  const pencilIn = at("B12-Z") + 20;
  const tbc = pencilIn + 140;
  const endFrom = tbc + 60;
  const total = T.durationInFrames;
  const tZ = (f: number) => talkOf("Z", f);
  const tN = (f: number) => talkOf("N", f);
  const tH = (f: number) => talkOf("H", f);
  return (
    <AbsoluteFill style={{ background: "#FBFAF3" }}>
      {/* 1 HOOK: page flips, Shikhbout bursts out eating a house, Zeko sprints at camera */}
      <Shot from={0} to={s2}>
        {(f, l) => {
          const zk = ease(l, 8, s2 - 4);
          const eat = ease(l, 6, 40);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1} f={f} shake={l > 8 && l < 40 ? 12 : 4}>
                  <Page />
                  <Doodle kind="sun" x={820} y={420} s={0.9} />
                  <Doodle kind="house" x={760} y={GROUND} s={1.2} o={1 - eat} />
                  {eat > 0 && [0, 1, 2, 3].map((i) => <Doodle key={i} kind="star" x={700 + i * 60} y={GROUND - 200 - eat * 200 - i * 30} s={0.4} o={1 - eat} />)}
                  <Shikhbout x={820} y={GROUND - 230} s={0.7 + eat * 0.4} f={f} look={-1} />
                  <StickHero x={420 - zk * 60} y={GROUND + zk * 360} s={0.9 + zk * 0.9} variant="zeko" expr="shock" talk={tZ(f)} {...(() => { const r = runPose(f * 0.7, 1); return { legL: r.legL, legR: r.legR, armL: r.armL, armR: r.armR }; })()} />
                </Cam>
                <RadialLines f={f} o={0.25 + zk * 0.2} />
              </Svg>
              <PageFlip k={ease(l, 0, 12)} />
              <Caption text="ارررركض!!" k={ease(f, at("B01-Z"), at("B01-Z") + 6)} top={260} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 2 side-scroll chase, the lines behind Shikhbout get erased */}
      <Shot from={s2} to={s3}>
        {(f, l) => {
          const camX = 540 - l * 22;
          const zx = camX - 160;
          const mx = camX + 300 + Math.sin(l / 6) * 30;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={camX} fy={1250} z={1.05} f={f} shake={5}>
                  <Page erased={[mx + 40, mx + 2000]} />
                  <Doodle kind="tree" x={200} y={GROUND} />
                  <Doodle kind="cloud" x={-300} y={500} />
                  <Doodle kind="car" x={-700} y={GROUND} />
                  <Doodle kind="star" x={-1000} y={700} />
                  <Runner x={zx} f={f} variant="zeko" expr="shock" talk={tZ(f)} speed={0.7} />
                  <Shikhbout x={mx} y={GROUND - 230} s={0.85} f={f} look={-1} mood="angry" />
                </Cam>
                <SpeedLines f={f} dir={1} o={0.35} />
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 3 Nouri & Fahim turn, Zeko zooms past */}
      <Shot from={s3} to={s4}>
        {(f, l) => {
          const zx = 1200 - l * 40;
          const go = l > 40;
          return (
            <Svg>
              <Cam fx={540} fy={1200} z={1.15} f={f} shake={l < 10 ? 6 : 0}>
                <Page />
                <Doodle kind="tree" x={880} y={GROUND} s={1.1} />
                {go ? (
                  <>
                    <Runner x={420 - (l - 40) * 9} f={f} variant="nouri" expr="shock" talk={tN(f)} speed={0.7} />
                    <Runner x={640 - (l - 40) * 9} f={f + 7} variant="fahim" expr="shock" talk={tH(f)} speed={0.7} />
                  </>
                ) : (
                  <>
                    <StickHero x={420} y={GROUND} variant="nouri" expr="shock" talk={tN(f)} armL={[-112, -150]} armR={[112, 150]} />
                    <StickHero x={660} y={GROUND} variant="fahim" expr="shock" talk={tH(f)} armR={[115, 160]} armL={[-30, -10]} />
                  </>
                )}
                {zx > -300 && <Runner x={zx} f={f} variant="zeko" expr="shock" speed={0.9} sq={0.95} />}
              </Cam>
              <SpeedLines f={f} dir={1} o={0.25} />
            </Svg>
          );
        }}
      </Shot>
      {/* 4 the torn hole: slow-motion jump */}
      <Shot from={s4} to={s5}>
        {(f, l) => {
          const dur = s5 - s4;
          const jumpStart = 30;
          const slow = (t: number) => (t < jumpStart ? 0 : Math.min(1, (t - jumpStart) / (dur - jumpStart - 10)));
          const camX = 540 - l * 6;
          const arc = (k: number, i: number) => {
            const kk = Math.max(0, Math.min(1, k - i * 0.16));
            return { x: 820 - i * 230 - kk * 560, y: GROUND - Math.sin(kk * Math.PI) * 360, kk };
          };
          const k = slow(l);
          const mid = k > 0.2 && k < 0.8;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={camX} fy={1250} z={mid ? 1.2 : 1.05} f={f} rot={mid ? -4 : 0}>
                  <Page />
                  <Hole x={300} w={320} />
                  {(["zeko", "nouri", "fahim"] as const).map((v, i) => {
                    if (l < jumpStart) return <Runner key={v} x={1000 + i * 150 - l * 6} f={f + i * 5} variant={v} expr="shock" talk={v === "nouri" ? tN(f) : 0} speed={0.6} />;
                    const a = arc(k * 1.35, i);
                    const tuck = Math.sin(a.kk * Math.PI);
                    return (
                      <StickHero key={v} x={a.x} y={a.y} variant={v} flip expr={a.kk > 0.95 ? "happy" : "shock"} talk={v === "nouri" ? tN(f) : 0} lean={-20 * tuck} armL={[-150 * tuck - 20, -160 * tuck]} armR={[150 * tuck + 20, 160 * tuck]} legL={[-60 * tuck, 40 * tuck]} legR={[40 * tuck, 90 * tuck]} />
                    );
                  })}
                </Cam>
                {!mid && <SpeedLines f={f} dir={1} o={0.3} />}
              </Svg>
              {mid && <AbsoluteFill style={{ border: "40px solid rgba(0,0,0,0.85)", borderLeft: "none", borderRight: "none" }} />}
              <Caption text="نطّوا!!" k={ease(f, at("B04-N"), at("B04-N") + 6)} top={240} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 5 slide down the pencil */}
      <Shot from={s5} to={s6}>
        {(f, l) => {
          const k = ease(l, 8, s6 - s5 - 6);
          const p = (i: number) => {
            const kk = Math.max(0, Math.min(1, k - i * 0.12));
            return { x: 860 - kk * 600, y: 760 + kk * 600 };
          };
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={900} z={1} f={f}>
                  <Page tint="#F6F4EA" />
                  <Pencil x={180} y={1560} s={1.3} r={45} />
                  {(["zeko", "nouri", "fahim"] as const).map((v, i) => {
                    const q = p(i);
                    return <StickHero key={v} x={q.x} y={q.y} s={0.8} variant={v} flip expr={v === "zeko" ? "laugh" : "shock"} talk={v === "zeko" ? tZ(f) : 0} lean={-35} armL={[-140, -170]} armR={[140, 170]} legL={[60, 80]} legR={[70, 90]} />;
                  })}
                </Cam>
                <g transform="rotate(-45 540 960)">
                  <SpeedLines f={f} dir={-1} o={0.3} />
                </g>
              </Svg>
              <PageFlip k={ease(l, 0, 10)} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 6 Shikhbout grows, eating doodles (low angle) */}
      <Shot from={s6} to={s7}>
        {(f, l) => {
          const g = ease(l, 0, s7 - s6);
          return (
            <Svg>
              <Cam fx={540} fy={1100 - g * 100} z={1.1 + g * 0.2} f={f} shake={6 + g * 8} rot={Math.sin(l / 10) * 2}>
                <Page tint="#F6F4EA" />
                <Doodle kind="sun" x={300} y={500} o={1 - ease(l, 10, 30)} />
                <Doodle kind="car" x={820} y={GROUND} o={1 - ease(l, 30, 50)} />
                <Doodle kind="cloud" x={760} y={420} o={1 - ease(l, 50, 70)} />
                <Shikhbout x={540} y={GROUND - 260 - g * 200} s={0.9 + g * 0.9} f={f} mood="angry" look={0} />
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 7 cornered at the spiral binding */}
      <Shot from={s7} to={s8}>
        {(f, l) => (
          <Svg>
            <Cam fx={420} fy={1150} z={1.15} f={f} shake={4}>
              <Page tint="#F6F4EA" />
              {Array.from({ length: 16 }).map((_, i) => (
                <g key={i}>
                  <ellipse cx={60} cy={200 + i * 110} rx={34} ry={26} fill="#2A2A33" />
                  <path d={`M30 ${200 + i * 110} q-60 -20 -40 -60`} stroke="#9AA6B2" strokeWidth={14} fill="none" />
                </g>
              ))}
              <StickHero x={180} y={GROUND} variant="nouri" expr="shock" armL={[-40, -10]} armR={[30, 10]} sq={1 + Math.sin(f / 2) * 0.02} />
              <StickHero x={340} y={GROUND} variant="zeko" expr="shock" talk={tZ(f)} armR={[100, 140]} armL={[-30, -10]} sq={1 + Math.sin(f / 2 + 1) * 0.02} />
              <StickHero x={500} y={GROUND} variant="fahim" expr="shock" armL={[-40, -10]} armR={[30, 10]} sq={1 + Math.sin(f / 2 + 2) * 0.02} />
              <Shikhbout x={1000 - ease(l, 0, 40) * 120} y={GROUND - 480} s={1.8} f={f} mood="angry" look={-1} />
            </Cam>
          </Svg>
        )}
      </Shot>
      {/* 8 the idea: Nouri lights up */}
      <Shot from={s8} to={s9}>
        {(f, l) => {
          const lit = f >= bulb;
          const showRule = f >= at("B08-N") + 50;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={300} fy={lit ? 1050 : 1150} z={lit ? 2.1 : 1.6} f={f}>
                  <Page tint="#F6F4EA" />
                  <StickHero x={300} y={GROUND} variant="nouri" expr={lit ? "happy" : "think"} glow={lit ? 1 : 0} talk={tN(f)} armR={lit ? [150, 175] : [40, 150]} />
                </Cam>
                {lit && <RadialLines f={f} o={0.18} />}
              </Svg>
              {lit && Math.abs(f - bulb) < 6 && <Flash l={f - bulb} color="#FFF6C8" />}
              {showRule && (
                <div dir="rtl" style={{ position: "absolute", bottom: 260, left: 60, right: 60, display: "flex", justifyContent: "space-around", fontFamily: FONT, fontWeight: 800, fontSize: 48, opacity: ease(f, at("B08-N") + 50, at("B08-N") + 62) }}>
                  <div style={{ textAlign: "center", background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, padding: "16px 26px" }}>
                    <svg width={220} height={70} viewBox="0 0 220 70"><path d="M10 35 q25 -40 50 0 t50 0 t50 0 t50 0" stroke={INK} strokeWidth={8} fill="none" /></svg>
                    <div>يقدر ياكله 😋</div>
                  </div>
                  <div style={{ textAlign: "center", background: "#FFF6C8", border: `6px solid ${INK}`, borderRadius: 30, padding: "16px 26px" }}>
                    <svg width={220} height={70} viewBox="0 0 220 70"><path d="M10 35 h200" stroke={INK} strokeWidth={10} /></svg>
                    <div>ما يقدر! 🚫</div>
                  </div>
                </div>
              )}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 9 Fahim draws the ruler — hero pose */}
      <Shot from={s9} to={s10}>
        {(f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 10 } });
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1.5 - k * 0.15} f={f} rot={-3}>
                  <Page tint="#F6F4EA" />
                  <StickHero x={540} y={GROUND} variant="fahim" expr="happy" talk={tH(f)} armR={[160, 175]} armL={[-40, -10]} />
                  <Ruler x={540 + 0.0} y={GROUND - 470 - 185 - k * 40} s={0.6 * k} r={-80} />
                  {[0, 1, 2, 3].map((i) => <Doodle key={i} kind="star" x={420 + i * 80} y={GROUND - 760 - Math.sin(l / 5 + i) * 30} s={0.35} o={k} />)}
                </Cam>
                <RadialLines f={f} o={0.2} />
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 10 the plan: lure + straight lines close the box */}
      <Shot from={s10} to={s11}>
        {(f, l) => {
          const dur = s11 - s10;
          const side = (i: number) => ease(l, 20 + i * (dur - 40) / 4, 20 + (i + 1) * (dur - 40) / 4);
          const box = { x0: 340, x1: 740, y0: GROUND - 420, y1: GROUND };
          const zA = l / 6;
          const zx = 540 + Math.cos(zA) * 330;
          const zy = GROUND + 250 + Math.sin(zA) * 30;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1250} z={0.95} f={f} shake={3}>
                  <Page tint="#F6F4EA" />
                  <Shikhbout x={540 + Math.sin(l / 8) * 60} y={GROUND - 220} s={0.75} f={f} mood="angry" look={Math.cos(zA) > 0 ? 1 : -1} />
                  <g stroke={INK} strokeWidth={16} strokeLinecap="round">
                    <line x1={box.x0} y1={box.y0} x2={box.x0 + (box.x1 - box.x0) * side(0)} y2={box.y0} />
                    <line x1={box.x1} y1={box.y0} x2={box.x1} y2={box.y0 + (box.y1 - box.y0) * side(1)} />
                    <line x1={box.x1} y1={box.y1} x2={box.x1 - (box.x1 - box.x0) * side(2)} y2={box.y1} />
                    <line x1={box.x0} y1={box.y1} x2={box.x0} y2={box.y1 - (box.y1 - box.y0) * side(3)} />
                  </g>
                  <StickHero x={zx} y={zy} s={0.7} variant="zeko" expr="laugh" flip={Math.sin(zA) > 0} {...(() => { const r = runPose(f * 0.8, 1); return { legL: r.legL, legR: r.legR, armL: r.armL, armR: r.armR, lean: r.lean }; })()} />
                  <StickHero x={180} y={GROUND + 260} s={0.75} variant="nouri" expr="happy" glow={1} talk={tN(f)} armR={[100, 110]} />
                  <StickHero x={900} y={GROUND + 260} s={0.75} variant="fahim" flip expr="happy" armR={[100 + Math.sin(f / 3) * 20, 120]} />
                </Cam>
              </Svg>
              <Caption text={l < dur * 0.5 ? "يمين! ➡️" : "الحين! 🔒"} top={240} k={1} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 11 trapped! */}
      <Shot from={s11} to={s12}>
        {(f, l) => {
          const sneeze = l > 60 && l < 90;
          return (
            <Svg>
              <Cam fx={540} fy={1270} z={1.55} f={f} shake={l % 20 < 4 ? 10 : 0}>
                <Page tint="#F6F4EA" />
                <rect x={340} y={GROUND - 420} width={400} height={420} fill="none" stroke={INK} strokeWidth={16} />
                {l % 20 < 4 && [0, 1, 2].map((i) => <Doodle key={i} kind="star" x={340 + i * 200} y={GROUND - 430} s={0.3} />)}
                <Shikhbout x={540 + Math.sin(l / 3) * 70} y={GROUND - 230 - Math.abs(Math.sin(l / 5)) * 60} s={0.6} f={f} mood={sneeze ? "sneeze" : "silly"} look={Math.sin(l / 7)} />
                {sneeze && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${540 + (i - 2) * 30} ${GROUND - 200} q${(i - 2) * 30} -40 ${(i - 2) * 60} -${80 + i * 10}`} stroke={INK} strokeWidth={6} fill="none" opacity={1 - (l - 60) / 30} />)}
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 12 high five → giant pencil draws someone new */}
      <Shot from={s12} to={endFrom}>
        {(f, l) => {
          const five = f >= hi5 && f < pencilIn;
          const draw = ease(f, pencilIn, pencilIn + 100);
          const fadeOut = ease(f, tbc, tbc + 20);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1.15} f={f} shake={Math.abs(f - hi5) < 6 ? 10 : 0}>
                  <Page tint="#F6F4EA" />
                  <StickHero x={300} y={GROUND} variant="nouri" expr={draw > 0 ? "shock" : "laugh"} glow={1} armR={five ? [140, 160] : draw > 0 ? [112, 150] : [25, 10]} />
                  <StickHero x={540} y={GROUND} variant="zeko" expr={draw > 0 ? "shock" : "laugh"} talk={tZ(f)} armL={five ? [-150, -170] : [-25, -10]} armR={five ? [150, 170] : [25, 10]} />
                  <StickHero x={780} y={GROUND} variant="fahim" flip expr={draw > 0 ? "shock" : "laugh"} armR={five ? [140, 160] : draw > 0 ? [112, 150] : [25, 10]} />
                  {five && Math.abs(f - hi5) < 14 && <Doodle kind="star" x={540} y={GROUND - 720} s={1.4 * (1 - Math.abs(f - hi5) / 14)} />}
                  {draw > 0 && (
                    <g>
                      <path d="M540 380 m-70 0 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0 M540 450 v230 M540 520 l-110 70 M540 520 l110 70 M540 680 l-80 160 M540 680 l80 160" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray="2200" strokeDashoffset={2200 * (1 - draw)} />
                      <Pencil x={540 + Math.sin(draw * 30) * 120} y={380 + draw * 460} s={0.55} r={20} />
                    </g>
                  )}
                </Cam>
              </Svg>
              {draw > 0.2 && <Caption text="…مين هذا؟!" top={200} k={ease(f, at("B12-Z") + 40, at("B12-Z") + 50)} />}
              <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
              {fadeOut > 0.5 && (
                <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
                  <div dir="rtl" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 130, color: "#fff", opacity: ease(f, tbc + 14, tbc + 26) }}>
                    يتبع…
                  </div>
                </AbsoluteFill>
              )}
            </AbsoluteFill>
          );
        }}
      </Shot>
      <Shot from={endFrom} to={total}>
        {(_f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
          return (
            <AbsoluteFill>
              <AbsoluteFill style={{ background: "#FBFAF3", backgroundImage: "repeating-linear-gradient(#FBFAF3 0 70px, #C9DAEA 70px 74px)" }} />
              <Svg>
                <StickHero x={300} y={1560} s={0.9} variant="nouri" expr="laugh" glow={1} armR={[120, 160]} />
                <StickHero x={540} y={1560} s={0.9} variant="zeko" expr="laugh" armL={[-120, -160]} armR={[120, 160]} />
                <StickHero x={780} y={1560} s={0.9} variant="fahim" flip expr="laugh" armR={[120, 160]} />
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 130, color: INK }}>أبطال الدفتر ✏️</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 40px", borderRadius: 40, background: "#FFD23F", color: INK, fontWeight: 800, fontSize: 56, border: `6px solid ${INK}` }}>التعاون يغلب أي شخبطة 🤝</div>
                <div style={{ marginTop: 30, fontWeight: 800, fontSize: 52, color: "#555" }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="whoosh" at={0} />
      <Sfx name="crash" at={8} />
      <Sfx name="growl" at={10} />
      <Sfx name="run" at={s2} />
      <Sfx name="growl" at={at("B02-S") - 4} />
      <Sfx name="whoosh" at={s3 + 6} />
      <Sfx name="gasp" at={s3 + 2} />
      <Sfx name="jump" at={s4 + 30} />
      <Sfx name="land" at={s5 - 14} />
      <Sfx name="pageflip" at={s5} />
      <Sfx name="slide" at={s5 + 8} />
      <Sfx name="chomp" at={s6 + 12} />
      <Sfx name="chomp" at={s6 + 34} />
      <Sfx name="chomp" at={s6 + 54} />
      <Sfx name="rumble" at={s7} />
      <Sfx name="ding" at={bulb} />
      <Sfx name="sparkle" at={s9 + 4} />
      <Sfx name="draw" at={s10 + 20} />
      <Sfx name="run" at={s10 + 10} />
      <Sfx name="lock" at={s11 - 10} />
      <Sfx name="boing" at={s11 + 20} />
      <Sfx name="sneeze" at={s11 + 60} />
      <Sfx name="clap" at={hi5} />
      <Sfx name="draw" at={pencilIn} />
      <Sfx name="sting" at={tbc} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/nb1/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/nb1/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};

