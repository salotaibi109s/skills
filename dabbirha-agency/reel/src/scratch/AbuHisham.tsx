import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import data from "../data/farm1-timeline.json";
import script from "../data/farm1-script.json";
import type { TimelineData } from "../lib/timing";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";
import { Calculator, Camel, CarKey, Chery, Cup, Curb, Dallah, F, Hose, House, LOOKS, Mountains, Pallet, Person, Pickup, Rug, SandPile, Sapling, Sheep, Sky } from "./FarmKit";

/** «مزرعة ابوهشام — المجلس الطارئ». Cartoon farm drawn from the owner's videos; one voice per character. */
export const farmTimeline = data as TimelineData;
const { Sfx, SceneVoice } = makeStory(farmTimeline, "audio/farm1");
const W = 2160;
type Line = { id: string; speaker: string; set: string };
const LINES: Line[] = (script as { scenes: Line[] }).scenes.map((s) => ({ id: s.id, speaker: s.speaker, set: s.set }));
const lineOf = (id: string) => LINES.find((x) => x.id === id)!;

const NAMES: Record<string, [string, string]> = {
  AH: ["أبو هشام", "#C8202E"],
  HI: ["هشام", "#2F6BFF"],
  AM: ["عبدالملك", "#E08A1E"],
  TK: ["تكبير", "#2E8B57"],
  MT: ["الجد مطيع", "#7A4E8C"],
  AHM: ["إحْمَيْد", "#0E8C8C"],
  SH: ["الغنم 🐑", "#6B6B6B"],
};

// ------------------------------------------------------------ helpers
export const talking = (f: number, sceneFrom: number, words: { start: number; end: number }[]) => words.some((w) => f >= sceneFrom + w.start - 1 && f <= sceneFrom + w.end + 1);

