import React from "react";
import { random } from "remotion";

/** Art for «مزرعة أبو هشام»: people, animals, vehicles and the farm sets (drawn from the owner's farm videos). */

export const F = {
  skyTop: "#7FB8E6",
  skyLow: "#F3D9B1",
  duskTop: "#3C4E86",
  duskMid: "#D9896A",
  duskLow: "#F6C98B",
  mountain: "#7A5E4B",
  mountain2: "#5E4636",
  dirt: "#9A6B48",
  dirt2: "#86583A",
  curb: "#B9BBB8",
  curbLine: "#8E918F",
  house: "#EADCC4",
  houseShade: "#D3C2A6",
  window: "#2A2522",
  gate: "#6A4630",
  wall: "#F1EEE6",
  marble: "#E9E7E1",
  marbleLine: "#CFCCC4",
  parapet: "#EFE6D4",
  grass: "#6FA548",
  grass2: "#5E9440",
  path: "#D9D6CE",
  rug: "#A3262E",
  sand: "#C79A6A",
  ink: "#1E1A17",
};

// ------------------------------------------------------------ people
export type Look = {
  thobe?: string;
  head?: "shmagh" | "ghutra" | "cap" | "kufi" | "none";
  capColor?: string;
  beard?: "full" | "short" | "grey" | "mustache" | "none";
  skin?: string;
  sunglasses?: boolean;
  bisht?: string;
  cane?: boolean;
  shirt?: boolean; // shirt + trousers instead of a thobe
};

export const LOOKS: Record<string, Look> = {
  AH: { thobe: "#FFFFFF", head: "shmagh", beard: "full", sunglasses: true, skin: "#D9A57C" },
  HI: { thobe: "#F2F2F2", head: "ghutra", beard: "short", skin: "#DEAC83" },
  AM: { thobe: "#E8EEF3", head: "shmagh", beard: "short", skin: "#E0B08A" },
  TK: { thobe: "#8FB4D6", head: "cap", capColor: "#2E6B4F", beard: "mustache", skin: "#B98559", shirt: true },
  MT: { thobe: "#F3F0E8", head: "shmagh", beard: "grey", bisht: "#5B3A22", cane: true, skin: "#CF9A72" },
  AHM: { thobe: "#E9D8B8", head: "ghutra", beard: "short", skin: "#D7A27A" },
};

