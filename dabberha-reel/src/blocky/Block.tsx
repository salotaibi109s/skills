import React from "react";

/* ------------------------------------------------------------------ projection
 * Oblique "game camera": x → right, y → depth (away from viewer, goes up-right on screen), z → up.
 */
export const DX = 0.55;
export const DY = 0.42;
export const P = (x: number, y: number, z: number): [number, number] => [x + y * DX, -z - y * DY];
const pts = (a: [number, number][]) => a.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** A box in world space (x,y,z = near-bottom-left corner). Draws front, right side and top faces. */
export const Box: React.FC<{ x: number; y: number; z: number; w: number; d: number; h: number; c: string; stroke?: string; top?: React.ReactNode; glow?: number }> = ({ x, y, z, w, d, h, c, stroke = "#1B1B2A", top, glow = 0 }) => {
  const f = [P(x, y, z), P(x + w, y, z), P(x + w, y, z + h), P(x, y, z + h)];
  const s = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
  const t = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
  return (
    <g>
      <polygon points={pts(f)} fill={shade(c, 0.78)} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts(s)} fill={shade(c, 0.6)} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={pts(t)} fill={glow > 0 ? shade(c, 1 + glow * 0.25) : c} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
      {top}
    </g>
  );
};

/* ------------------------------------------------------------------ keyboard world */

const ROWS = ["ض ص ث ق ف غ ع ه خ ح ج", "ش س ي ب ل ا ت ن م ك ط", "ئ ء ؤ ر لا ى ة و ز ظ د"];
export const KEY = 150;
export const GAP = 22;

/** Key centre (top face) in world space. */
export const keyPos = (row: number, col: number, z = 0): [number, number, number] => [col * (KEY + GAP) + row * 40 + KEY / 2, (2 - row) * (KEY + GAP) + KEY / 2 + 200, z];

/** Giant keyboard: 3 letter rows + space bar. `pressed` maps "row,col" → 0..1 press depth. */
export const Keyboard: React.FC<{ pressed?: Record<string, number>; crumble?: number }> = ({ pressed = {}, crumble = 0 }) => {
  const keys: React.ReactNode[] = [];
  const rows = [0, 1, 2];
  // space bar row (front, y=0)
  keys.push(<Box key="base" x={-80} y={-40} z={-60} w={11 * (KEY + GAP) + 260} d={4 * (KEY + GAP) + 140} h={60} c="#3A3F55" />);
  for (const r of rows) {
    const letters = ROWS[r].split(" ");
    letters.forEach((ch, c) => {
      const [cx, cy] = keyPos(r, c);
      const pr = pressed[`${r},${c}`] ?? 0;
      const fall = crumble > 0 ? Math.max(0, crumble - ((c * 7 + r * 3) % 10) / 10) * 900 : 0;
      const h = 70 - pr * 40;
      const [tx, ty] = P(cx, cy, h - fall);
      keys.push(
        <Box key={`${r}-${c}`} x={cx - KEY / 2} y={cy - KEY / 2} z={-fall} w={KEY} d={KEY} h={h} c={pr > 0 ? "#FFE14D" : "#F4F6FB"} glow={pr}
          top={<text x={tx} y={ty + 14} textAnchor="middle" fontFamily="Baloo Bhaijaan 2, sans-serif" fontWeight={800} fontSize={66} fill="#1B1B2A">{ch}</text>} />
      );
    });
  }
  keys.push(<Box key="space" x={300} y={30} z={0} w={1100} d={KEY} h={70} c="#F4F6FB" />);
  return <g>{keys}</g>;
};

/* ------------------------------------------------------------------ block characters */

export type BlockWho = "joanna" | "faisal" | "dad" | "stranger";
export type BlockFace = "happy" | "shock" | "grin" | "worry" | "laugh";
const COL: Record<BlockWho, { skin: string; hair: string; top: string; bottom: string; shoes: string; h: number }> = {
  joanna: { skin: "#F2CBA6", hair: "#6B3E22", top: "#FFFFFF", bottom: "#4F8FD6", shoes: "#222", h: 1 },
  faisal: { skin: "#E8B48A", hair: "#151010", top: "#F6F6F1", bottom: "#F6F6F1", shoes: "#6B4523", h: 0.88 },
  dad: { skin: "#E3A97E", hair: "#1A1A1A", top: "#F6F6F1", bottom: "#F6F6F1", shoes: "#3A2A20", h: 1.3 },
  stranger: { skin: "#C9CBD8", hair: "#2B2B3A", top: "#2B2B3A", bottom: "#1E1E2A", shoes: "#111", h: 1.12 },
};

