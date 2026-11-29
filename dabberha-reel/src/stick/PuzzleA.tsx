import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile } from "remotion";
import data from "../data/puzzle1-timeline.json";
import mouthData from "../data/puzzle1-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { StickHero } from "./Stick";

const T = data as TimelineData;
const { line, at, endOf, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "puzzle1");
const S = (id: string) => line(id).from;
const INK = "#111";
const GOLD = "#FFD23F";

export const Paper: React.FC = () => <AbsoluteFill style={{ background: "#FBFAF5", backgroundImage: "repeating-linear-gradient(#FBFAF5 0 74px, #DCE6F0 74px 77px)" }} />;

const DOORS = [220, 540, 860];
const SIGNS = ["الكنز هنا", "الكنز مو هنا", "مو في الباب ١"];

const Door: React.FC<{ x: number; open?: number; n: number; x_?: number; cross?: number; shine?: number }> = ({ x, open = 0, n, cross = 0, shine = 0 }) => (
  <g>
    <rect x={x - 120} y={620} width={240} height={470} fill={open > 0 ? "#1A1A1A" : "#fff"} stroke={INK} strokeWidth={10} />
    {open > 0 && (
      <g opacity={open}>
        <circle cx={x} cy={900} r={160 * open} fill={GOLD} opacity={0.35} />
        <rect x={x - 70} y={930} width={140} height={90} rx={10} fill={GOLD} stroke={INK} strokeWidth={6} />
        <path d={`M${x - 70} 930 q70 -60 140 0`} fill={GOLD} stroke={INK} strokeWidth={6} />
        <rect x={x - 12} y={950} width={24} height={30} fill={INK} />
        {shine > 0 && [0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${x} 960 L${x + Math.cos(i * 1.25 - 2) * 140} ${960 + Math.sin(i * 1.25 - 2) * 140}`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />)}
      </g>
    )}
    <g transform={`translate(${x - 120} 620) scale(${1 - open * 0.85} 1)`}>
      <rect x={0} y={0} width={240} height={470} fill="#fff" stroke={INK} strokeWidth={10} />
      <circle cx={200} cy={250} r={14} fill={INK} />
    </g>
    <text x={x} y={1150} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} fill={INK}>
      {"١٢٣"[n]}
    </text>
    {cross > 0 && (
      <g opacity={cross} stroke="#E8414B" strokeWidth={22} strokeLinecap="round">
        <path d={`M${x - 90} 700 L${x + 90} 1000 M${x + 90} 700 L${x - 90} 1000`} />
      </g>
    )}
  </g>
);

const Sign: React.FC<{ x: number; k: number; text: string; hl?: number; check?: number }> = ({ x, k, text, hl = 0, check = 0 }) => (
  <g transform={`translate(${x} ${470 - (1 - k) * 300})`} opacity={Math.min(1, k * 1.5)}>
    <line x1={0} y1={70} x2={0} y2={150} stroke={INK} strokeWidth={8} />
    <rect x={-145} y={-70} width={290} height={140} rx={18} fill={hl > 0 ? "#FFF3B0" : "#fff"} stroke={INK} strokeWidth={8} transform={`scale(${1 + hl * 0.08})`} />
    <text x={0} y={18} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={INK}>
      {text}
    </text>
    {check > 0 && (
      <g transform="translate(120 -70)" opacity={check}>
        <circle r={38} fill="#2EAD5B" stroke={INK} strokeWidth={5} />
        <path d="M-18 0 l12 14 l24 -26" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
    )}
  </g>
);

export const PuzzleA: React.FC = () => {
  const s2 = S("Z02-O");
  const s3 = S("Z03-O");
  const f3 = at("Z03-O");
  const e3 = endOf("Z03-O");
  const s4 = S("Z04-O");
  const cd0 = endOf("Z04-O") + 6;
  const bulb = at("Z05-O");
  const s6 = S("Z06-O");
  const s7 = S("Z07-O");
  const s8 = S("Z08-O");
  const open2 = at("Z08-O") + 30;
  const s9 = S("Z09-O");
  const endFrom = endOf("Z09-O") + 40;
  const total = T.durationInFrames;
  return (
    <AbsoluteFill>
      <Paper />
      <Shot from={0} to={endFrom}>
        {(f) => {
          const signK = (i: number) => spring({ frame: f - s2 - i * 8, fps: 30, config: { damping: 12 } });
          const read = f >= f3 && f < e3 ? Math.floor(((f - f3) / (e3 - f3)) * 3) : -1;
          const onDoor1 = f >= s6 && f < s7;
          const onDoor3 = f >= s7 && f < s8;
          const nx = f < s6 ? 540 : onDoor1 ? 220 + 40 : onDoor3 ? 860 - 40 : 540;
          const prevX = f < s7 ? 540 : f < s8 ? 260 : 820;
          const segStart = f < s6 ? 0 : onDoor1 ? s6 : onDoor3 ? s7 : s8;
          const x = interpolate(f - segStart, [0, 14], [prevX, nx], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const walking = f - segStart < 14 && f >= s6;
          const cdEnd = bulb - 8;
          const counting = f >= cd0 && f < cdEnd;
          const glow = f >= bulb ? 1 : 0;
          const dance = f >= s9;
          const arm = (a: number) => [a, a + 20] as [number, number];
          const open = ease(f, open2, open2 + 18);
          const pointArm: [number, number] | undefined = f >= s3 && f < e3 && read >= 0 ? [DOORS[read] < 540 ? -100 : DOORS[read] > 540 ? 100 : 160, DOORS[read] < 540 ? -100 : DOORS[read] > 540 ? 100 : 175] : undefined;
          return (
            <AbsoluteFill>
              <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                {f < s2 && [0, 1, 2].map((i) => <text key={i} x={DOORS[i]} y={560 - Math.abs(Math.sin(f / 8 + i)) * 20} textAnchor="middle" fontSize={70}>✨</text>)}
                {DOORS.map((dx, i) => (
                  <Door key={i} x={dx} n={i} open={i === 1 ? open : 0} shine={i === 1 ? ease(f, open2 + 10, open2 + 30) : 0} cross={i === 0 ? ease(f, at("Z06-O") + 70, at("Z06-O") + 80) * (f < s8 + 30 ? 1 : 0.4) : i === 2 ? ease(f, at("Z07-O") + 60, at("Z07-O") + 70) * (f < open2 ? 1 : 0.4) : 0} />
                ))}
                {f >= s2 &&
                  SIGNS.map((t, i) => {
                    const truthD1 = onDoor1 && (i === 0 || i === 1) ? ease(f, at("Z06-O") + 20 + i * 14, at("Z06-O") + 30 + i * 14) : 0;
                    const truthD3 = onDoor3 && (i === 1 || i === 2) ? ease(f, at("Z07-O") + 20 + (i - 1) * 14, at("Z07-O") + 30 + (i - 1) * 14) : 0;
                    const truthD2 = f >= s8 && i === 2 ? ease(f, at("Z08-O") + 10, at("Z08-O") + 20) : 0;
                    return <Sign key={i} x={DOORS[i]} k={signK(i)} text={t} hl={read === i ? 1 : 0} check={Math.max(truthD1, truthD3, truthD2)} />;
                  })}
                <StickHero
                  x={x}
                  y={1800}
                  s={1.12}
                  variant="nouri"
                  expr={dance ? "laugh" : f >= bulb ? "happy" : counting ? "think" : f < s2 ? "happy" : "happy"}
                  talk={talkOf("O", f)}
                  glow={glow}
                  armR={dance ? arm(110 + Math.sin(f / 4) * 30) : pointArm && DOORS[read] >= 540 ? pointArm : counting ? [40, 150] : f < s2 ? [115, 155] : [25, 10]}
                  armL={dance ? ([-110 - Math.cos(f / 4) * 30, -130 - Math.cos(f / 4) * 30] as [number, number]) : pointArm && DOORS[read] < 540 ? pointArm : [-25, -10]}
                  legL={walking || dance ? [-12 + Math.sin(f / 3) * 18, -4] : counting ? [-12 + Math.max(0, Math.sin(f / 3)) * 10, -4] : [-12, -4]}
                  legR={walking || dance ? [12 - Math.sin(f / 3) * 18, 4] : [12, 4]}
                />
                {counting && (
                  <g transform="translate(540 300)">
                    <circle r={150} fill="#fff" stroke={INK} strokeWidth={12} />
                    <circle r={150} fill="none" stroke={GOLD} strokeWidth={22} strokeDasharray={`${(1 - (f - cd0) / (cdEnd - cd0)) * 942} 942`} transform="rotate(-90)" />
                    <text y={45} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={140} fill={INK}>
                      {String(Math.max(0, 10 - Math.floor(((f - cd0) / (cdEnd - cd0)) * 10))).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d])}
                    </text>
                  </g>
                )}
                {f >= s4 && f < cd0 && (
                  <text x={540} y={330} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill={INK}>
                    فكّر! 🤔
                  </text>
                )}
                {dance && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={120 + i * 160} y={((f * 6 + i * 140) % 700) + 120} width={22} height={34} fill={i % 2 ? GOLD : INK} transform={`rotate(${f * 4 + i * 40} ${131 + i * 160} ${((f * 6 + i * 140) % 700) + 137})`} />)}
                {f < s2 && (
                  <text x={540} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={86} fill={INK}>
                    وين الكنز؟ 🤔
                  </text>
                )}
                {dance && (
                  <text x={540} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={80} fill={INK}>
                    اللغز الجاي أصعب! 🔥
                  </text>
                )}
                {f >= s2 && f < s3 && (
                  <text x={540} y={270} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={70} fill="#E8414B">
                    لوحة وحدة بس صادقة!
                  </text>
                )}
              </svg>
              {Math.abs(f - bulb) < 6 && f >= bulb && <Flash l={f - bulb} color="#FFF6C8" />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      <Shot from={endFrom} to={total}>
        {(_f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
          return (
            <AbsoluteFill>
              <Paper />
              <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                <StickHero x={540} y={1500} s={1.1} variant="nouri" expr="laugh" glow={1} armR={[115, 155]} armL={[-115, -155]} />
              </svg>
              <div dir="rtl" style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 120, color: INK }}>لغز في دقيقة 🧩</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 40px", borderRadius: 40, background: GOLD, color: INK, fontWeight: 800, fontSize: 60, border: `6px solid ${INK}` }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>
      <div dir="rtl" style={{ position: "absolute", top: 1840, left: 0, right: 0, margin: "0 auto", width: "fit-content", padding: "6px 22px", borderRadius: 26, background: INK, color: "#fff", fontFamily: FONT, fontWeight: 700, fontSize: 34 }}>لغز في دقيقة · ١</div>

      <Sfx name="sparkle" at={4} />
      <Sfx name="pop" at={s2 + 2} />
      <Sfx name="pop" at={s2 + 10} />
      <Sfx name="pop" at={s2 + 18} />
      <Sfx name="tick" at={cd0} />
      <Sfx name="ding" at={bulb} />
      <Sfx name="correct" at={at("Z06-O") + 20} />
      <Sfx name="wrong" at={at("Z06-O") + 70} />
      <Sfx name="correct" at={at("Z07-O") + 20} />
      <Sfx name="wrong" at={at("Z07-O") + 60} />
      <Sfx name="door" at={open2} />
      <Sfx name="tada" at={open2 + 12} />
      <Sfx name="cheer" at={s9 + 10} gain={0.6} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/puzzle1/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/puzzle1/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};
