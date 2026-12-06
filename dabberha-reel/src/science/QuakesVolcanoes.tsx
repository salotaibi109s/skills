import { Audio } from "@remotion/media";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import React from "react";
import { AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/sci1-timeline.json";
import mouthData from "../data/sci1-mouth.json";
import scriptData from "../data/sci1-script.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { CharDefs } from "../joanna/chars";
import { Classroom } from "../joanna/Joanna";
import { FONT, musicLevel } from "../room404/kit";

const AMIRI = loadAmiri("normal", { weights: ["400", "700"], subsets: ["arabic"] }).fontFamily;
const T = data as TimelineData;
const { endOf, Sfx, Jo } = makeHome(T, mouthData as Record<string, number[]>, "sci1");
const SHOTS = (scriptData as { scenes: { id: string; shot: string }[] }).scenes;
const XF = 10; // crossfade frames
const INK = "#2B2140";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const k01 = (l: number, a: number, b: number) => interpolate(l, [a, b], [0, 1], clamp);
const smooth = (l: number, a: number, b: number) => {
  const t = k01(l, a, b);
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ building blocks */

/** Slow Ken Burns move: zoom from z0→z1 and drift (dx,dy) over the shot. */
const KB: React.FC<{ l: number; dur: number; z0?: number; z1?: number; dx?: number; dy?: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ l, dur, z0 = 1, z1 = 1.12, dx = 0, dy = 0, cx = 540, cy = 900, children }) => {
  const t = smooth(l, 0, dur);
  const z = z0 + (z1 - z0) * t;
  return <g transform={`translate(${cx + dx * t} ${cy + dy * t}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <CharDefs />
    {children}
  </svg>
);

const Label: React.FC<{ x: number; y: number; t: string; k?: number; c?: string; size?: number; bg?: string }> = ({ x, y, t, k = 1, c = INK, size = 52, bg = "#FFFFFF" }) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * Math.min(1, k)})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-t.length * size * 0.32 - 26} y={-size * 0.95} width={t.length * size * 0.64 + 52} height={size * 1.45} rx={size * 0.5} fill={bg} stroke={INK} strokeWidth={5} />
      <text x={0} y={size * 0.1} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size} fill={c}>
        {t}
      </text>
    </g>
  );

/** Top title pill for the shot. */
const Title: React.FC<{ t: string; l: number; color?: string }> = ({ t, l, color = "#E8417A" }) => {
  const k = spring({ frame: l - 4, fps: 30, config: { damping: 13 } });
  return (
    <div dir="rtl" style={{ position: "absolute", top: 150, left: 0, right: 0, textAlign: "center", transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.4) }}>
      <span style={{ display: "inline-block", padding: "12px 40px", borderRadius: 40, background: color, color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 60, boxShadow: "0 8px 0 rgba(0,0,0,0.18)" }}>{t}</span>
    </div>
  );
};

/** Definition card at the bottom (word + meaning). */
const DefCard: React.FC<{ word: string; def: string; l: number; at?: number; color?: string }> = ({ word, def, l, at = 10, color = "#2E7D7A" }) => {
  const k = spring({ frame: l - at, fps: 30, config: { damping: 14 } });
  return (
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 300, bottom: 250, padding: "22px 30px", borderRadius: 34, background: "rgba(255,255,255,0.96)", border: `6px solid ${color}`, fontFamily: FONT, transform: `translateY(${(1 - k) * 80}px)`, opacity: Math.min(1, k * 1.4), boxShadow: "0 14px 30px rgba(0,0,0,0.18)" }}>
      <div style={{ fontWeight: 800, fontSize: 62, color }}>{word}</div>
      <div style={{ fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.45 }}>{def}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ illustrations */

const Sky: React.FC<{ top?: string; bottom?: string }> = ({ top = "#8FD3FF", bottom = "#E9F7FF" }) => (
  <g>
    <defs>
      <linearGradient id="sciSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={top} />
        <stop offset="100%" stopColor={bottom} />
      </linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#sciSky)" />
  </g>
);

/** Earth cutaway: a globe with a quarter removed showing crust, mantle and core. */
const EarthCut: React.FC<{ x: number; y: number; r: number; show?: number; f: number; crustHi?: number; magma?: number }> = ({ x, y, r, show = 3, f, crustHi = 0, magma = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <radialGradient id="sciCore">
        <stop offset="0%" stopColor="#FFF3B0" />
        <stop offset="100%" stopColor="#FFB020" />
      </radialGradient>
      <radialGradient id="sciMantle">
        <stop offset="40%" stopColor="#FF7A2F" />
        <stop offset="100%" stopColor="#D9481C" />
      </radialGradient>
      <clipPath id="sciQuarter">
        <path d={`M0 0 L${r + 10} 0 A${r + 10} ${r + 10} 0 0 0 0 ${-r - 10} Z`} />
      </clipPath>
    </defs>
    {/* globe surface */}
    <circle r={r} fill="#3E8EDB" stroke={INK} strokeWidth={8} />
    <path d={`M${-r * 0.7} ${-r * 0.2} q${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q${r * 0.1} ${r * 0.3} ${-r * 0.2} ${r * 0.5} q${-r * 0.3} ${r * 0.1} ${-r * 0.4} ${-r * 0.4}Z`} fill="#6BC46D" stroke={INK} strokeWidth={5} />
    <path d={`M${-r * 0.3} ${r * 0.45} q${r * 0.4} ${-r * 0.15} ${r * 0.6} ${r * 0.1} q${-r * 0.1} ${r * 0.3} ${-r * 0.5} ${r * 0.2}Z`} fill="#6BC46D" stroke={INK} strokeWidth={5} />
    {/* cut quarter (top-right) */}
    <g clipPath="url(#sciQuarter)">
      <circle r={r} fill="#8B5A2B" />
      {show >= 2 && <circle r={r * 0.9} fill="url(#sciMantle)" />}
      {show >= 3 && <circle r={r * 0.45} fill="url(#sciCore)" />}
      {magma > 0 && [0, 1, 2, 3].map((i) => <circle key={i} cx={r * (0.55 + 0.08 * i) * Math.cos(-0.4 - i * 0.3)} cy={r * (0.55 + 0.08 * i) * Math.sin(-0.4 - i * 0.3)} r={10 + 4 * Math.sin(f / 6 + i)} fill="#FFE27A" opacity={magma} />)}
    </g>
    <path d={`M0 0 L${r} 0 M0 0 L0 ${-r}`} stroke={INK} strokeWidth={6} />
    {crustHi > 0 && <circle r={r - 6} fill="none" stroke="#FFE14D" strokeWidth={18} opacity={crustHi * (0.6 + 0.4 * Math.sin(f / 5))} />}
    <circle r={r} fill="none" stroke={INK} strokeWidth={8} />
  </g>
);

/** Ground cross-section with rock strata. */
const Strata: React.FC<{ y: number; h: number }> = ({ y, h }) => (
  <g>
    {["#C9A26B", "#B58A55", "#9E7444", "#8A6238", "#76512D"].map((c, i) => (
      <rect key={i} x={-300} y={y + (i * h) / 5} width={1680} height={h / 5 + 2} fill={c} />
    ))}
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={(i * 137) % 1080} cy={y + 30 + ((i * 89) % (h - 40))} r={5 + (i % 3) * 3} fill="#000" opacity={0.12} />
    ))}
  </g>
);

/** Two crustal plates as blocks; `push` 0..1 slides them together, `crack` shows broken edges. */
const Plates: React.FC<{ push: number; crack: number; f: number; slide?: number }> = ({ push, crack, f, slide = 0 }) => {
  const gap = 120 - push * 120;
  const shake = crack > 0.5 ? Math.sin(f * 2.3) * 6 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      <g transform={`translate(${-gap / 2 - slide * 30} ${slide * 10})`}>
        <path d="M-200 900 H520 L540 1500 H-200Z" fill="#B58A55" stroke={INK} strokeWidth={8} />
        <path d="M-200 900 H520" stroke="#6BC46D" strokeWidth={26} />
        {crack > 0 && <path d={`M520 900 l-40 ${110 * crack} l30 ${80 * crack} l-50 ${120 * crack}`} stroke={INK} strokeWidth={8} fill="none" />}
      </g>
      <g transform={`translate(${gap / 2 + slide * 30} ${-slide * 14})`}>
        <path d="M560 920 H1300 V1500 H540Z" fill="#9E7444" stroke={INK} strokeWidth={8} />
        <path d="M560 920 H1300" stroke="#6BC46D" strokeWidth={26} />
        {crack > 0 && <path d={`M560 920 l40 ${100 * crack} l-30 ${90 * crack} l60 ${110 * crack}`} stroke={INK} strokeWidth={8} fill="none" />}
      </g>
      {crack > 0.3 &&
        [0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={520 + Math.cos(i * 1.7) * 90 * crack} y={860 - Math.abs(Math.sin(i * 2.1)) * 160 * crack + crack * crack * 120} width={26} height={22} fill="#8A6238" stroke={INK} strokeWidth={3} transform={`rotate(${i * 40 * crack} ${530} ${860})`} />
        ))}
    </g>
  );
};

/** Thin stick bending then snapping (k 0..1, snaps at 0.7). */
const Stick: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  const bend = Math.min(k, 0.7) / 0.7;
  const snapped = k > 0.7;
  const a = snapped ? 22 + (k - 0.7) * 60 : bend * 18;
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`rotate(${-a})`}>
        <rect x={-260} y={-14} width={260} height={28} rx={12} fill="#B57E3A" stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`rotate(${a})`}>
        <rect x={0} y={-14} width={260} height={28} rx={12} fill="#B57E3A" stroke={INK} strokeWidth={5} />
      </g>
      {snapped && (
        <g>
          <path d="M-10 -30 l20 -40 M10 -30 l-30 -50 M0 30 l10 40" stroke="#FFB020" strokeWidth={8} strokeLinecap="round" />
          <text x={0} y={-90} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} fill="#E8414B">
            طَق!
          </text>
        </g>
      )}
    </g>
  );
};

const Waves: React.FC<{ x: number; y: number; f: number; n?: number; o?: number }> = ({ x, y, f, n = 4, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: n }).map((_, i) => {
      const r = ((f * 4 + i * 70) % (n * 70)) + 30;
      return <path key={i} d={`M${x - r} ${y} A${r} ${r * 0.5} 0 0 1 ${x + r} ${y}`} fill="none" stroke="#FFE14D" strokeWidth={10} opacity={1 - r / (n * 70 + 30)} />;
    })}
  </g>
);

const House: React.FC<{ x: number; y: number; s: number; tilt?: number; crack?: number; smoke?: number; f?: number }> = ({ x, y, s, tilt = 0, crack = 0, smoke = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-110} y={-200} width={220} height={200} fill="#F4E3C6" stroke={INK} strokeWidth={6} />
    <path d="M-130 -195 L0 -300 L130 -195Z" fill="#E8414B" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-30} y={-90} width={60} height={90} fill="#8B5A2B" stroke={INK} strokeWidth={5} />
    <rect x={-90} y={-160} width={50} height={46} fill="#9FD8F7" stroke={INK} strokeWidth={5} />
    <rect x={40} y={-160} width={50} height={46} fill="#9FD8F7" stroke={INK} strokeWidth={5} />
    {crack > 0 && <path d={`M-20 -200 l20 ${40 * crack} l-25 ${40 * crack} l30 ${50 * crack}`} stroke={INK} strokeWidth={6} fill="none" />}
    {smoke > 0 && [0, 1, 2].map((i) => <circle key={i} cx={60 + Math.sin(f / 9 + i) * 20} cy={-320 - ((f * 2 + i * 40) % 140)} r={30 + i * 8} fill="#7A7A80" opacity={smoke * 0.6} />)}
  </g>
);

/** Volcano cross-section like the textbook figure: strata, magma chamber, rising channel (k), cone, eruption. */
const VolcanoSection: React.FC<{ f: number; rise: number; cone?: number; erupt?: number; lavaLabel?: number; magmaLabel?: number }> = ({ f, rise, cone = 1, erupt = 0, lavaLabel = 0, magmaLabel = 0 }) => {
  const top = 1000;
  const bottom = 1700;
  const yTip = bottom - (bottom - top) * rise;
  return (
    <g>
      <Strata y={top} h={bottom - top + 300} />
      {/* magma chamber */}
      <ellipse cx={540} cy={bottom + 60} rx={300} ry={130} fill="#FF5A1F" stroke="#A8300E" strokeWidth={6} />
      <ellipse cx={540} cy={bottom + 60} rx={220} ry={80} fill="#FFB020" opacity={0.6 + 0.2 * Math.sin(f / 5)} />
      {/* rising channel with branches */}
      <path d={`M500 ${bottom} Q520 ${(bottom + yTip) / 2} 530 ${yTip} L550 ${yTip} Q560 ${(bottom + yTip) / 2} 580 ${bottom}Z`} fill="#FF5A1F" stroke="#A8300E" strokeWidth={4} />
      {rise > 0.3 &&
        [0, 1, 2, 3].map((i) => {
          const by = bottom - (bottom - top) * (0.2 + i * 0.18);
          if (by < yTip) return null;
          const dir = i % 2 ? 1 : -1;
          return <path key={i} d={`M540 ${by} q${dir * 60} -20 ${dir * 120} -60 q${dir * 20} -10 ${dir * 50} -30`} stroke="#FF5A1F" strokeWidth={12} fill="none" strokeLinecap="round" />;
        })}
      {/* cone */}
      {cone > 0 && (
        <g transform={`translate(540 ${top}) scale(${0.3 + 0.7 * cone})`}>
          <path d="M-360 0 L-60 -380 L60 -380 L360 0Z" fill="#6E5A4E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-300 + i * 70} ${-i * 80 - 10} L${300 - i * 70} ${-i * 80 - 10}`} stroke="#4E3F36" strokeWidth={6} />)}
          {rise >= 1 && <path d="M-40 -380 L-30 0 M40 -380 L30 0" stroke="#FF5A1F" strokeWidth={30} />}
        </g>
      )}
      {erupt > 0 && (
        <g>
          {Array.from({ length: 16 }).map((_, i) => {
            const t = ((f * 2 + i * 9) % 60) / 60;
            const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.15 + (i % 5) * 0.1);
            return <circle key={i} cx={540 + Math.cos(a) * 420 * t} cy={top - 380 * cone + Math.sin(a) * 600 * t + 500 * t * t} r={16 - t * 8} fill={i % 3 ? "#FF7A2F" : "#FFE14D"} opacity={erupt * (1 - t)} />;
          })}
          <circle cx={540} cy={top - 560} r={140 + Math.sin(f / 8) * 10} fill="#5A5560" opacity={0.5 * erupt} />
          <circle cx={460} cy={top - 680} r={110} fill="#6E6872" opacity={0.45 * erupt} />
          <circle cx={630} cy={top - 720} r={120} fill="#7A7480" opacity={0.4 * erupt} />
        </g>
      )}
      {magmaLabel > 0 && <Label x={540} y={bottom + 70} t="الصهارة" k={magmaLabel} c="#A8300E" />}
      {lavaLabel > 0 && <Label x={820} y={top - 300} t="اللابة" k={lavaLabel} c="#E8414B" />}
    </g>
  );
};