/** Camera: world point [x,y] at screen centre with zoom z. */
export const View: React.FC<{ x: number; y: number; z: number; children: React.ReactNode; f: number }> = ({ x, y, z, children, f }) => {
  const jx = Math.sin(f / 23) * 6;
  const jy = Math.cos(f / 29) * 5;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <svg width={W + 800} height={4600} viewBox={`-400 -1400 ${W + 800} 4600`} style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(540px, 960px) scale(${z}) translate(${-x - jx - 400}px, ${-y - jy - 1400}px)` }}>
        {children}
      </svg>
    </AbsoluteFill>
  );
};

// focus points per set and speaker: [x, y, zoom]
export type Focus = [number, number, number];
const FOCUS: Record<string, Record<string, Focus>> = {
  roof: { wide: [1080, 1250, 0.62], AH: [1080, 1300, 1.0], HI: [760, 1300, 1.05], AM: [1400, 1300, 1.05] },
  garden: { wide: [1080, 1150, 0.6], TK: [1120, 1300, 1.0], AH: [620, 760, 1.25], HI: [470, 760, 1.25] },
  gate: { wide: [1080, 1250, 0.58], AHM: [1800, 1300, 1.0], AH: [700, 1300, 1.0], MT: [1250, 1300, 1.0], HI: [430, 1300, 1.0] },
  dream: { wide: [1080, 1250, 0.7], HI: [900, 1250, 0.85], SH: [1080, 1250, 1.6] },
  chaos: { wide: [1080, 1200, 0.6], TK: [1100, 1300, 0.85], AH: [420, 1300, 1.0] },
  yard: { wide: [1080, 1250, 0.6], HI: [520, 1300, 1.0], MT: [900, 1300, 1.0], AM: [1600, 1300, 0.95] },
  mountain: { wide: [1080, 1000, 0.5], AH: [900, 1300, 0.9], AM: [1250, 1100, 0.6] },
  car: { wide: [1080, 1300, 0.7], SH: [1120, 1350, 1.5], AM: [700, 1300, 1.0], AHM: [1550, 1300, 1.0] },
  fix: { wide: [1080, 1250, 0.6], TK: [1080, 1300, 0.9], AH: [520, 1300, 1.0], AM: [760, 1300, 1.0], HI: [1640, 1300, 1.0], MT: [1880, 1300, 1.0] },
  sunset: { wide: [1080, 1250, 0.62], HI: [760, 1300, 1.05], AHM: [1500, 1300, 0.8] },
};

// ------------------------------------------------------------ sets
type SetProps = { f: number; id: string; speaker: string; talk: (who: string) => number; l: number };

export const RoofBase: React.FC<{ f: number; tiny?: boolean }> = ({ f }) => (
  <>
    <Sky w={W} h={1920} dusk f={f} />
    <circle cx={1500} cy={930} r={90} fill="#FFD98A" opacity={0.9} />
    <Mountains w={W} y={1010} dusk />
    <rect x={-400} y={1000} width={W + 800} height={90} fill={F.grass2} />
    {Array.from({ length: 14 }).map((_, i) => (
      <Sapling key={i} x={120 + i * 150} y={1060} s={0.35} f={f} />
    ))}
    <rect x={-400} y={1080} width={W + 800} height={90} fill={F.parapet} />
    <rect x={0} y={1080} width={W} height={10} fill="#D8CCB4" />
    <rect x={-400} y={1170} width={W + 800} height={2200} fill={F.marble} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={i * 200} y1={1170} x2={i * 260 - 300} y2={1920} stroke={F.marbleLine} strokeWidth={3} />
    ))}
    {[1300, 1500, 1720].map((y) => (
      <line key={y} x1={0} y1={y} x2={W} y2={y} stroke={F.marbleLine} strokeWidth={3} />
    ))}
    <Rug x={1080} y={1590} w={760} h={240} />
    <g transform="translate(1880 1640)">
      <path d="M-40 0 Q-40 -20 -10 -22 L30 -20 Q40 -10 30 0 Z" fill="#1E1E1E" />
      <path d="M20 14 Q20 -6 50 -8 L90 -6 Q100 4 90 14 Z" fill="#1E1E1E" />
    </g>
  </>
);

export const GardenBase: React.FC<{ f: number; eaten?: number }> = ({ f, eaten = 0 }) => (
  <>
    <Sky w={W} h={1920} dusk f={f} />
    <Mountains w={W} y={1000} dusk />
    <rect x={-400} y={1000} width={W + 800} height={2300} fill={F.grass} />
    <House x={560} y={1010} s={0.75} />
    <path d={`M0 1220 L${W} 1180 L${W} 1240 L0 1290 Z`} fill={F.path} />
    <path d="M1300 1240 L1500 1920 L1700 1920 L1420 1235 Z" fill={F.path} />
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 200 + i * 220;
      const gone = eaten > i / 9 && i !== 4;
      return <Sapling key={i} x={x} y={1700} s={1.1} f={f} gone={gone} label={i === 3 ? "ليمونة" : i === 5 ? "رمانة" : undefined} />;
    })}
    <path d={`M1180 1500 Q1300 1640 1600 1620 T2160 1700`} stroke="#2E8B57" strokeWidth={10} fill="none" />
  </>
);

export const YardBase: React.FC<{ f: number; dusk?: boolean; gate?: boolean }> = ({ f, dusk, gate = true }) => (
  <>
    <Sky w={W} h={1920} dusk={dusk} f={f} />
    <Mountains w={W} y={1010} dusk={dusk} />
    <rect x={-400} y={1000} width={W + 800} height={2300} fill={F.dirt} />
    {gate && (
      <>
        <rect x={0} y={900} width={260} height={200} fill={F.wall} />
        <rect x={260} y={860} width={420} height={240} fill={F.gate} />
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={i} x1={280 + i * 46} y1={870} x2={280 + i * 46} y2={1090} stroke="#4E3322" strokeWidth={6} />
        ))}
        <rect x={680} y={900} width={600} height={200} fill={F.wall} />
      </>
    )}
    <House x={1700} y={1100} s={0.8} />
    <Curb x1={0} x2={W} y={1150} />
    <Curb x1={0} x2={1300} y={1800} />
    {Array.from({ length: 30 }).map((_, i) => (
      <circle key={i} cx={(i * 197) % W} cy={1250 + ((i * 131) % 600)} r={6} fill={F.dirt2} />
    ))}
  </>
);

const SET: Record<string, React.FC<SetProps>> = {
  roof: ({ f, talk, id }) => {
    const pointing = id === "L11";
    return (
      <>
        <RoofBase f={f} />
        <Dallah x={1220} y={1600} s={1.1} />
        <Person x={760} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={-60} hand={<Calculator />} flip />
        <Person x={1080} y={1640} f={f} look={LOOKS.AH} talk={talk("AH")} r={-70} hand={<Cup />} eyes={id === "L08" ? "sad" : "normal"} />
        <Person x={1400} y={1640} f={f} look={LOOKS.AM} talk={talk("AM")} r={pointing ? -110 : -40} hand={pointing ? undefined : <CarKey />} />
      </>
    );
  },
  garden: ({ f, talk, id }) => (
    <>
      <GardenBase f={f} />
      <Person x={620} y={760} s={0.55} f={f} look={LOOKS.AH} talk={talk("AH")} r={id === "L13" ? -150 : -20} />
      <Person x={470} y={760} s={0.55} f={f} look={LOOKS.HI} talk={talk("HI")} flip />
      <Person x={1120} y={1640} f={f} look={LOOKS.TK} talk={talk("TK")} r={-70} hand={<Hose f={f} on={id === "L12"} />} eyes={id === "L13" ? "wide" : id === "L14" ? "sad" : "normal"} sweat={id === "L13"} />
    </>
  ),
  gate: ({ f, talk, id, l }) => (
    <>
      <YardBase f={f} />
      <Pickup x={1580} y={1560}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Sheep key={i} x={-240 + i * 60} y={-140} s={0.55} f={f} seed={`p${i}`} />
        ))}
      </Pickup>
      <Person x={430} y={1620} f={f} look={LOOKS.HI} talk={talk("HI")} r={-70} hand={<Calculator />} flip sweat={id === "L23"} />
      <Person x={700} y={1620} f={f} look={LOOKS.AH} talk={talk("AH")} eyes={id === "L21" ? "wide" : "normal"} r={id === "L21" ? -140 : -10} />
      <Person x={1250} y={1620} f={f} look={LOOKS.MT} talk={talk("MT")} flip />
      <Person x={id === "L17" ? interpolate(l, [0, 40], [2250, 1800], clamp) : 1800} y={1620} f={f} look={LOOKS.AHM} talk={talk("AHM")} r={id === "L20" || id === "L22" ? -120 : -30} flip walk={id === "L17" && l < 40} />
    </>
  ),
  dream: ({ f, talk, id, l }) => {
    const wake = id === "L27";
    return (
      <>
        <defs>
          <linearGradient id="dreamSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFC8E1" />
            <stop offset="1" stopColor="#FFF0C9" />
          </linearGradient>
        </defs>
        <rect x={-400} y={-1400} width={W + 800} height={1400} fill="#FFC8E1" />
        <rect x={-400} width={W + 800} height={1920} fill="url(#dreamSky)" />
        <Mountains w={W} y={1050} />
        <rect x={-400} y={1050} width={W + 800} height={2300} fill="#F2D9A8" />
        <g transform="translate(1500 1000)">
          <rect x={-260} y={-180} width={520} height={110} rx={20} fill="#fff" stroke="#E7A7C6" strokeWidth={8} />
          <text x={0} y={-108} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={56} fill="#B5376B">
            مقهى حليب هشام 🥛
          </text>
        </g>
        {Array.from({ length: 6 }).map((_, i) => (
          <Person key={i} x={1250 + i * 130} y={1560} s={0.5} f={f + i * 7} look={i % 2 ? LOOKS.AM : LOOKS.AHM} />
        ))}
        <Camel x={560} y={1640} f={f} />
        <Person x={900} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={-120} hand={<Cup />} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <text key={i} x={300 + i * 300} y={500 + Math.sin(f / 10 + i) * 30} fontSize={70}>
            ✨
          </text>
        ))}
        {wake && (
          <g transform={`translate(1080 ${interpolate(l, [0, 6], [2300, 1500], clamp)}) scale(3)`}>
            <Sheep x={0} y={0} f={f} bleat={talk("SH")} />
          </g>
        )}
      </>
    );
  },
  chaos: ({ f, talk, id, l }) => {
    const eaten = id === "L28" ? 0 : id === "L29" ? interpolate(l, [0, 40], [0.1, 0.5], clamp) : 0.8;
    const sx = (i: number) => ((i * 380 + f * (id === "L28" ? 2 : 9)) % 2400) - 200;
    return (
      <>
        <GardenBase f={f} eaten={eaten} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Sheep key={i} x={id === "L28" ? 1500 + i * 110 : sx(i)} y={1640 + (i % 2) * 70} f={f} run={id !== "L28"} eat={id === "L29" && i === 2} seed={`c${i}`} flip={id === "L28"} />
        ))}
        <Person x={id === "L31" ? 1200 + Math.sin(f / 4) * 200 : 1100} y={1600} f={f} look={LOOKS.TK} talk={talk("TK")} r={-70} hand={<Hose f={f} on={id !== "L28"} />} walk={id !== "L28"} eyes={id === "L28" ? "normal" : "wide"} sweat={id !== "L28"} />
        <Person x={420} y={1620} f={f} look={LOOKS.AH} talk={talk("AH")} r={id === "L30" ? -150 : -20} />
      </>
    );
  },
  yard: ({ f, talk, id, l }) => (
    <>
      <YardBase f={f} gate={false} />
      <SandPile x={1250} y={1500} s={1.3} />
      <Sheep x={1250} y={1300} s={0.9} f={f} seed="s1" />
      <Pallet x={300} y={1520} s={1.2} />
      <g transform="translate(300 1340) rotate(-6)">
        <Sheep x={0} y={0} s={0.8} f={f} seed="s2" />
      </g>
      <Sheep x={1780} y={1780} s={0.9} f={f} seed="s3" />
      <Sheep x={1950} y={1800} s={0.9} f={f} seed="s4" flip />
      <Person x={520} y={1660} f={f} look={LOOKS.HI} talk={talk("HI")} r={-70} hand={<Calculator />} sweat={id === "L32"} />
      <Person x={900} y={1660} f={f} look={LOOKS.MT} talk={talk("MT")} flip />
      {id === "L34" && <Person x={interpolate(l, [0, 30], [2400, 1600], clamp)} y={1660} f={f} look={LOOKS.AM} talk={talk("AM")} walk={l < 30} r={-150} />}
    </>
  ),
  mountain: ({ f, talk, id }) => (
    <>
      <Sky w={W} h={1920} f={f} />
      <polygon points={`200,1060 900,360 1500,1060`} fill={F.mountain} />
      <polygon points={`900,360 1500,1060 1180,1060`} fill={F.mountain2} />
      <rect x={-400} y={1040} width={W + 800} height={2300} fill={F.dirt} />
      <polygon points={`1500,1060 2160,1300 2160,1060`} fill="rgba(60,40,30,0.35)" />
      <Curb x1={0} x2={W} y={1500} />
      <Person x={900} y={1660} f={f} look={LOOKS.AH} talk={talk("AH")} tilt={id === "L35" ? -6 : 0} />
      <Person x={1250} y={1660} f={f} look={LOOKS.AM} talk={talk("AM")} r={-120} />
    </>
  ),
  car: ({ f, talk, id }) => (
    <>
      <YardBase f={f} gate={false} />
      <Chery x={1120} y={1600} s={1.1} shake={id === "L37" ? Math.sin(f) * 4 : 0}>
        <g transform="translate(-10 -150)">
          <Sheep x={0} y={40} s={0.55} f={f} bleat={talk("SH")} seed="car" />
        </g>
      </Chery>
      <Person x={600} y={1660} f={f} look={LOOKS.AM} talk={talk("AM")} r={-160} l={160} eyes={id === "L37" ? "normal" : "wide"} sweat={id !== "L37"} />
      <Person x={1700} y={1660} f={f} look={LOOKS.AHM} talk={talk("AHM")} flip />
    </>
  ),
  fix: ({ f, talk, id }) => {
    const build = 1;
    return (
      <>
        <YardBase f={f} gate={false} />
        <g opacity={build}>
          <rect x={240} y={1140} width={640} height={30} fill="#9C7A55" />
          {[260, 840].map((x) => (
            <rect key={x} x={x} y={1150} width={24} height={420} fill="#9C7A55" />
          ))}
          <rect x={230} y={1120} width={660} height={40} fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth={3} />
        </g>
        <Chery x={560} y={1560} s={0.8} />
        <Pallet x={1250} y={1560} />
        <Pallet x={1650} y={1560} />
        <rect x={1150} y={1420} width={620} height={18} fill="#9C7A55" />
        {[0, 1, 2].map((i) => (
          <Sheep key={i} x={1320 + i * 130} y={1560} s={0.6} f={f} seed={`f${i}`} />
        ))}
        <Person x={520} y={1700} s={0.9} f={f} look={LOOKS.AH} talk={talk("AH")} r={id === "L41" ? -150 : -10} />
        <Person x={760} y={1700} s={0.9} f={f} look={LOOKS.AM} talk={talk("AM")} hand={<CarKey />} r={-40} />
        <Person x={1080} y={1720} s={0.95} f={f} look={LOOKS.TK} talk={talk("TK")} r={id === "L40" ? -120 : -20} />
        <Person x={1640} y={1700} s={0.9} f={f} look={LOOKS.HI} talk={talk("HI")} r={-70} hand={<Calculator />} flip />
        <Person x={1880} y={1700} s={0.9} f={f} look={LOOKS.MT} talk={talk("MT")} flip />
      </>
    );
  },
  sunset: ({ f, talk, id, l }) =>
    id === "L46" ? (
      <>
        <YardBase f={f} dusk />
        <Camel x={interpolate(l, [0, 45], [2500, 1150], clamp)} y={1620} f={f} flip s={1.1} />
        <Person x={interpolate(l, [0, 45], [2850, 1500], clamp)} y={1660} f={f} look={LOOKS.AHM} talk={talk("AHM")} r={-150} flip walk={l < 45} />
        <Chery x={400} y={1640} s={0.8} />
        <text x={400} y={1300} textAnchor="middle" fontSize={90} opacity={interpolate(l, [30, 50], [0, 1], clamp)}>
          😳
        </text>
      </>
    ) : (
      <>
        <RoofBase f={f} />
        <Person x={760} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={-60} hand={<Calculator />} flip />
        <Person x={1080} y={1640} f={f} look={LOOKS.AH} r={-70} hand={<Cup />} />
        <Person x={1400} y={1640} f={f} look={LOOKS.AM} hand={<CarKey />} r={-40} />
      </>
    ),
};

// ------------------------------------------------------------ captions
const Caption: React.FC<{ f: number }> = ({ f }) => {
  const sc = [...farmTimeline.scenes].reverse().find((s) => f >= s.from);
  if (!sc) return null;
  const line = lineOf(sc.id);
  const [name, color] = NAMES[line.speaker];
  const shown = sc.words.filter((w) => f >= sc.from + w.start - 2);
  if (!shown.length) return null;
  const last = sc.words[sc.words.length - 1];
  if (f > sc.from + last.end + 40) return null;
  const p = pop(f, sc.from + sc.words[0].start - 2, 30, 260, 14);
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1440, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, scale: String(0.9 + 0.1 * p) }}>
      <div style={{ padding: "4px 26px 10px", borderRadius: 20, background: color, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>{name}</div>
      <div style={{ padding: "16px 30px 24px", borderRadius: 28, background: "rgba(20,16,12,0.78)", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 52, lineHeight: 1.4, textAlign: "center" }}>
        {sc.words.map((w, i) => (
          <span key={i} style={{ opacity: f >= sc.from + w.start - 2 ? 1 : 0.25 }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "")}{" "}
          </span>
        ))}
      </div>
    </div>
  );
};

// ------------------------------------------------------------ main
export const AbuHisham: React.FC = () => {
  const f = useCurrentFrame();
  const scenes = farmTimeline.scenes;
  const idx = Math.max(0, scenes.findIndex((s, i) => f >= s.from && (i === scenes.length - 1 || f < scenes[i + 1].from)));
  const sc = scenes[idx];
  const line = lineOf(sc.id);
  const set = line.set;
  const l = f - sc.from;
  const talk = (who: string) => (who === line.speaker && talking(f, sc.from, sc.words) ? 1 : 0);
  // camera: ease from the previous speaker's focus (same set) to this speaker's
  const prev = idx > 0 ? lineOf(scenes[idx - 1].id) : null;
  const fs = FOCUS[set] ?? FOCUS.roof;
  const to = fs[line.speaker] ?? fs.wide;
  const from = prev && prev.set === set ? (fs[prev.speaker] ?? fs.wide) : fs.wide;
  const k = ease(l, 0, prev && prev.set === set ? 14 : 40);
  let cam: Focus = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
  if (sc.id === "L10") cam = [1500, 1040, 1 + 1.0 * ease(l, 10, 40)];
  if (sc.id === "L35") cam = [1000, 900 + 300 * (1 - k), 0.48 + 0.1 * k];
  // slow push-in / pull-out across every line, alternating, with a sideways drift
  const d = Math.max(1, (idx < scenes.length - 1 ? scenes[idx + 1].from : sc.from + 90) - sc.from);
  const dir = idx % 2 ? 1 : -1;
  const kb = interpolate(l, [0, d], [dir > 0 ? 0.92 : 1.08, dir > 0 ? 1.08 : 0.92], clamp);
  const drift = interpolate(l, [0, d], [-50 * dir, 50 * dir], clamp);
  // punch-in on the comic beats
  const PUNCH = ["L04", "L08", "L13", "L21", "L27", "L29", "L31", "L37", "L38", "L41", "L43", "L46"];
  const punchK = PUNCH.includes(sc.id) ? interpolate(l, [2, 8, 30], [0, 1, 0.55], clamp) : 0;
  const shakeK = PUNCH.includes(sc.id) ? interpolate(l, [2, 6, 22], [0, 1, 0], clamp) : 0;
  cam = [cam[0] + drift + Math.sin(f * 2.1) * 18 * shakeK, cam[1] + Math.cos(f * 2.7) * 14 * shakeK, cam[2] * kb * (1 + 0.28 * punchK)];
  const cut = idx === 0 || (prev && prev.set !== set);
  const flash = cut ? interpolate(l, [0, 5], [0.3, 0], clamp) : 0;
  const whip = cut && idx > 0 && set !== "dream" ? interpolate(l, [0, 10], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const iris = cut && set === "dream" ? interpolate(l, [0, 16], [0, 1], clamp) : 1;
  const Set = SET[set] ?? SET.roof;
  const ending = sc.id === "L46" && l > 50;
  return (
    <AbsoluteFill style={{ background: "#7A5E4B" }}>
      <AbsoluteFill style={{ filter: ending ? "saturate(0.6) contrast(1.1)" : whip > 0.02 ? `blur(${whip * 18}px)` : undefined, translate: `${whip * 900}px 0px`, clipPath: iris < 1 ? `circle(${iris * 120}% at 50% 50%)` : undefined }}>
        <View x={cam[0]} y={cam[1]} z={cam[2]} f={ending ? sc.from + 50 : f}>
          <Set f={ending ? sc.from + 50 : f} id={sc.id} speaker={line.speaker} talk={talk} l={l} />
        </View>
      </AbsoluteFill>
      {set === "dream" && sc.id === "L26" && <AbsoluteFill style={{ background: "radial-gradient(70% 60% at 50% 50%, transparent 55%, rgba(255,192,220,0.7) 100%)" }} />}
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      {whip > 0.02 &&
        Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i * 137) % 1920, height: 6 + (i % 3) * 4, background: `rgba(255,255,255,${0.35 * whip})`, translate: `${(1 - whip) * -400}px 0px` }} />
        ))}
      <Caption f={f} />
      {/* title + day cards */}
      {f < 70 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${interpolate(f, [40, 70], [0.55, 0], clamp)})` }}>
          <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 110, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.6)", opacity: interpolate(f, [45, 70], [1, 0], clamp), scale: String(pop(f, 2, 30, 180, 12)) }}>
            مزرعة ابوهشام 🌴
          </div>
        </AbsoluteFill>
      )}
      {sc.id === "L17" && l < 55 && (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(l, [40, 55], [1, 0], clamp) }}>
          <div dir="rtl" style={{ padding: "10px 40px 20px", borderRadius: 24, background: "rgba(0,0,0,0.65)", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 60 }}>
            اليوم الثاني… العصر ☀️
          </div>
        </div>
      )}
      {sc.id === "L26" && (
        <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div dir="rtl" style={{ padding: "8px 34px 16px", borderRadius: 24, background: "rgba(181,55,107,0.85)", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 48 }}>
            💭 حلم هشام
          </div>
        </div>
      )}
      {ending && (
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, sc.from + 52, 30, 220, 11)) }}>
          <div dir="rtl" style={{ padding: "14px 50px 26px", borderRadius: 30, background: "#C8202E", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 80 }}>
            يتبع… 🐪
          </div>
        </div>
      )}
      <Voices timeline={farmTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={farmTimeline} src="audio/farm1/music/calm.mp3" />
      {scenes.map((s, i) => (i > 0 && lineOf(s.id).set !== lineOf(scenes[i - 1].id).set ? <Sfx key={s.id} name="whoosh" at={s.from} gain={0.6} /> : null))}
      <Sfx name="sparkle" at={scenes.find((s) => s.id === "L26")!.from} />
      <Sfx name="glitch" at={scenes.find((s) => s.id === "L27")!.from} />
      <Sfx name="boing" at={scenes.find((s) => s.id === "L29")!.from + 10} />
      <Sfx name="thud" at={scenes.find((s) => s.id === "L37")!.from} />
      <Sfx name="ding" at={scenes.find((s) => s.id === "L41")!.from} />
      <Sfx name="riser" at={scenes.find((s) => s.id === "L46")!.from} />
      <Sfx name="impact" at={scenes.find((s) => s.id === "L46")!.from + 50} />
    </AbsoluteFill>
  );
};

