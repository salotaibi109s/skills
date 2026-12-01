import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import data from "../data/farm2-timeline.json";
import script from "../data/farm2-script.json";
import type { TimelineData } from "../lib/timing";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";
import { Calculator, Camel, CarKey, Chery, Cup, Hose, LOOKS, Person, Sapling, Sheep } from "./FarmKit";
import { type Focus, GardenBase, RoofBase, talking, View, YardBase } from "./AbuHisham";

/** «مزرعة ابوهشام — الحلقة ٢: ناقة التجربة». Same farm, cast and voices as episode 1. */
export const farm2Timeline = data as TimelineData;
const { Sfx, SceneVoice } = makeStory(farm2Timeline, "audio/farm2");
const W = 2160;
type Line = { id: string; speaker: string; set: string };
const LINES: Line[] = (script as { scenes: Line[] }).scenes.map((s) => ({ id: s.id, speaker: s.speaker, set: s.set }));
const lineOf = (id: string) => LINES.find((x) => x.id === id)!;
const at = (id: string) => farm2Timeline.scenes.find((s) => s.id === id)!.from;

const NAMES: Record<string, [string, string]> = {
  AH: ["أبو هشام", "#C8202E"],
  HI: ["هشام", "#2F6BFF"],
  AM: ["عبدالملك", "#E08A1E"],
  TK: ["تكبير", "#2E8B57"],
  MT: ["الجد مطيع", "#7A4E8C"],
  AHM: ["إحْمَيْد", "#0E8C8C"],
  CM: ["مزنة 🐪", "#B07A3A"],
};

// ------------------------------------------------------------ props
const Bowl: React.FC<{ fill?: number }> = ({ fill = 0 }) => (
  <g>
    <path d="M-40 -10 L40 -10 Q36 30 0 34 Q-36 30 -40 -10 Z" fill="#C9A45C" stroke="#8C6A2C" strokeWidth={3} />
    {fill > 0 && <ellipse cx={0} cy={-8} rx={36 * fill} ry={6} fill="#FFFDF5" />}
  </g>
);
const Phone: React.FC = () => <rect x={-14} y={-30} width={28} height={50} rx={6} fill="#1E1E1E" stroke="#555" strokeWidth={2} />;

const Shade: React.FC = () => (
  <g>
    <rect x={240} y={1140} width={640} height={30} fill="#9C7A55" />
    {[260, 840].map((x) => (
      <rect key={x} x={x} y={1150} width={24} height={420} fill="#9C7A55" />
    ))}
    <rect x={230} y={1120} width={660} height={40} fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth={3} />
  </g>
);

const NightSky: React.FC<{ f: number }> = ({ f }) => (
  <>
    <rect x={-400} y={-1400} width={W + 800} height={2500} fill="#0E1633" />
    {Array.from({ length: 90 }).map((_, i) => (
      <circle key={i} cx={random(`ns${i}`) * W} cy={-400 + random(`nt${i}`) * 1350} r={2 + random(`nr${i}`) * 3} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(f / 18 + i))} />
    ))}
    <circle cx={1700} cy={420} r={110} fill="#FFF6DA" />
    <circle cx={1740} cy={400} r={100} fill="#0E1633" />
  </>
);

// ------------------------------------------------------------ focus
const FOCUS: Record<string, Record<string, Focus>> = {
  gate2: { wide: [1080, 1250, 0.58], AHM: [1500, 1300, 1.0], AH: [700, 1300, 1.0], HI: [430, 1300, 1.0], AM: [950, 1300, 1.0], CM: [1150, 1250, 1.2] },
  night: { wide: [1080, 1250, 0.6], AM: [1500, 1300, 1.0], AH: [1750, 950, 1.3] },
  milk: { wide: [1080, 1250, 0.6], HI: [800, 1300, 0.95] },
  phone: { wide: [1080, 1250, 0.7], HI: [600, 1300, 0.95], MT: [1520, 1250, 0.95] },
  garden2: { wide: [1080, 1150, 0.6], TK: [1000, 1300, 0.85], CM: [800, 1250, 0.9], AH: [620, 760, 1.25] },
  milk2: { wide: [1080, 1250, 0.6], HI: [520, 1300, 1.0], TK: [1000, 1300, 1.0], AM: [1600, 1300, 1.0] },
  roof2: { wide: [1080, 1250, 0.62], AH: [1080, 1300, 1.0], HI: [760, 1300, 1.05] },
  gate3: { wide: [1080, 1250, 0.58], AHM: [1550, 1300, 1.0], AH: [600, 1300, 1.0], HI: [380, 1300, 1.0], TK: [900, 1300, 1.0] },
  final: { wide: [1080, 1250, 0.6], AM: [1500, 1300, 1.0], TK: [1050, 1300, 1.0] },
};