export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  f: number;
  look: Look;
  talk?: number;
  flip?: boolean;
  walk?: boolean;
  l?: number; // left arm angle
  r?: number; // right arm angle
  tilt?: number;
  hand?: React.ReactNode;
  eyes?: "normal" | "wide" | "closed" | "sad";
  sweat?: boolean;
}> = ({ x, y, s = 1, f, look, talk = 0, flip, walk, l: l0 = 8, r: r0 = -8, tilt: t0 = 0, hand, eyes = "normal", sweat }) => {
  let l = l0;
  let r = r0;
  let tilt = t0;
  const skin = look.skin ?? "#E0AC84";
  const thobe = look.thobe ?? "#FFFFFF";
  const shade = "rgba(0,0,0,0.12)";
  const bob = walk ? Math.abs(Math.sin(f / 4)) * 10 : Math.sin(f / 20) * 2;
  const sw = walk ? Math.sin(f / 4) * 20 : 0;
  const mouth = 3 + 13 * Math.max(0, talk) * (0.55 + 0.45 * Math.abs(Math.sin(f * 0.9)));
  const blink = f % 97 < 4 || eyes === "closed";
  const gest = talk > 0 ? Math.sin(f / 4) * 16 : 0;
  r = r + gest;
  l = l - gest * 0.4;
  tilt = tilt + (talk > 0 ? Math.sin(f / 5) * 4 : Math.sin(f / 40) * 1.5);
  const hair = look.beard === "grey" ? "#D8D4CC" : "#24170F";
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={bob + 4} rx={80} ry={14} fill="rgba(0,0,0,0.2)" />
      {look.shirt ? (
        <>
          <rect x={-46 + (walk ? sw * 0.5 : 0)} y={-160} width={38} height={156} rx={14} fill="#4B4F58" />
          <rect x={8 - (walk ? sw * 0.5 : 0)} y={-160} width={38} height={156} rx={14} fill="#4B4F58" />
        </>
      ) : null}
      <ellipse cx={-26 + (walk ? Math.sin(f / 4) * 14 : 0)} cy={-4} rx={26} ry={10} fill="#5A3A22" />
      <ellipse cx={26 - (walk ? Math.sin(f / 4) * 14 : 0)} cy={-4} rx={26} ry={10} fill="#5A3A22" />
      {/* back arm */}
      <g transform={`translate(-58 -292) rotate(${l + sw})`}>
        <rect x={-17} y={0} width={34} height={150} rx={17} fill={thobe} stroke={shade} strokeWidth={4} />
        <circle cx={0} cy={156} r={18} fill={skin} />
      </g>
      {/* body */}
      {look.shirt ? (
        <path d="M-64 -300 C-74 -240 -76 -190 -70 -150 L70 -150 C76 -190 74 -240 64 -300 Q0 -318 -64 -300 Z" fill={thobe} stroke={shade} strokeWidth={5} />
      ) : (
        <path d="M-66 -300 C-80 -200 -84 -90 -78 -8 L78 -8 C84 -90 80 -200 66 -300 Q0 -320 -66 -300 Z" fill={thobe} stroke={shade} strokeWidth={5} />
      )}
      {look.bisht && <path d="M-74 -300 C-96 -190 -100 -90 -92 -6 L-40 -6 L-30 -290 Z M74 -300 C96 -190 100 -90 92 -6 L40 -6 L30 -290 Z" fill={look.bisht} />}
      {!look.shirt && <path d="M0 -296 L0 -200" stroke={shade} strokeWidth={5} />}
      {look.shirt && [0, 1, 2].map((i) => <circle key={i} cx={0} cy={-270 + i * 36} r={4} fill="rgba(0,0,0,0.25)" />)}
      {/* head */}
      <g transform={`translate(0 -352) rotate(${tilt})`}>
        <rect x={-14} y={30} width={28} height={30} fill={skin} />
        <ellipse cx={0} cy={0} rx={46} ry={54} fill={skin} />
        {look.beard === "full" && <path d="M-42 8 Q-42 66 0 70 Q42 66 42 8 Q22 30 0 26 Q-22 30 -42 8 Z" fill={hair} />}
        {look.beard === "grey" && <path d="M-44 6 Q-44 84 0 88 Q44 84 44 6 Q22 30 0 26 Q-22 30 -44 6 Z" fill={hair} />}
        {look.beard === "short" && <path d="M-40 14 Q-36 52 0 56 Q36 52 40 14 Q20 32 0 30 Q-20 32 -40 14 Z" fill={hair} opacity={0.85} />}
        {(look.beard === "mustache" || look.beard === "full" || look.beard === "grey" || look.beard === "short") && <path d="M-20 16 Q0 8 20 16 Q10 22 0 19 Q-10 22 -20 16 Z" fill={hair} />}
        {/* eyes */}
        {blink ? (
          <path d="M-24 -6 L-8 -6 M8 -6 L24 -6" stroke={F.ink} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <>
            <ellipse cx={-16} cy={-6} rx={eyes === "wide" ? 9 : 6} ry={eyes === "wide" ? 11 : 8} fill={eyes === "wide" ? "#fff" : F.ink} />
            <ellipse cx={16} cy={-6} rx={eyes === "wide" ? 9 : 6} ry={eyes === "wide" ? 11 : 8} fill={eyes === "wide" ? "#fff" : F.ink} />
            {eyes === "wide" && (
              <>
                <circle cx={-16} cy={-6} r={4} fill={F.ink} />
                <circle cx={16} cy={-6} r={4} fill={F.ink} />
              </>
            )}
          </>
        )}
        <path d={eyes === "sad" ? "M-26 -26 L-8 -20 M8 -20 L26 -26" : "M-26 -22 L-8 -21 M8 -21 L26 -22"} stroke={hair === "#D8D4CC" ? "#9C968C" : "#24170F"} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={0} cy={32} rx={9} ry={mouth} fill="#6B2A24" />
        {/* headwear */}
        {(look.head === "shmagh" || look.head === "ghutra") && (
          <>
            <path d="M-58 -10 C-62 -72 62 -72 58 -10 L70 92 L40 72 L44 -6 C30 -40 -30 -40 -44 -6 L-40 72 L-70 92 Z" fill="#F6F6F6" stroke="#D6DADF" strokeWidth={3} />
            {look.head === "shmagh" && Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-50 + i * 20} -48 l8 8 l-8 8 l-8 -8 Z`} fill="#C8202E" />)}
            <ellipse cx={0} cy={-46} rx={54} ry={14} fill="none" stroke="#1C1C1C" strokeWidth={10} />
            <ellipse cx={0} cy={-58} rx={50} ry={12} fill="none" stroke="#1C1C1C" strokeWidth={9} />
          </>
        )}
        {look.head === "cap" && (
          <>
            <path d="M-48 -16 Q-46 -64 0 -64 Q46 -64 48 -16 Z" fill={look.capColor ?? "#2E6B4F"} />
            <path d="M8 -20 Q60 -24 74 -12 L10 -10 Z" fill={look.capColor ?? "#2E6B4F"} />
            <path d="M-44 -12 Q-44 4 -40 12" stroke="#24170F" strokeWidth={8} fill="none" />
          </>
        )}
        {look.head === "kufi" && <path d="M-44 -18 Q0 -70 44 -18 Z" fill="#fff" stroke="#ddd" strokeWidth={3} />}
        {look.sunglasses && (
          <g transform="translate(0 -36)">
            <rect x={-34} y={-8} width={28} height={16} rx={6} fill="#141414" />
            <rect x={6} y={-8} width={28} height={16} rx={6} fill="#141414" />
            <path d="M-6 0 L6 0" stroke="#141414" strokeWidth={4} />
          </g>
        )}
      </g>
      {/* front arm */}
      <g transform={`translate(58 -292) rotate(${r - sw})`}>
        <rect x={-17} y={0} width={34} height={150} rx={17} fill={thobe} stroke={shade} strokeWidth={4} />
        <circle cx={0} cy={156} r={18} fill={skin} />
        {look.cane && !hand && <rect x={-5} y={150} width={10} height={170} rx={5} fill="#6B4423" />}
        {hand && <g transform="translate(0 160)">{hand}</g>}
      </g>
      {sweat &&
        [0, 1, 2].map((i) => {
          const t = ((f + i * 12) % 36) / 36;
          return <path key={i} d="M0 -14 C9 0 9 8 0 12 C-9 8 -9 0 0 -14 Z" fill="#5BB8F0" transform={`translate(${-70 + i * 70} ${-440 + t * 70})`} opacity={1 - t} />;
        })}
    </g>
  );
};

// hand props
export const Calculator: React.FC = () => (
  <g transform="rotate(-10)">
    <rect x={-26} y={-34} width={52} height={70} rx={8} fill="#2F3540" />
    <rect x={-18} y={-26} width={36} height={14} rx={3} fill="#A8E6A1" />
    {Array.from({ length: 9 }).map((_, i) => (
      <rect key={i} x={-18 + (i % 3) * 13} y={-6 + Math.floor(i / 3) * 12} width={10} height={9} rx={2} fill="#DCDCDC" />
    ))}
  </g>
);
export const CarKey: React.FC = () => (
  <g>
    <rect x={-14} y={-8} width={28} height={36} rx={8} fill="#2A2A2A" />
    <circle cx={0} cy={-16} r={10} fill="none" stroke="#B8B8B8" strokeWidth={4} />
  </g>
);
export const Hose: React.FC<{ on?: boolean; f: number }> = ({ on, f }) => (
  <g>
    <rect x={-8} y={-10} width={16} height={40} rx={6} fill="#2E8B57" />
    {on &&
      Array.from({ length: 10 }).map((_, i) => {
        const t = ((f * 2 + i * 7) % 40) / 40;
        return <circle key={i} cx={10 + t * 160} cy={30 + t * t * 140} r={6} fill="#7FC8F0" opacity={1 - t} />;
      })}
  </g>
);
export const Cup: React.FC = () => <path d="M-14 -10 L14 -10 L10 14 L-10 14 Z" fill="#F2F2F2" stroke="#C9A45C" strokeWidth={3} />;

// ------------------------------------------------------------ animals & vehicles
export const Sheep: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; bleat?: number; eat?: boolean; run?: boolean; seed?: string }> = ({ x, y, s = 1, f, flip, bleat = 0, eat, run, seed = "a" }) => {
  const ph = random(seed) * 20;
  const hop = run ? Math.abs(Math.sin((f + ph) / 3)) * 14 : 0;
  const nod = eat ? Math.sin((f + ph) / 4) * 10 + 14 : Math.sin((f + ph) / 30) * 3;
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={hop + 4} rx={70} ry={10} fill="rgba(0,0,0,0.18)" />
      {[-40, -16, 16, 40].map((lx, i) => (
        <rect key={i} x={lx - 6} y={-40} width={12} height={40 + (run ? Math.sin((f + i * 5) / 3) * 4 : 0)} rx={5} fill="#2B2420" />
      ))}
      {[[-40, -80, 34], [-10, -92, 38], [24, -84, 34], [44, -66, 28], [-50, -58, 28], [0, -62, 40]].map(([cx, cy, rr], i) => (
        <circle key={i} cx={cx} cy={cy} r={rr} fill="#F7F3EA" stroke="#E2DCCF" strokeWidth={3} />
      ))}
      <g transform={`translate(66 -86) rotate(${nod})`}>
        <ellipse cx={14} cy={8} rx={22} ry={30} fill="#3A302A" />
        <ellipse cx={-6} cy={-6} rx={14} ry={7} fill="#3A302A" transform="rotate(-30 -6 -6)" />
        <circle cx={18} cy={0} r={4} fill="#fff" />
        <circle cx={19} cy={0} r={2} fill="#000" />
        <ellipse cx={22} cy={30} rx={6} ry={2 + 6 * bleat} fill="#1A1210" />
      </g>
    </g>
  );
};

export const Camel: React.FC<{ x: number; y: number; s?: number; f: number; flip?: boolean; sit?: boolean }> = ({ x, y, s = 1, f, flip, sit }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={16} fill="rgba(0,0,0,0.2)" />
    {!sit && [-90, -60, 60, 90].map((lx, i) => <rect key={i} x={lx - 10} y={-170} width={20} height={170} rx={9} fill="#C2955E" />)}
    <g transform={`translate(0 ${sit ? 110 : 0})`}>
      <ellipse cx={0} cy={-210} rx={130} ry={70} fill="#D3A66C" />
      <ellipse cx={-10} cy={-280} rx={60} ry={50} fill="#D3A66C" />
      <path d={`M100 -230 Q160 -260 150 -340 Q148 -380 190 -386 L230 -376 Q236 -356 210 -350 Q186 -350 186 -330 Q190 -250 120 -200 Z`} fill="#D3A66C" />
      <circle cx={208} cy={-374} r={5} fill="#1A1210" />
      <path d="M230 -362 Q236 -356 228 -352" stroke="#1A1210" strokeWidth={4} fill="none" />
      <path d={`M-128 -220 Q-150 -${200 + Math.sin(f / 6) * 10} -140 -170`} stroke="#B8875A" strokeWidth={8} fill="none" />
    </g>
  </g>
);

export const Chery: React.FC<{ x: number; y: number; s?: number; color?: string; children?: React.ReactNode; shake?: number }> = ({ x, y, s = 1, color = "#B3242E", children, shake = 0 }) => (
  <g transform={`translate(${x + shake} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={240} ry={18} fill="rgba(0,0,0,0.22)" />
    <path d="M-230 -40 L-230 -110 Q-220 -130 -190 -134 L-130 -140 L-70 -210 Q-60 -220 -40 -220 L120 -220 Q140 -220 160 -200 L210 -140 Q240 -136 240 -110 L240 -40 Z" fill={color} />
    <path d="M-110 -146 L-58 -204 L40 -204 L40 -146 Z" fill="#BFD9EA" />
    <path d="M56 -146 L56 -204 L118 -204 Q130 -204 140 -192 L180 -146 Z" fill="#BFD9EA" />
    {children}
    <rect x={-230} y={-60} width={470} height={16} fill="rgba(0,0,0,0.2)" />
    <circle cx={-140} cy={-30} r={44} fill="#1E1E1E" />
    <circle cx={-140} cy={-30} r={20} fill="#9A9A9A" />
    <circle cx={150} cy={-30} r={44} fill="#1E1E1E" />
    <circle cx={150} cy={-30} r={20} fill="#9A9A9A" />
    <rect x={200} y={-100} width={36} height={16} rx={4} fill="#FFE08A" />
  </g>
);

export const Pickup: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={300} ry={18} fill="rgba(0,0,0,0.22)" />
    {children}
    <path d="M-290 -50 L-290 -150 L40 -150 L40 -50 Z" fill="#E9ECEF" stroke="#C3C7CC" strokeWidth={5} />
    <path d="M40 -50 L40 -230 L170 -230 L250 -150 L290 -140 L290 -50 Z" fill="#F3F5F7" stroke="#C3C7CC" strokeWidth={5} />
    <path d="M60 -150 L60 -212 L160 -212 L224 -150 Z" fill="#BFD9EA" />
    <circle cx={-190} cy={-30} r={46} fill="#1E1E1E" />
    <circle cx={-190} cy={-30} r={20} fill="#9A9A9A" />
    <circle cx={190} cy={-30} r={46} fill="#1E1E1E" />
    <circle cx={190} cy={-30} r={20} fill="#9A9A9A" />
  </g>
);

// ------------------------------------------------------------ sets
export const Sky: React.FC<{ w: number; h: number; dusk?: boolean; f?: number }> = ({ w, h, dusk, f = 0 }) => (
  <>
    <defs>
      <linearGradient id={dusk ? "skyD" : "skyA"} x1="0" y1="0" x2="0" y2="1">
        {dusk ? (
          <>
            <stop offset="0" stopColor={F.duskTop} />
            <stop offset="0.55" stopColor={F.duskMid} />
            <stop offset="1" stopColor={F.duskLow} />
          </>
        ) : (
          <>
            <stop offset="0" stopColor={F.skyTop} />
            <stop offset="1" stopColor={F.skyLow} />
          </>
        )}
      </linearGradient>
    </defs>
    <rect x={-400} y={-1400} width={w + 800} height={h + 1400} fill={dusk ? F.duskTop : F.skyTop} />
    <rect x={-400} width={w + 800} height={h} fill={`url(#${dusk ? "skyD" : "skyA"})`} />
    {[0, 1, 2, 3].map((i) => {
      const cx = ((i * 700 + f * (0.6 + i * 0.2)) % (w + 1200)) - 600;
      const cy = 300 + i * 140;
      return (
        <g key={`c${i}`} opacity={dusk ? 0.45 : 0.85}>
          <ellipse cx={cx} cy={cy} rx={150} ry={40} fill={dusk ? "#F3B6A0" : "#FFFFFF"} />
          <ellipse cx={cx + 70} cy={cy - 24} rx={90} ry={38} fill={dusk ? "#F3B6A0" : "#FFFFFF"} />
          <ellipse cx={cx - 80} cy={cy - 10} rx={80} ry={30} fill={dusk ? "#F3B6A0" : "#FFFFFF"} />
        </g>
      );
    })}
    {[0, 1, 2].map((i) => {
      const bx = ((i * 260 + f * 3.2) % (w + 800)) - 400;
      const by = 520 + i * 50 + Math.sin(f / 9 + i) * 20;
      const flap = Math.sin(f / 2 + i) * 10;
      return <path key={`b${i}`} d={`M${bx - 20} ${by - flap} Q${bx - 10} ${by - 8} ${bx} ${by} Q${bx + 10} ${by - 8} ${bx + 20} ${by - flap}`} stroke="#2B2B2B" strokeWidth={4} fill="none" />;
    })}
  </>
);

export const Mountains: React.FC<{ w: number; y: number; dusk?: boolean }> = ({ w, y, dusk }) => {
  const pts1 = Array.from({ length: 12 }).map((_, i) => `${(i / 11) * w},${y - 120 - Math.sin(i * 1.3) * 90 - random(`m${i}`) * 80}`).join(" ");
  const pts2 = Array.from({ length: 16 }).map((_, i) => `${(i / 15) * w},${y - 40 - Math.sin(i * 0.9 + 1) * 60 - random(`n${i}`) * 50}`).join(" ");
  return (
    <>
      <polygon points={`0,${y} ${pts1} ${w},${y}`} fill={dusk ? "#6E5468" : F.mountain} opacity={0.85} />
      <polygon points={`0,${y + 10} ${pts2} ${w},${y + 10}`} fill={dusk ? "#5A4254" : F.mountain2} />
      {Array.from({ length: 40 }).map((_, i) => (
        <circle key={i} cx={random(`r${i}`) * w} cy={y - random(`q${i}`) * 90} r={3 + random(`z${i}`) * 5} fill="rgba(0,0,0,0.12)" />
      ))}
    </>
  );
};

export const House: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-260} width={520} height={260} fill={F.house} />
    <rect x={120} y={-330} width={260} height={330} fill={F.house} />
    <rect x={-270} y={-276} width={540} height={18} fill={F.houseShade} />
    <rect x={110} y={-346} width={280} height={18} fill={F.houseShade} />
    {[-200, -80, 170, 290].map((wx, i) => (
      <g key={i} transform={`translate(${wx} ${i > 1 ? -250 : -200})`}>
        <rect width={70} height={90} fill={F.window} />
        {[1, 2].map((k) => (
          <line key={k} x1={k * 23} y1={0} x2={k * 23} y2={90} stroke="#555" strokeWidth={3} />
        ))}
      </g>
    ))}
    <rect x={20} y={-170} width={70} height={170} fill={F.window} />
    {Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={-240 + i * 64} y={-240} width={10} height={6} fill="#B7A98F" />
    ))}
  </g>
);