/** Simplified Saudi Arabia outline (lon, lat) for the volcano-fields map. */
const KSA: [number, number][] = [
  [36.5, 29.4], [37.9, 30.6], [37.0, 31.5], [39.2, 32.2], [42.0, 31.1], [44.7, 29.2], [46.5, 29.1], [47.7, 28.5], [48.5, 27.6], [49.6, 26.9], [50.2, 26.2], [50.8, 24.8], [51.6, 24.2], [52.5, 22.9], [55.6, 22.0], [55.0, 20.0], [52.0, 19.0], [49.0, 18.6], [47.0, 17.0], [46.0, 17.3], [44.0, 17.4], [43.2, 16.7], [42.8, 16.4], [41.8, 17.9], [40.6, 19.9], [39.1, 21.5], [38.6, 23.0], [37.6, 24.2], [36.6, 25.8], [35.2, 28.0], [34.6, 28.1], [34.9, 29.4],
];
const mapXY = (lon: number, lat: number): [number, number] => [80 + (lon - 34) * 42.5, 1500 - (lat - 16) * 52];

const SaudiMap: React.FC<{ f: number; pins: number }> = ({ f, pins }) => {
  const pts = KSA.map(([lo, la]) => mapXY(lo, la).join(",")).join(" ");
  const P: { lon: number; lat: number; t: string; dx: number }[] = [
    { lon: 39.9, lat: 23.6, t: "جبل مار · حرة رهط", dx: 230 },
    { lon: 37.7, lat: 25.3, t: "حرة الشاقة", dx: 170 },
    { lon: 39.9, lat: 25.8, t: "جبل القدر", dx: 210 },
  ];
  return (
    <g>
      <polygon points={pts} fill="#F2D49B" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <text x={mapXY(45, 23)[0]} y={mapXY(45, 23)[1]} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={54} fill="#7A5A2E" opacity={0.7}>
        المملكة العربية السعودية
      </text>
      {P.map((p, i) => {
        const k = k01(pins, i * 0.33, i * 0.33 + 0.25);
        if (k <= 0) return null;
        const [x, y] = mapXY(p.lon, p.lat);
        return (
          <g key={i}>
            <g transform={`translate(${x} ${y - (1 - k) * 80})`}>
              <path d="M0 0 L-26 -50 A30 30 0 1 1 26 -50Z" fill="#E8414B" stroke={INK} strokeWidth={5} />
              <circle cy={-64} r={12} fill="#fff" />
            </g>
            <Label x={x + p.dx - 100} y={y - 120 - i * 10} t={p.t} k={k} size={38} />
          </g>
        );
      })}
      <circle cx={mapXY(39.9, 23.6)[0]} cy={mapXY(39.9, 23.6)[1]} r={40 + 10 * Math.sin(f / 6)} fill="none" stroke="#E8414B" strokeWidth={4} opacity={pins > 0 ? 0.4 : 0} />
    </g>
  );
};