// ------------------------------------------------------------ sets
type SetProps = { f: number; id: string; talk: (who: string) => number; l: number };
const SET: Record<string, React.FC<SetProps>> = {
  gate2: ({ f, talk, id, l }) => (
    <>
      <YardBase f={f} dusk />
      <Camel x={1150} y={1620} f={f} flip s={1.1} />
      <path d={`M1300 1250 Q1420 1400 1520 ${1500 + Math.sin(f / 10) * 6}`} stroke="#7A5A3A" strokeWidth={6} fill="none" />
      <Person x={430} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={id === "E04" ? -150 : -70} hand={id === "E04" ? undefined : <Calculator />} flip />
      <Person x={700} y={1640} f={f} look={LOOKS.AH} talk={talk("AH")} eyes={id === "E02" ? "wide" : "normal"} />
      <Person x={950} y={1640} f={f} look={LOOKS.AM} talk={talk("AM")} r={id === "E07" ? -100 : -40} hand={id === "E07" ? undefined : <CarKey />} eyes={id === "E08" ? "wide" : "normal"} />
      <Person x={id === "E01" ? interpolate(l, [0, 30], [1700, 1500], clamp) : 1500} y={1660} f={f} look={LOOKS.AHM} talk={talk("AHM")} r={-60} flip />
    </>
  ),
  night: ({ f, talk, id }) => (
    <>
      <NightSky f={f} />
      <rect x={-400} y={1000} width={W + 800} height={2300} fill="#4E3B2C" />
      <rect x={1500} y={760} width={520} height={260} fill="#BFB29A" />
      <rect x={1700} y={820} width={110} height={120} fill="#FFE59A" />
      <Shade />
      <Camel x={560} y={1560} f={f} sit s={0.9} />
      <Chery x={1250} y={1620} s={0.8} />
      <ellipse cx={1250} cy={1600} rx={320} ry={40} fill="rgba(255,246,218,0.12)" />
      <Person x={1500} y={1680} f={f} look={LOOKS.AM} talk={talk("AM")} r={id === "E12" ? -150 : -40} l={id === "E10" ? 150 : 8} eyes="wide" sweat />
      <Person x={1755} y={980} s={0.45} f={f} look={LOOKS.AH} talk={talk("AH")} eyes={id === "E11" ? "closed" : "normal"} />
      <rect x={1700} y={940} width={110} height={30} fill="#BFB29A" />
    </>
  ),
  milk: ({ f, talk, id, l }) => {
    const fly = id === "E13" ? ease(l, 60, 80) : id === "E14" ? 1 : 0;
    return (
      <>
        <YardBase f={f} gate={false} />
        <Camel x={1150} y={1600} f={f} sit={fly < 0.3} flip />
        <Person x={800} y={1660} f={f} look={LOOKS.HI} talk={talk("HI")} r={-70} hand={<Phone />} eyes={id === "E14" ? "sad" : "normal"} sweat={id === "E14"} />
        <g transform={`translate(${900 + fly * 500} ${1500 - Math.sin(fly * Math.PI) * 500}) rotate(${fly * 540})`}>
          <Bowl />
        </g>
        {id === "E14" && (
          <g transform="translate(600 1100)">
            <Calculator />
          </g>
        )}
      </>
    );
  },
  phone: ({ f, talk }) => (
    <>
      <YardBase f={f} gate={false} />
      <Camel x={300} y={1600} f={f} sit />
      <Person x={600} y={1660} f={f} look={LOOKS.HI} talk={talk("HI")} r={-150} hand={<Phone />} />
      <g transform="translate(1520 1250)">
        <rect x={-330} y={-460} width={660} height={820} rx={60} fill="#1E1E1E" />
        <rect x={-300} y={-420} width={600} height={740} rx={40} fill="#E8D7B8" />
        <rect x={-300} y={60} width={600} height={260} fill="#C9A77E" />
        <Person x={0} y={260} s={0.8} f={f} look={LOOKS.MT} talk={talk("MT")} />
        <text x={0} y={-360} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={40} fill="#3A2413">
          📞 الجد مطيع
        </text>
      </g>
    </>
  ),
  garden2: ({ f, talk, id, l }) => {
    const tkX = id === "E19" ? interpolate(l, [0, 80], [1400, 1100], clamp) : 1100;
    const sit = id === "E21" || id === "E22";
    return (
      <>
        <GardenBase f={f} />
        <Person x={620} y={760} s={0.55} f={f} look={LOOKS.AH} talk={talk("AH")} r={id === "E22" ? -120 : -20} />
        <Camel x={sit ? tkX - 360 : tkX - 380} y={1660} f={f} sit={sit} />
        <Person x={tkX} y={1660} f={f} look={LOOKS.TK} talk={talk("TK")} r={-70} hand={<Hose f={f} on={id === "E19"} />} eyes={id === "E19" && l > 40 ? "wide" : id === "E21" ? "wide" : "normal"} sweat={id === "E21"} walk={id === "E19" && l < 80} flip={id === "E19" && l > 40} />
      </>
    );
  },
  milk2: ({ f, talk, id }) => (
    <>
      <YardBase f={f} gate={false} />
      <Camel x={1250} y={1600} f={f} sit flip />
      <Person x={520} y={1660} f={f} look={LOOKS.HI} talk={talk("HI")} r={-150} l={150} eyes="wide" sweat={id === "E23"} />
      <Person x={1000} y={1660} f={f} look={LOOKS.TK} talk={talk("TK")} r={-60} hand={<g transform="rotate(60)"><Bowl fill={1} /></g>} />
      <Person x={1600} y={1660} f={f} look={LOOKS.AM} talk={talk("AM")} r={-140} hand={<Phone />} flip />
      {[0, 1, 2].map((i) => (
        <text key={i} x={1000 + i * 40 - 40} y={1330 - ((f + i * 12) % 40)} fontSize={36} opacity={0.8}>
          💛
        </text>
      ))}
    </>
  ),
  roof2: ({ f, talk, id }) => (
    <>
      <RoofBase f={f} />
      <Person x={760} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={id === "E27" ? -150 : -60} hand={<Cup />} flip />
      <Person x={1080} y={1640} f={f} look={LOOKS.AH} talk={talk("AH")} r={-110} hand={<Cup />} eyes={id === "E26" ? "closed" : "normal"} />
      <Person x={1400} y={1640} f={f} look={LOOKS.AM} hand={<CarKey />} r={-40} />
    </>
  ),
  gate3: ({ f, talk, id, l }) => {
    const pull = id === "E34" || id === "E35" ? Math.sin(f / 5) * 20 : 0;
    return (
      <>
        <YardBase f={f} />
        <Camel x={1150} y={1620} f={f} flip sit={id === "E34" ? l > 30 : id === "E35" || id === "E36"} />
        <path d={`M1300 ${id === "E34" || id === "E35" || id === "E36" ? 1450 : 1250} Q1420 1420 ${1520 + pull} 1500`} stroke="#7A5A3A" strokeWidth={6} fill="none" />
        <Person x={380} y={1640} f={f} look={LOOKS.HI} talk={talk("HI")} r={-70} hand={<Calculator />} flip sweat={id === "E32"} />
        <Person x={600} y={1640} f={f} look={LOOKS.AH} talk={talk("AH")} r={id === "E33" ? -120 : -10} />
        <Person x={900} y={1660} f={f} look={LOOKS.TK} talk={talk("TK")} r={id === "E35" ? -110 : -10} eyes={id === "E36" ? "closed" : "normal"} />
        <Person x={1550 + pull} y={1660} f={f} look={LOOKS.AHM} talk={talk("AHM")} r={id === "E34" || id === "E35" ? -80 : -40} flip sweat={id === "E35"} />
      </>
    );
  },
  final: ({ f, talk, id, l }) => {
    const eat = id === "E39" ? ease(l, 0, 14) : id === "E40" ? 1 : 0;
    const gone = (id === "E39" && l > 14) || id === "E40";
    return (
      <>
        <YardBase f={f} gate={false} dusk />
        <Shade />
        <Camel x={interpolate(eat, [0, 1], [560, 780])} y={1560} f={f} sit={eat < 0.5} s={0.9} />
        <Chery x={1500} y={1640} s={0.8} />
        <Sheep x={1850} y={1700} s={0.6} f={f} seed="x1" />
        <Sheep x={1980} y={1730} s={0.6} f={f} seed="x2" flip />
        <Sapling x={1080} y={1700} s={1.4} f={f} gone={gone} label="سدرة" />
        <Person x={1300} y={1720} f={f} look={LOOKS.TK} talk={talk("TK")} r={id === "E38" ? -110 : -20} eyes={id === "E39" ? "wide" : "normal"} sweat={id === "E39"} />
        <Person x={1700} y={1720} f={f} look={LOOKS.AM} talk={talk("AM")} r={id === "E40" ? -160 : -40} l={id === "E40" ? 160 : 8} eyes={id === "E40" ? "sad" : "normal"} hand={id === "E40" ? undefined : <CarKey />} />
      </>
    );
  },
};