export const Curb: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => (
  <g>
    <rect x={x1} y={y} width={x2 - x1} height={34} fill={F.curb} />
    {Array.from({ length: Math.floor((x2 - x1) / 60) }).map((_, i) => (
      <line key={i} x1={x1 + i * 60} y1={y} x2={x1 + i * 60} y2={y + 34} stroke={F.curbLine} strokeWidth={3} />
    ))}
  </g>
);

export const Pallet: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-20} width={180} height={20} fill="#9C7A55" />
    <rect x={-84} y={-150} width={168} height={130} fill="#B8BDB9" />
    {[0, 1, 2, 3, 4].map((i) => (
      <line key={i} x1={-84} y1={-140 + i * 26} x2={84} y2={-140 + i * 26} stroke="#9EA39F" strokeWidth={3} />
    ))}
    <rect x={-88} y={-156} width={176} height={140} fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.6)" strokeWidth={3} />
  </g>
);

export const SandPile: React.FC<{ x: number; y: number; s?: number; shovel?: boolean }> = ({ x, y, s = 1, shovel = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-200 0 Q-120 -150 0 -170 Q120 -150 200 0 Z" fill={F.sand} />
    <path d="M-120 -60 Q-40 -120 40 -110" stroke="#B5885A" strokeWidth={6} fill="none" />
    {shovel && (
      <g transform="translate(60 -150) rotate(20)">
        <rect x={-6} y={-200} width={12} height={200} fill="#8A6A44" />
        <path d="M-26 0 L26 0 L20 50 L-20 50 Z" fill="#6E747A" />
      </g>
    )}
  </g>
);

export const Sapling: React.FC<{ x: number; y: number; s?: number; f: number; gone?: boolean; label?: string }> = ({ x, y, s = 1, f, gone, label }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={2} rx={30} ry={8} fill="#5C3E28" />
    <rect x={-3} y={gone ? -16 : -80} width={6} height={gone ? 16 : 80} fill="#6B4A2B" />
    {!gone &&
      [[-16, -84], [14, -92], [0, -108], [-10, -70], [18, -70]].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx} cy={cy + Math.sin(f / 15 + i) * 2} rx={16} ry={9} fill={i % 2 ? "#4E9A3A" : "#69B54C"} transform={`rotate(${i * 30} ${cx} ${cy})`} />
      ))}
    {label && (
      <text x={0} y={34} textAnchor="middle" fontSize={22} fontWeight={700} fill="#fff" stroke="#3B2A1A" strokeWidth={4} paintOrder="stroke">
        {label}
      </text>
    )}
  </g>
);

export const Rug: React.FC<{ x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 520, h = 200 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={F.rug} />
    <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} fill="none" stroke="#E6C27A" strokeWidth={6} />
    <path d={`M0 ${-h / 2 + 34} L${w / 6} 0 L0 ${h / 2 - 34} L${-w / 6} 0 Z`} fill="#1F2C5A" />
    <path d={`M0 ${-h / 2 + 50} L${w / 10} 0 L0 ${h / 2 - 50} L${-w / 10} 0 Z`} fill="#E6C27A" />
  </g>
);

export const Dallah: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 0 Q-40 -50 -20 -70 L20 -70 Q40 -50 30 0 Z" fill="#D4AF37" />
    <path d="M-20 -70 Q0 -110 20 -70" fill="#C49A2C" />
    <path d="M28 -50 Q70 -60 76 -96" stroke="#D4AF37" strokeWidth={8} fill="none" />
  </g>
);