/* ------------------------------------------------------------------ vocabulary icons */

const VocabIcon: React.FC<{ kind: string; f: number; l: number }> = ({ kind, f, l }) => {
  if (kind === "quake")
    return (
      <g>
        <Plates push={1} crack={k01(l, 10, 40)} f={f} />
      </g>
    );
  if (kind === "magma")
    return (
      <g>
        <Strata y={700} h={900} />
        <ellipse cx={540} cy={1150} rx={360} ry={200} fill="#FF5A1F" stroke="#A8300E" strokeWidth={8} />
        {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={360 + i * 50} cy={1150 + Math.sin(f / 5 + i) * 50} r={18 + (i % 3) * 6} fill="#FFE27A" opacity={0.8} />)}
      </g>
    );
  if (kind === "volcano") return <VolcanoSection f={f} rise={1} erupt={0.8} />;
  if (kind === "weather") {
    const k = smooth(l, 10, 60);
    return (
      <g>
        <rect x={-300} y={1300} width={1680} height={700} fill="#E2C48E" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <polygon key={i} points="0,-120 110,-60 90,60 -20,110 -110,40 -90,-80" fill="#9E8B76" stroke={INK} strokeWidth={6} transform={`translate(${540 + Math.cos(i) * 220 * k} ${1100 + Math.sin(i * 1.7) * 140 * k + 120 * k}) scale(${1 - 0.6 * k}) rotate(${i * 50 * k})`} />
        ))}
        <path d="M300 760 q40 -30 80 0 M700 720 q40 -30 80 0" stroke="#5AB8FF" strokeWidth={8} fill="none" />
      </g>
    );
  }
  if (kind === "erosion") {
    return (
      <g>
        <rect x={-300} y={1000} width={1680} height={900} fill="#C9A26B" />
        <path d={`M-300 1250 Q540 ${1200 + Math.sin(f / 8) * 20} 1380 1300 L1380 1450 Q540 1400 -300 1420Z`} fill="#5AB8FF" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 9 }).map((_, i) => <ellipse key={i} cx={((f * 6 + i * 140) % 1500) - 200} cy={1330 + (i % 3) * 25} rx={22} ry={16} fill="#8A6238" stroke={INK} strokeWidth={3} />)}
        <path d="M150 900 h600 l-60 -40 m60 40 l-60 40" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      </g>
    );
  }
  // deposition: dunes
  const k = smooth(l, 5, 70);
  return (
    <g>
      <rect x={-300} y={1250} width={1680} height={800} fill="#F2D49B" />
      <path d={`M-300 1250 Q200 ${1250 - 260 * k} 600 1250 Q900 ${1250 - 180 * k} 1380 1250Z`} fill="#E8B86A" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={((i * 97 + f * 4) % 1200) - 60} cy={1000 + (i % 4) * 40 + Math.sin(f / 7 + i) * 10} r={7} fill="#C9A26B" />)}
      <path d="M120 1260 q60 -20 120 0 M700 1270 q60 -20 120 0" stroke="#C48A4C" strokeWidth={6} fill="none" />
    </g>
  );
};