/** Flat rectangle limb pivoting at its top centre. */
const Limb: React.FC<{ x: number; y: number; w: number; l: number; a: number; c: string }> = ({ x, y, w, l, a, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={-w / 2} y={0} width={w} height={l} rx={6} fill={c} stroke="#1B1B2A" strokeWidth={4} />
    <rect x={w / 2 - 8} y={4} width={6} height={l - 8} fill="#000" opacity={0.12} />
  </g>
);

export type BlockKidProps = {
  x: number;
  y: number;
  s?: number;
  who: BlockWho;
  face?: BlockFace;
  flip?: boolean;
  run?: number; // phase (radians) — undefined = standing
  runK?: number;
  jump?: number; // 0..1 tuck
  armUp?: number; // 0..1 both arms up
  point?: number; // right arm forward 0..1
  talk?: number;
  lean?: number;
  glitch?: number;
  hat?: number; // Faisal's gold hat 0..1
  back?: boolean; // seen from behind (chase camera)
};

/** Blocky kid seen in 3/4 view. Feet at (x,y). Unit height ≈ 300px × s × who.h. */
export const BlockKid: React.FC<BlockKidProps> = ({ x, y, s = 1, who, face = "happy", flip, run, runK = 1, jump = 0, armUp = 0, point = 0, talk = 0, lean = 0, glitch = 0, hat = 0, back = false }) => {
  const c = COL[who];
  const k = s * c.h;
  const sw = run !== undefined ? Math.sin(run) * 55 * runK : 0;
  const bob = run !== undefined ? Math.abs(Math.sin(run)) * 10 * runK : 0;
  const legA = jump > 0 ? -50 * jump : sw;
  const legB = jump > 0 ? 40 * jump : -sw;
  const armA = armUp > 0 ? 160 * armUp : point > 0 ? -90 * point : -sw * 1.1;
  const armB = armUp > 0 ? -160 * armUp : sw * 1.1;
  const robe = who === "faisal" || who === "dad";
  const gx = glitch > 0 ? (Math.random() - 0.5) * 0 : 0;
  return (
    <g transform={`translate(${x + gx} ${y - bob}) scale(${flip ? -k : k} ${k}) rotate(${lean} 0 -120)`}>
      <ellipse cx={0} cy={bob / k + 4} rx={70} ry={14} fill="#000" opacity={0.18} />
      {/* back arm */}
      <Limb x={-34} y={-196} w={26} l={88} a={armB} c={who === "joanna" ? c.top : c.top} />
      {/* legs */}
      {robe ? (
        <>
          <Limb x={-14} y={-60} w={24} l={58} a={legA * 0.6} c={c.skin} />
          <Limb x={14} y={-60} w={24} l={58} a={legB * 0.6} c={c.skin} />
          <rect x={-42} y={-200} width={84} height={160 + (who === "dad" ? 0 : 0)} rx={8} fill={c.top} stroke="#1B1B2A" strokeWidth={4} />
          <rect x={30} y={-196} width={10} height={150} fill="#000" opacity={0.08} />
          <path d="M0 -196 v60" stroke="#C9CED8" strokeWidth={4} />
        </>
      ) : (
        <>
          <Limb x={-16} y={-96} w={28} l={92} a={legA} c={who === "joanna" ? "#FFFFFF" : c.bottom} />
          <Limb x={16} y={-96} w={28} l={92} a={legB} c={who === "joanna" ? "#FFFFFF" : c.bottom} />
          <rect x={-40} y={-206} width={80} height={who === "joanna" ? 70 : 112} rx={8} fill={c.top} stroke="#1B1B2A" strokeWidth={4} />
          {who === "joanna" && <path d="M-44 -150 h88 l10 66 h-108Z" fill={c.bottom} stroke="#1B1B2A" strokeWidth={4} strokeLinejoin="round" />}
          {who === "stranger" && <path d="M-40 -206 q40 30 80 0" stroke="#55557A" strokeWidth={6} fill="none" />}
        </>
      )}
      {/* front arm */}
      <Limb x={34} y={-196} w={26} l={88} a={armA} c={c.top} />
      {/* head cube (front face + top + side) */}
      <g transform="translate(0 -300)">
        <rect x={-55} y={-10} width={110} height={104} rx={10} fill={c.skin} stroke="#1B1B2A" strokeWidth={5} />
        <polygon points="55,-6 76,-22 76,80 55,94" fill={shadeHex(c.skin, 0.75)} stroke="#1B1B2A" strokeWidth={4} strokeLinejoin="round" />
        {/* hair */}
        {who === "stranger" ? (
          <path d="M-64 30 v-44 q0 -30 30 -30 h70 q30 0 40 20 v60 l-22 14 v-52 h-96 v32Z" fill={c.hair} stroke="#1B1B2A" strokeWidth={4} />
        ) : (
          <>
            <path d="M-58 22 v-30 q0 -10 10 -10 h106 v24 l20 -14 v-14 l-20 0 v-4 l-106 0Z" fill={c.hair} stroke="#1B1B2A" strokeWidth={4} strokeLinejoin="round" />
            <polygon points="-58,-18 -37,-34 79,-34 58,-18" fill={shadeHex(c.hair, 1.25)} stroke="#1B1B2A" strokeWidth={4} strokeLinejoin="round" />
          </>
        )}
        {who === "joanna" && (
          <>
            <rect x={-78} y={-4} width={26} height={70} rx={8} fill={c.hair} stroke="#1B1B2A" strokeWidth={4} />
            <rect x={-62} y={-30} width={26} height={20} rx={5} fill="#FF6FA8" stroke="#1B1B2A" strokeWidth={3} />
          </>
        )}
        {who === "dad" && <path d="M-55 54 h110 v20 q0 22 -22 22 h-66 q-22 0 -22 -22Z" fill={c.hair} stroke="#1B1B2A" strokeWidth={4} />}
        {/* face */}
        {face === "laugh" ? (
          <>
            <path d="M-34 32 q10 -12 20 0 M14 32 q10 -12 20 0" stroke="#1B1B2A" strokeWidth={6} fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x={-32} y={face === "shock" ? 16 : 22} width={14} height={face === "shock" ? 24 : 18} rx={4} fill="#1B1B2A" />
            <rect x={18} y={face === "shock" ? 16 : 22} width={14} height={face === "shock" ? 24 : 18} rx={4} fill="#1B1B2A" />
          </>
        )}
        {face === "worry" && <path d="M-38 10 l20 6 M38 10 l-20 6" stroke="#1B1B2A" strokeWidth={5} strokeLinecap="round" />}
        {face === "shock" || talk > 0.25 ? (
          <rect x={-12} y={56} width={24} height={face === "shock" ? 24 : 8 + talk * 16} rx={6} fill="#1B1B2A" />
        ) : face === "grin" ? (
          <path d="M-36 54 h72 q-4 22 -36 24 q-32 -2 -36 -24Z" fill="#fff" stroke="#1B1B2A" strokeWidth={4} />
        ) : face === "worry" ? (
          <path d="M-16 68 q16 -10 32 0" stroke="#1B1B2A" strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <path d={`M-22 56 q22 ${face === "laugh" ? 26 : 18} 44 0`} stroke="#1B1B2A" strokeWidth={5} fill={face === "laugh" ? "#1B1B2A" : "none"} strokeLinecap="round" />
        )}
        {who === "joanna" && (
          <g stroke="#E8417A" strokeWidth={6} fill="rgba(255,255,255,0.2)">
            <rect x={-44} y={12} width={36} height={32} rx={6} />
            <rect x={8} y={12} width={36} height={32} rx={6} />
            <path d="M-8 26 h16" />
          </g>
        )}
        {back && (
          <g>
            <rect x={-57} y={-12} width={114} height={108} rx={10} fill={c.hair} stroke="#1B1B2A" strokeWidth={5} />
            {who === "joanna" && <rect x={-16} y={60} width={32} height={74} rx={10} fill={c.hair} stroke="#1B1B2A" strokeWidth={4} />}
            {who === "joanna" && <rect x={-20} y={50} width={40} height={18} rx={5} fill="#FF6FA8" stroke="#1B1B2A" strokeWidth={3} />}
            <rect x={-57} y={78} width={114} height={18} fill={c.skin} stroke="#1B1B2A" strokeWidth={4} />
          </g>
        )}
        {hat > 0 && (
          <g opacity={hat} transform={`translate(0 ${-(1 - hat) * 40})`}>
            <rect x={-46} y={-80} width={92} height={50} rx={6} fill="#FFC83D" stroke="#1B1B2A" strokeWidth={4} />
            <rect x={-66} y={-34} width={132} height={14} rx={5} fill="#FFC83D" stroke="#1B1B2A" strokeWidth={4} />
            <rect x={-46} y={-48} width={92} height={10} fill="#E8414B" />
          </g>
        )}
      </g>
      {glitch > 0 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={-70 + ((i * 37) % 120)} y={-420 + i * 70} width={40 + (i % 3) * 30} height={18} fill={i % 2 ? "#5CF2FF" : "#FF4D6D"} opacity={glitch * 0.8} />
        ))}
    </g>
  );
};

function shadeHex(hex: string, k: number) {
  return shade(hex, k);
}