// ------------------------------------------------------------ captions
const Caption: React.FC<{ f: number }> = ({ f }) => {
  const sc = [...farm2Timeline.scenes].reverse().find((s) => f >= s.from);
  if (!sc || !sc.words.length) return null;
  const line = lineOf(sc.id);
  const [name, color] = NAMES[line.speaker];
  if (f < sc.from + sc.words[0].start - 2) return null;
  if (f > sc.from + sc.words[sc.words.length - 1].end + 40) return null;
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

const Card: React.FC<{ text: string; l: number }> = ({ text, l }) =>
  l < 55 ? (
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(l, [40, 55], [1, 0], clamp) }}>
      <div dir="rtl" style={{ padding: "10px 40px 20px", borderRadius: 24, background: "rgba(0,0,0,0.65)", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 60 }}>
        {text}
      </div>
    </div>
  ) : null;

// ------------------------------------------------------------ main
const PUNCH = ["E05", "E08", "E12", "E14", "E21", "E24", "E31", "E36", "E39", "E40"];
export const AbuHisham2: React.FC = () => {
  const f = useCurrentFrame();
  const scenes = farm2Timeline.scenes;
  const idx = Math.max(0, scenes.findIndex((s, i) => f >= s.from && (i === scenes.length - 1 || f < scenes[i + 1].from)));
  const sc = scenes[idx];
  const line = lineOf(sc.id);
  const set = line.set;
  const l = f - sc.from;
  const talk = (who: string) => (who === line.speaker && talking(f, sc.from, sc.words) ? 1 : 0);
  const prev = idx > 0 ? lineOf(scenes[idx - 1].id) : null;
  const fs = FOCUS[set];
  const to = fs[line.speaker] ?? fs.wide;
  const from = prev && prev.set === set ? (fs[prev.speaker] ?? fs.wide) : fs.wide;
  const k = ease(l, 0, prev && prev.set === set ? 14 : 40);
  let cam: Focus = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
  if (sc.id === "E05") cam = [cam[0] + (520 - cam[0]) * ease(l, 20, 50), cam[1], cam[2]];
  const d = Math.max(1, (idx < scenes.length - 1 ? scenes[idx + 1].from : sc.from + 90) - sc.from);
  const dir = idx % 2 ? 1 : -1;
  const kb = interpolate(l, [0, d], [dir > 0 ? 0.92 : 1.08, dir > 0 ? 1.08 : 0.92], clamp);
  const drift = interpolate(l, [0, d], [-50 * dir, 50 * dir], clamp);
  const punchK = PUNCH.includes(sc.id) ? interpolate(l, [2, 8, 30], [0, 1, 0.55], clamp) : 0;
  const shakeK = PUNCH.includes(sc.id) ? interpolate(l, [2, 6, 22], [0, 1, 0], clamp) : 0;
  cam = [cam[0] + drift + Math.sin(f * 2.1) * 18 * shakeK, cam[1] + Math.cos(f * 2.7) * 14 * shakeK, cam[2] * kb * (1 + 0.28 * punchK)];
  const cut = idx === 0 || (prev && prev.set !== set);
  const flash = cut ? interpolate(l, [0, 5], [0.3, 0], clamp) : 0;
  const whip = cut && idx > 0 && set !== "phone" ? interpolate(l, [0, 10], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const iris = cut && set === "phone" ? interpolate(l, [0, 16], [0, 1], clamp) : 1;
  const Set = SET[set];
  const ending = sc.id === "E40" && l > 40;
  const ff = ending ? sc.from + 40 : f;
  return (
    <AbsoluteFill style={{ background: "#7A5E4B" }}>
      <AbsoluteFill style={{ filter: ending ? "saturate(0.6) contrast(1.1)" : whip > 0.02 ? `blur(${whip * 18}px)` : undefined, translate: `${whip * 900}px 0px`, clipPath: iris < 1 ? `circle(${iris * 120}% at 50% 50%)` : undefined }}>
        <View x={cam[0]} y={cam[1]} z={cam[2]} f={ff}>
          <Set f={ff} id={sc.id} talk={talk} l={l} />
        </View>
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      {whip > 0.02 &&
        Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: (i * 137) % 1920, height: 6 + (i % 3) * 4, background: `rgba(255,255,255,${0.35 * whip})`, translate: `${(1 - whip) * -400}px 0px` }} />
        ))}
      <Caption f={f} />
      {f < 80 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: `rgba(0,0,0,${interpolate(f, [50, 80], [0.55, 0], clamp)})` }}>
          <div dir="rtl" style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, color: "#fff", textShadow: "0 8px 30px rgba(0,0,0,0.6)", opacity: interpolate(f, [55, 80], [1, 0], clamp), scale: String(pop(f, 2, 30, 180, 12)) }}>
            <div style={{ fontSize: 100 }}>مزرعة ابوهشام 🌴</div>
            <div style={{ fontSize: 64, color: "#FFD98A", marginTop: 10 }}>الحلقة ٢: ناقة التجربة 🐪</div>
          </div>
        </AbsoluteFill>
      )}
      {sc.id === "E10" && <Card text="الليل 🌙" l={l} />}
      {sc.id === "E13" && <Card text="الصبح ☀️" l={l} />}
      {sc.id === "E29" && <Card text="اليوم الثالث 📅" l={l} />}
      {ending && (
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, sc.from + 42, 30, 220, 11)) }}>
          <div dir="rtl" style={{ padding: "14px 50px 26px", borderRadius: 30, background: "#C8202E", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 80 }}>
            يتبع… 🌳🚗
          </div>
        </div>
      )}
      <Voices timeline={farm2Timeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={farm2Timeline} src="audio/farm2/music/calm.mp3" />
      {scenes.map((s, i) => (i > 0 && lineOf(s.id).set !== lineOf(scenes[i - 1].id).set ? <Sfx key={s.id} name="whoosh" at={s.from} gain={0.6} /> : null))}
      <Sfx name="boing" at={at("E13") + 62} />
      <Sfx name="thud" at={at("E14")} />
      <Sfx name="sparkle" at={at("E24")} />
      <Sfx name="ding" at={at("E36")} />
      <Sfx name="glitch" at={at("E39")} />
      <Sfx name="impact" at={at("E40") + 40} />
    </AbsoluteFill>
  );
};

export const AbuHisham2Thumb: React.FC = () => {
  const f = 30;
  return (
    <AbsoluteFill>
      <View x={1080} y={1360} z={1.05} f={f}>
        <YardBase f={f} gate={false} />
        <Camel x={700} y={1600} f={f} sit />
        <Person x={1050} y={1660} f={f} look={LOOKS.TK} r={-60} hand={<g transform="rotate(60)"><Bowl fill={1} /></g>} eyes="wide" />
        <Person x={1450} y={1660} f={f} look={LOOKS.HI} r={-150} l={150} eyes="wide" sweat />
      </View>
      <div dir="rtl" style={{ position: "absolute", top: 220, left: 40, right: 40, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
        <div style={{ fontSize: 110, color: "#fff", WebkitTextStroke: "8px #3A2413", paintOrder: "stroke fill" }}>مزرعة ابوهشام</div>
        <div style={{ display: "inline-block", marginTop: 20, padding: "8px 40px 20px", borderRadius: 26, background: "#C8202E", color: "#fff", fontSize: 68 }}>ح٢: ناقة التجربة 🐪🥛</div>
      </div>
    </AbsoluteFill>
  );
};