/* ------------------------------------------------------------------ shots */

type ShotProps = { f: number; l: number; dur: number };

const shotRender: Record<string, (p: ShotProps) => React.ReactNode> = {
  intro: ({ f, l, dur }) => (
    <Svg>
      <KB l={l} dur={dur} z0={0.94} z1={1.02} cy={960}>
        <Classroom f={f} board="الزلازل والبراكين" />
        <Jo f={f} x={540} y={1760} s={0.95} expr="happy" look={[0, 0.2]} armR={{ a: 150 + Math.sin(l / 4) * 12, b: 170 }} />
      </KB>
    </Svg>
  ),
  crust: ({ f, l, dur }) => (
    <Svg>
      <Sky top="#1E2A55" bottom="#3B4F8F" />
      {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 211) % 1080} cy={(i * 137) % 1920} r={2 + (i % 3)} fill="#fff" opacity={0.6} />)}
      <KB l={l} dur={dur} z0={0.9} z1={1.15} cy={900}>
        <EarthCut x={540} y={900} r={380} show={3} f={f} crustHi={k01(l, 20, 40)} />
        {/* plate lines on the globe */}
        <g opacity={k01(l, dur * 0.45, dur * 0.6)} stroke="#FFE14D" strokeWidth={8} fill="none" strokeDasharray="20 14">
          <path d="M210 820 q140 80 250 20 q100 -50 140 120" />
          <path d="M260 1080 q180 -60 300 40" />
          <path d="M380 560 q20 140 -60 250" />
        </g>
        <Label x={540} y={1400} t="القشرة" k={k01(l, 20, 34)} c="#8B5A2B" />
        <Label x={540} y={1520} t="صفائح صخرية ضخمة" k={k01(l, dur * 0.5, dur * 0.6)} size={44} />
      </KB>
    </Svg>
  ),
  slide: ({ f, l, dur }) => (
    <Svg>
      <Sky />
      <KB l={l} dur={dur} z0={1} z1={1.1} cy={1100}>
        <Plates push={0.5 + 0.2 * Math.sin(l / 30)} crack={0} f={f} slide={smooth(l, dur * 0.4, dur)} />
        <g stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" opacity={k01(l, 10, 24)}>
          <path d={`M160 780 h${180 + Math.sin(l / 8) * 20} m-40 -30 l40 30 l-40 30`} />
          <path d={`M920 780 h${-180 - Math.sin(l / 8) * 20} m40 -30 l-40 30 l40 30`} />
        </g>
        <Label x={540} y={650} t="تتحرك… وينزلق بعضها فوق بعض" k={k01(l, dur * 0.35, dur * 0.45)} size={44} />
      </KB>
    </Svg>
  ),
  press: ({ f, l, dur }) => {
    const push = smooth(l, 0, dur * 0.4);
    const stickK = k01(l, dur * 0.45, dur * 0.85);
    return (
      <Svg>
        <Sky />
        <KB l={l} dur={dur} z0={1} z1={1.15} cy={1000}>
          <Plates push={push} crack={k01(l, dur * 0.35, dur * 0.5)} f={f} />
          <g opacity={k01(l, dur * 0.42, dur * 0.5)}>
            <rect x={140} y={300} width={800} height={340} rx={40} fill="#fff" stroke={INK} strokeWidth={6} />
            <Stick x={540} y={480} k={stickK} />
          </g>
        </KB>
      </Svg>
    );
  },
  cracks: ({ f, l, dur }) => {
    const k = smooth(l, 0, dur * 0.7);
    return (
      <Svg>
        <Sky />
        <KB l={l} dur={dur} z0={1} z1={1.12} cy={1100}>
          <Strata y={1000} h={1000} />
          <rect x={-300} y={980} width={1680} height={40} fill="#6BC46D" />
          <path d={`M540 1000 l-60 ${200 * k} l80 ${150 * k} l-70 ${220 * k} M540 1000 l90 ${160 * k} l-40 ${180 * k}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
          <Waves x={540} y={1000} f={f} o={k01(l, dur * 0.3, dur * 0.4)} />
          <Label x={540} y={760} t="تشققات ← زلزال" k={k01(l, dur * 0.5, dur * 0.6)} c="#E8414B" />
        </KB>
      </Svg>
    );
  },
  quake: ({ f, l, dur }) => {
    const shake = Math.sin(f * 2.4) * 10 * k01(l, dur * 0.4, dur * 0.5);
    return (
      <AbsoluteFill>
        <Svg>
          <Sky />
          <KB l={l} dur={dur} z0={1.05} z1={1.15} cy={1050}>
            <g transform={`translate(${shake} 0)`}>
              <rect x={-300} y={1150} width={1680} height={900} fill="#C9A26B" />
              <rect x={-300} y={1130} width={1680} height={40} fill="#6BC46D" />
              <House x={300} y={1150} s={0.9} />
              <House x={780} y={1150} s={1.1} />
              {[180, 900].map((x) => (
                <g key={x}>
                  <rect x={x - 12} y={1000} width={24} height={150} fill="#8B5A2B" />
                  <circle cx={x} cy={980} r={70} fill="#4CAF50" stroke={INK} strokeWidth={5} />
                </g>
              ))}
            </g>
            <Waves x={540} y={1700} f={f} n={5} o={k01(l, dur * 0.4, dur * 0.5)} />
          </KB>
        </Svg>
        <DefCard word="الزلزال" def="حركة فجائية لصخور القشرة الأرضية." l={l} />
      </AbsoluteFill>
    );
  },
  strength: ({ f, l, dur }) => {
    const strong = k01(l, dur * 0.35, dur * 0.45);
    return (
      <AbsoluteFill>
        <Svg>
          <rect width={1080} height={1920} fill="#E9F7FF" />
          {/* top: weak */}
          <rect x={40} y={260} width={1000} height={620} rx={40} fill="#fff" stroke={INK} strokeWidth={6} />
          <rect x={440} y={520} width={200} height={240} rx={20} fill="#BFE6FF" stroke={INK} strokeWidth={6} />
          <path d={`M450 ${600 + Math.sin(f / 3) * 4} q45 ${-10} 90 0 q45 10 90 0`} stroke="#3E8EDB" strokeWidth={6} fill="none" />
          <text x={540} y={420} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill="#2E7D7A">
            ضعيف: لا نشعر به
          </text>
          {/* bottom: strong */}
          <g opacity={strong}>
            <rect x={40} y={940} width={1000} height={760} rx={40} fill="#FFF1EC" stroke={INK} strokeWidth={6} />
            <text x={540} y={1060} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} fill="#E8414B">
              قوي: تشققات وانهيار
            </text>
            <rect x={80} y={1440} width={920} height={90} fill="#555" />
            <path d="M80 1485 h920" stroke="#fff" strokeWidth={8} strokeDasharray="40 30" />
            <path d={`M420 1440 l30 ${50 * strong} l-20 ${40 * strong}`} stroke="#111" strokeWidth={10} fill="none" />
            <House x={260} y={1440} s={0.8} tilt={-14 * strong} crack={strong} smoke={strong} f={f} />
            <g transform={`translate(760 1440) rotate(${10 * strong} -120 0)`}>
              <rect x={-200} y={-170} width={400} height={30} fill="#9AA6B2" stroke={INK} strokeWidth={5} />
              <rect x={-160} y={-140} width={30} height={140} fill="#9AA6B2" stroke={INK} strokeWidth={5} />
              <rect x={130} y={-140} width={30} height={140} fill="#9AA6B2" stroke={INK} strokeWidth={5} />
            </g>
          </g>
        </Svg>
      </AbsoluteFill>
    );
  },
  quran: ({ l }) => {
    const k = spring({ frame: l - 6, fps: 30, config: { damping: 16 } });
    return (
      <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 45%, #FFF8E6 0%, #E9DBB8 100%)" }}>
        <div dir="rtl" style={{ position: "absolute", left: 70, right: 70, top: 520, padding: "60px 40px", borderRadius: 40, border: "10px double #2E7D5B", background: "#FFFCF2", textAlign: "center", transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.3), boxShadow: "0 20px 50px rgba(0,0,0,0.15)" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#2E7D5B", marginBottom: 20 }}>قال الله تعالى:</div>
          <div style={{ fontFamily: AMIRI, fontWeight: 700, fontSize: 74, lineHeight: 1.9, color: "#1E4D3A" }}>
            ﴿إِذَا زُلْزِلَتِ الْأَرْضُ زِلْزَالَهَا ۝١ وَأَخْرَجَتِ الْأَرْضُ أَثْقَالَهَا ۝٢﴾
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "#7A6A4A", marginTop: 16 }}>سورة الزلزلة</div>
        </div>
      </AbsoluteFill>
    );
  },
  layers: ({ f, l, dur }) => {
    const n = l < dur * 0.35 ? 1 : l < dur * 0.6 ? 2 : 3;
    return (
      <Svg>
        <Sky top="#1E2A55" bottom="#3B4F8F" />
        <KB l={l} dur={dur} z0={1} z1={1.25} cx={620} cy={820}>
          <EarthCut x={540} y={950} r={420} show={3} f={f} />
          <Label x={300} y={480} t="القشرة" k={k01(l, dur * 0.15, dur * 0.25)} c="#8B5A2B" />
          {n >= 2 && <Label x={820} y={600} t="الستار" k={k01(l, dur * 0.4, dur * 0.5)} c="#D9481C" />}
          {n >= 3 && <Label x={780} y={860} t="اللب" k={k01(l, dur * 0.65, dur * 0.75)} c="#B07A00" />}
          <path d="M380 520 L560 620" stroke="#fff" strokeWidth={5} opacity={k01(l, dur * 0.15, dur * 0.25)} />
        </KB>
      </Svg>
    );
  },
  magma: ({ f, l, dur }) => (
    <AbsoluteFill>
      <Svg>
        <rect width={1080} height={1920} fill="#2A1410" />
        <KB l={l} dur={dur} z0={1.1} z1={1.3} cx={700} cy={700}>
          <EarthCut x={540} y={950} r={420} show={3} f={f} magma={k01(l, 10, 30)} />
        </KB>
      </Svg>
      <DefCard word="الصهارة" def="صخر مصهور تتكون منه أجزاء من الستار والقشرة." l={l} color="#D9481C" />
    </AbsoluteFill>
  ),
  rise: ({ f, l, dur }) => (
    <Svg>
      <Sky top="#FFC48C" bottom="#FFE9CF" />
      <KB l={l} dur={dur} z0={1.15} z1={1} cy={1300}>
        <VolcanoSection f={f} rise={smooth(l, 10, dur * 0.75)} cone={smooth(l, dur * 0.7, dur * 0.85)} magmaLabel={k01(l, 10, 24)} />
        <Label x={540} y={430} t="فتحة ← البركان" k={k01(l, dur * 0.8, dur * 0.9)} c="#E8414B" />
      </KB>
    </Svg>
  ),
  volcano: ({ f, l, dur }) => (
    <AbsoluteFill>
      <Svg>
        <Sky top="#FFB27A" bottom="#FFE3C6" />
        <KB l={l} dur={dur} z0={1} z1={1.15} cy={900}>
          <VolcanoSection f={f} rise={1} erupt={k01(l, dur * 0.45, dur * 0.55)} lavaLabel={k01(l, dur * 0.6, dur * 0.7)} />
        </KB>
      </Svg>
      <DefCard word="البركان" def="فتحة في القشرة الأرضية تندفع منها الصهارة." l={l} color="#E8414B" />
    </AbsoluteFill>
  ),
  ash: ({ f, l, dur }) => (
    <Svg>
      <Sky top="#7A6E78" bottom="#C9B8B0" />
      <KB l={l} dur={dur} z0={1.2} z1={1.35} cy={700}>
        <VolcanoSection f={f} rise={1} erupt={1} />
        <Label x={250} y={600} t="صخور" k={k01(l, dur * 0.25, dur * 0.35)} size={46} />
        <Label x={540} y={500} t="غازات" k={k01(l, dur * 0.45, dur * 0.55)} size={46} />
        <Label x={830} y={600} t="رماد" k={k01(l, dur * 0.65, dur * 0.75)} size={46} />
      </KB>
    </Svg>
  ),
  slow: ({ f, l, dur }) => {
    const g = smooth(l, 10, dur * 0.9);
    return (
      <Svg>
        <Sky />
        <KB l={l} dur={dur} z0={1} z1={1.1} cy={1100}>
          <rect x={-300} y={1300} width={1680} height={700} fill="#C9A26B" />
          {Array.from({ length: 5 }).map((_, i) => {
            const k = k01(g, i * 0.2, i * 0.2 + 0.2);
            const w = 520 - i * 80;
            const h = 70;
            return k > 0 ? <path key={i} d={`M${540 - w} ${1300 - i * h} L${540 - w + 60} ${1300 - (i + 1) * h * k} L${540 + w - 60} ${1300 - (i + 1) * h * k} L${540 + w} ${1300 - i * h}Z`} fill={i === Math.floor(g * 5) ? "#FF7A2F" : ["#6E5A4E", "#7C675A", "#6A5548", "#806B5E", "#73604F"][i]} stroke={INK} strokeWidth={6} /> : null;
          })}
          <path d={`M540 ${1300 - g * 350} q-60 ${120} -160 ${200 * g}`} stroke="#FF7A2F" strokeWidth={26} fill="none" strokeLinecap="round" />
          <Label x={540} y={700} t="يكبر شيئاً فشيئاً" k={k01(l, dur * 0.5, dur * 0.6)} />
        </KB>
      </Svg>
    );
  },
  blast: ({ f, l, dur }) => {
    const b = k01(l, dur * 0.25, dur * 0.45);
    const shake = b > 0 && b < 1 ? Math.sin(f * 3) * 14 : 0;
    return (
      <AbsoluteFill>
        <Svg>
          <Sky top="#5A3A3A" bottom="#C9867A" />
          <KB l={l} dur={dur} z0={1.05} z1={1.2} cy={900}>
            <g transform={`translate(${shake} 0)`}>
              <rect x={-300} y={1300} width={1680} height={700} fill="#8A6238" />
              <path d="M60 1300 L380 940 L700 940 L1020 1300Z" fill="#6E5A4E" stroke={INK} strokeWidth={8} />
              {b < 0.3 && <path d="M380 940 L540 760 L700 940Z" fill="#6E5A4E" stroke={INK} strokeWidth={8} />}
              {b > 0 &&
                Array.from({ length: 10 }).map((_, i) => {
                  const a = -Math.PI / 2 + (i - 4.5) * 0.25;
                  const d = b * (300 + (i % 3) * 140);
                  return <polygon key={i} points="0,-40 40,-10 30,40 -30,30 -40,-20" fill="#6E5A4E" stroke={INK} strokeWidth={5} transform={`translate(${540 + Math.cos(a) * d} ${860 + Math.sin(a) * d + d * d * 0.0015}) rotate(${i * 50 * b})`} />;
                })}
              {b > 0 && <circle cx={540} cy={820} r={260 * b} fill="#FFB020" opacity={0.6 * (1 - b)} />}
              {b > 0 && <circle cx={540} cy={700 - 200 * b} r={200 + 100 * b} fill="#4A4550" opacity={0.55} />}
            </g>
          </KB>
        </Svg>
        {b > 0 && b < 0.2 && <AbsoluteFill style={{ background: "#FFF3C4", opacity: 0.7 * (1 - b * 5) }} />}
      </AbsoluteFill>
    );
  },
  damage: ({ f, l, dur }) => (
    <Svg>
      <Sky top="#8A7B7B" bottom="#D9C8C0" />
      <KB l={l} dur={dur} z0={1} z1={1.12} dx={-40} cy={1100}>
        <rect x={-300} y={1300} width={1680} height={700} fill="#8A6238" />
        <path d="M-300 1300 Q200 1240 600 1320 Q900 1380 1380 1300 L1380 1360 Q900 1440 600 1380 Q200 1300 -300 1360Z" fill="#FF7A2F" stroke="#A8300E" strokeWidth={5} />
        <House x={260} y={1300} s={1} tilt={-10} crack={1} smoke={1} f={f} />
        <House x={720} y={1300} s={1.1} tilt={8} crack={1} smoke={1} f={f} />
        {[960, 100].map((x) => (
          <g key={x}>
            <rect x={x - 10} y={1160} width={20} height={140} fill="#4E3424" />
            <path d={`M${x} 1160 l-40 -60 M${x} 1180 l40 -50`} stroke="#4E3424" strokeWidth={10} />
          </g>
        ))}
        {[0, 1, 2].map((i) => <path key={i} d="M0 0 q20 -20 40 0 q20 -20 40 0" stroke={INK} strokeWidth={6} fill="none" transform={`translate(${300 + i * 200 + l * 4} ${500 - i * 60 - l * 2})`} />)}
      </KB>
    </Svg>
  ),
  saudi: ({ f, l, dur }) => (
    <Svg>
      <Sky top="#BFE6FF" bottom="#E9F7FF" />
      <KB l={l} dur={dur} z0={1.0} z1={1.12} cx={480} cy={860}>
        <SaudiMap f={f} pins={k01(l, dur * 0.3, dur * 0.95)} />
        <Label x={540} y={1640} t="+٤٠٠ بركان غير نشط" k={k01(l, 10, 26)} c="#E8414B" />
      </KB>
    </Svg>
  ),
};

const VOCAB: Record<string, { w: string; d: string; icon: string; c: string; bg: [string, string] }> = {
  v1: { w: "الزلزال", d: "حركة مفاجئة للصخور المكونة للقشرة الأرضية.", icon: "quake", c: "#8B5A2B", bg: ["#BFE6FF", "#E9F7FF"] },
  v2: { w: "الصهارة", d: "صخور منصهرة يتكون منها أجزاء من الستار والقشرة الأرضية.", icon: "magma", c: "#D9481C", bg: ["#FFD2B0", "#FFF0E3"] },
  v3: { w: "البركان", d: "فتحة في القشرة الأرضية تندفع منها الصهارة.", icon: "volcano", c: "#E8414B", bg: ["#FFC48C", "#FFE9CF"] },
  v4: { w: "التجوية", d: "تفتت الصخور إلى أجزاء أصغر.", icon: "weather", c: "#7A5A2E", bg: ["#FFE7B0", "#FFF7E0"] },
  v5: { w: "التعرية", d: "نقل الفتات الصخري الناتج عن عملية التجوية.", icon: "erosion", c: "#2E7D7A", bg: ["#BFEBDF", "#EAF8F4"] },
  v6: { w: "الترسيب", d: "عملية تجمع الفتات الصخري في أماكن مختلفة.", icon: "deposit", c: "#B07A00", bg: ["#FFE3A0", "#FFF6DD"] },
};

const TITLES: Record<string, [string, string]> = {
  crust: ["حركة القشرة الأرضية", "#8B5A2B"],
  slide: ["الصفائح تتحرك", "#8B5A2B"],
  press: ["تتكسر أطراف الصخور", "#8B5A2B"],
  cracks: ["كيف يحدث الزلزال؟", "#E8414B"],
  quake: ["ما الزلازل؟", "#E8414B"],
  strength: ["قوة الزلازل", "#E8414B"],
  layers: ["طبقات الأرض", "#3E5BA9"],
  magma: ["الصهارة", "#D9481C"],
  rise: ["كيف يتكون البركان؟", "#D9481C"],
  volcano: ["ما البراكين؟", "#E8414B"],
  ash: ["اللابة", "#E8414B"],
  slow: ["آثار البراكين", "#6E5A4E"],
  blast: ["آثار البراكين", "#6E5A4E"],
  damage: ["آثار البراكين", "#6E5A4E"],
  saudi: ["براكين السعودية 🇸🇦", "#2E7D5B"],
};

const Presenter: React.FC<{ f: number }> = ({ f }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <CharDefs />
    <ellipse cx={905} cy={1880} rx={200} ry={40} fill="#000" opacity={0.15} />
    <Jo f={f} x={905} y={1900} s={0.46} expr="happy" look={[-0.6, -0.2]} armL={{ target: [-260, -620 + Math.sin(f / 14) * 30] }} />
  </svg>
);

const Shot: React.FC<{ from: number; to: number; children: (f: number, l: number, dur: number) => React.ReactNode }> = ({ from, to, children }) => (
  <Sequence from={from} durationInFrames={Math.max(1, to - from)} layout="none">
    <ShotInner from={from} dur={to - from} render={children} />
  </Sequence>
);
const ShotInner: React.FC<{ from: number; dur: number; render: (f: number, l: number, dur: number) => React.ReactNode }> = ({ from, dur, render }) => {
  const l = useCurrentFrame();
  const o = interpolate(l, [0, XF], [0, 1], clamp);
  return <AbsoluteFill style={{ opacity: o }}>{render(from + l, l, dur)}</AbsoluteFill>;
};

export const QuakesVolcanoes: React.FC = () => {
  const total = T.durationInFrames;
  const starts = T.scenes.map((s) => s.from);
  return (
    <AbsoluteFill style={{ background: "#FFF4E0" }}>
      {T.scenes.map((sc, i) => {
        const shot = SHOTS[i].shot;
        const from = i === 0 ? 0 : starts[i] - XF;
        const to = i + 1 < starts.length ? starts[i + 1] : total;
        const dur = to - from;
        if (shot === "follow") return null;
        const isVocab = shot in VOCAB;
        const isEdge = shot === "intro" || shot === "bye" || shot === "quran";
        return (
          <Shot key={sc.id} from={from} to={to}>
            {(f, l) => (
              <AbsoluteFill>
                {isVocab ? (
                  <AbsoluteFill>
                    <Svg>
                      <Sky top={VOCAB[shot].bg[0]} bottom={VOCAB[shot].bg[1]} />
                      <KB l={l} dur={dur} z0={1.05} z1={1.18} cy={1100}>
                        <VocabIcon kind={VOCAB[shot].icon} f={f} l={l} />
                      </KB>
                    </Svg>
                    <DefCard word={VOCAB[shot].w} def={VOCAB[shot].d} l={l} at={4} color={VOCAB[shot].c} />
                    <Title t={`مفردات الدرس · ${"١٢٣٤٥٦"[Number(shot.slice(1)) - 1]}/٦`} l={l} color="#5A2BD6" />
                  </AbsoluteFill>
                ) : shot === "bye" ? (
                  <Svg>
                    <KB l={l} dur={dur} z0={1.02} z1={0.94} cy={960}>
                      <Classroom f={f} board="أحسنتم! 🌋" />
                      <Jo f={f} x={540} y={1760} s={0.95} expr="happy" look={[0, 0.2]} armR={{ a: 150 + Math.sin(l / 4) * 12, b: 170 }} armL={{ a: 150 - Math.sin(l / 4) * 12, b: 170 }} />
                    </KB>
                  </Svg>
                ) : (
                  shotRender[shot]({ f, l, dur })
                )}
                {TITLES[shot] && <Title t={TITLES[shot][0]} l={l} color={TITLES[shot][1]} />}
                {!isEdge && <Presenter f={f} />}
              </AbsoluteFill>
            )}
          </Shot>
        );
      })}
      {/* outro: logo + subscribe */}
      <Shot from={starts[starts.length - 1] - XF} to={total}>
        {(f, l) => {
          const k = spring({ frame: l - 4, fps: 30, config: { damping: 12 } });
          const btn = spring({ frame: l - 30, fps: 30, config: { damping: 10 } });
          const press = l > 60 && l < 70;
          return (
            <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 40%, #FFF3FA 0%, #F6D8EA 100%)" }}>
              <div style={{ position: "absolute", top: 260, left: 220, right: 220, borderRadius: 40, overflow: "hidden", border: "10px solid #fff", boxShadow: "0 24px 60px rgba(160,60,120,0.3)", transform: `scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -6}deg)`, opacity: Math.min(1, k * 1.3) }}>
                <Img src={staticFile("channel/logo.png")} style={{ width: "100%", display: "block", transform: `scale(${1 + 0.06 * smooth(l, 0, 200)})` }} />
              </div>
              {(() => {
                const yk = spring({ frame: l - 16, fps: 30, config: { damping: 11 } });
                return (
                  <div style={{ position: "absolute", top: 610, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.4 + 0.6 * yk})`, opacity: Math.min(1, yk * 1.4) }}>
                    <div dir="ltr" style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 40px", borderRadius: 30, background: "#fff", boxShadow: "0 12px 30px rgba(0,0,0,0.15)" }}>
                      <svg width={150} height={106} viewBox="0 0 150 106">
                        <rect x={0} y={0} width={150} height={106} rx={30} fill="#FF0000" />
                        <path d="M58 30 L104 53 L58 76Z" fill="#fff" />
                      </svg>
                      <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 70, color: "#212121" }}>يوتيوب</span>
                    </div>
                  </div>
                );
              })()}
              <div dir="rtl" style={{ position: "absolute", top: 800, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 60, color: "#3A2440", opacity: Math.min(1, k * 1.3) }}>
                تابعوني على قناة «ابنِ ذكاءك» 💡
              </div>
              <div dir="rtl" style={{ position: "absolute", top: 920, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24, transform: `scale(${(0.5 + 0.5 * btn) * (press ? 0.92 : 1)})`, opacity: Math.min(1, btn * 1.4) }}>
                <span style={{ padding: "18px 60px", borderRadius: 60, background: l > 66 ? "#9AA6B2" : "#E62117", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 62 }}>{l > 66 ? "تم الاشتراك ✓" : "اشترك"}</span>
                <span style={{ width: 110, height: 110, borderRadius: 55, background: "#fff", display: "grid", placeItems: "center", fontSize: 60, border: "5px solid #E62117", transform: `rotate(${l > 72 ? Math.sin(l / 2) * 15 * Math.max(0, 1 - (l - 72) / 30) : 0}deg)` }}>🔔</span>
              </div>
              <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <CharDefs />
                <Jo f={f} x={540} y={1880} s={0.62} expr="happy" look={[0, -0.3]} armR={{ a: 150 + Math.sin(l / 4) * 12, b: 170 }} />
              </svg>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="sparkle" at={6} />
      {T.scenes.map((sc, i) => {
        const shot = SHOTS[i].shot;
        const at = starts[i];
        const name = shot === "press" ? "shatter" : shot === "quake" || shot === "cracks" ? "rumble" : shot === "blast" ? "crash" : shot === "rise" || shot === "volcano" ? "rumble" : shot === "quran" ? "" : "whoosh";
        return name ? <Sfx key={sc.id} name={name} at={at + (shot === "press" ? Math.round((at - at) + 0.75 * ((starts[i + 1] ?? total) - at)) : shot === "blast" ? Math.round(0.3 * ((starts[i + 1] ?? total) - at)) : 0)} gain={name === "whoosh" ? 0.5 : 0.7} /> : null;
      })}
      <Sfx name="pop" at={starts[starts.length - 1] + 30} />
      <Sfx name="ding" at={starts[starts.length - 1] + 66} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/sci1/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/sci1/music/theme.mp3")} loop volume={(f) => musicLevel(T, f) * 0.8} />}
    </AbsoluteFill>
  );
};

export const sciEndOf = endOf;