export const AbuHishamThumb: React.FC = () => {
  const f = 30;
  return (
    <AbsoluteFill>
      <View x={1150} y={1380} z={0.82} f={f}>
        <YardBase f={f} />
        <SandPile x={1250} y={1500} s={1.3} />
        <Sheep x={1250} y={1300} s={0.9} f={f} />
        <Chery x={560} y={1640} s={0.9}>
          <g transform="translate(-10 -150)">
            <Sheep x={0} y={40} s={0.55} f={f} bleat={1} />
          </g>
        </Chery>
        <Camel x={1750} y={1660} f={f} flip s={0.9} />
        <Person x={1000} y={1700} f={f} look={LOOKS.AH} r={-150} eyes="wide" />
        <Person x={1400} y={1720} s={0.9} f={f} look={LOOKS.TK} r={-70} hand={<Hose f={f} on />} eyes="wide" sweat />
      </View>
      <div dir="rtl" style={{ position: "absolute", top: 220, left: 40, right: 40, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
        <div style={{ fontSize: 120, color: "#fff", WebkitTextStroke: "8px #3A2413", paintOrder: "stroke fill" }}>مزرعة ابوهشام</div>
        <div style={{ display: "inline-block", marginTop: 20, padding: "8px 40px 20px", borderRadius: 26, background: "#C8202E", color: "#fff", fontSize: 72 }}>المجلس الطارئ 🐑🐪🚗</div>
      </div>
    </AbsoluteFill>
  );
};
