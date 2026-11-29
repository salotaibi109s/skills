import React from "react";

export type StickVariant = "fahim" | "nouri" | "zeko" | "lulu";
export type StickExpr = "happy" | "think" | "shock" | "laugh";
type Limb = [number, number]; // [upper angle, lower angle] in degrees, 0 = down, 90 = right, -90 = left, 180 = up

const rad = (d: number) => (d * Math.PI) / 180;
const seg = (o: [number, number], a: number, l: number): [number, number] => [o[0] + Math.sin(rad(a)) * l, o[1] + Math.cos(rad(a)) * l];

export type StickProps = {
  x: number;
  y: number;
  s?: number;
  variant: StickVariant;
  expr?: StickExpr;
  armL?: Limb;
  armR?: Limb;
  legL?: Limb;
  legR?: Limb;
  blink?: number;
  glow?: number;
  talk?: number;
  ink?: string;
  lean?: number;
  flip?: boolean;
  sq?: number;
  noLegR?: boolean;
  legRLen?: number;
  specs?: "none" | "cracked" | "new" | "wear";
};

/** Bold black stick hero (feet at x,y). One accent colour per variant. */
export const StickHero: React.FC<StickProps> = ({ x, y, s = 1, variant, expr = "happy", armL = [-25, -10], armR = [25, 10], legL = [-12, -4], legR = [12, 4], blink = 0, glow = 0, talk = 0, ink = "#111", lean = 0, flip = false, sq = 1, noLegR = false, legRLen = 1, specs }) => {
  const W = 14;
  const hip: [number, number] = [0, -190];
  const sh: [number, number] = [0, -360];
  const head: [number, number] = [0, -455];
  const r = 82;
  const limb = (o: [number, number], a: Limb, l1: number, l2: number) => {
    const e = seg(o, a[0], l1);
    const h = seg(e, a[1], l2);
    return { e, h, d: `M${o[0]} ${o[1]} L${e[0]} ${e[1]} L${h[0]} ${h[1]}` };
  };
  const aL = limb(sh, armL, 95, 90);
  const aR = limb(sh, armR, 95, 90);
  const lL = limb(hip, legL, 100, 95);
  const lR = limb(hip, legR, 100 * legRLen, 95 * legRLen);
  const accent = variant === "fahim" ? "#FFC83D" : variant === "nouri" ? "#FFD23F" : variant === "lulu" ? "#A66CFF" : "#FF6B3D";
  const eyesY = head[1] - 6;
  const eyeOpen = expr !== "laugh" && blink < 0.5;
  const face = (
    <g>
      {eyeOpen ? (
        <>
          <ellipse cx={-28} cy={eyesY} rx={expr === "shock" ? 14 : 11} ry={expr === "shock" ? 18 : 15} fill={ink} />
          <ellipse cx={28} cy={eyesY} rx={expr === "shock" ? 14 : 11} ry={expr === "shock" ? 18 : 15} fill={ink} />
          <circle cx={-24} cy={eyesY - 6} r={4} fill="#fff" />
          <circle cx={32} cy={eyesY - 6} r={4} fill="#fff" />
        </>
      ) : (
        <>
          <path d={`M-40 ${eyesY} q12 -14 24 0`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M16 ${eyesY} q12 -14 24 0`} stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />
        </>
      )}
      {expr === "think" && <path d={`M-46 ${eyesY - 34} l30 8 M16 ${eyesY - 26} l30 -8`} stroke={ink} strokeWidth={7} strokeLinecap="round" />}
      {expr === "shock" || talk > 0.2 ? (
        <ellipse cx={0} cy={head[1] + 40} rx={expr === "shock" ? 16 : 20} ry={expr === "shock" ? 20 : 6 + talk * 16} fill={ink} />
      ) : expr === "think" ? (
        <path d={`M-14 ${head[1] + 42} h28`} stroke={ink} strokeWidth={7} strokeLinecap="round" />
      ) : (
        <path d={`M-30 ${head[1] + 30} q30 ${expr === "laugh" ? 44 : 30} 60 0 ${expr === "laugh" ? "Z" : ""}`} stroke={ink} strokeWidth={7} fill={expr === "laugh" ? ink : "none"} strokeLinecap="round" />
      )}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s * sq}) rotate(${lean} 0 -190)`}>
      <ellipse cx={0} cy={4} rx={90} ry={12} fill="#000" opacity={0.08} />
      {/* back props */}
      {variant === "zeko" && <rect x={-70} y={-345} width={58} height={110} rx={14} fill={accent} stroke={ink} strokeWidth={6} />}
      <g stroke={ink} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={lL.d} />
        {!noLegR && <path d={lR.d} />}
        <path d={`M${hip[0]} ${hip[1]} L${sh[0]} ${sh[1] - 20}`} />
        <path d={aL.d} />
        <path d={aR.d} />
      </g>
      {(noLegR ? [lL.h] : [lL.h, lR.h]).map((p, i) => (
        <ellipse key={i} cx={p[0] + (i ? 10 : -10)} cy={p[1]} rx={20} ry={9} fill={ink} />
      ))}
      {[aL.h, aR.h].map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={13} fill={ink} />
      ))}
      {variant === "lulu" && <path d="M0 -300 L-70 -180 H70Z" fill={accent} stroke={ink} strokeWidth={8} strokeLinejoin="round" />}
      {variant === "fahim" && <path d="M-34 -378 l34 16 l34 -16 v32 l-34 -16 l-34 16Z" fill={accent} stroke={ink} strokeWidth={5} strokeLinejoin="round" />}
      {variant === "nouri" ? (
        <g>
          {glow > 0 && <circle cx={head[0]} cy={head[1] - 10} r={150} fill={accent} opacity={0.35 * glow} />}
          <path d={`M-44 ${head[1] + 62} q-48 -40 -48 -92 a92 92 0 1 1 184 0 q0 52 -48 92Z`} fill={glow > 0 ? "#FFF6C8" : "#fff"} stroke={ink} strokeWidth={9} />
          <rect x={-42} y={head[1] + 60} width={84} height={40} rx={8} fill="#9AA6B2" stroke={ink} strokeWidth={7} />
          <path d={`M-42 ${head[1] + 74} h84 M-42 ${head[1] + 88} h84`} stroke={ink} strokeWidth={4} />
          <g transform="translate(0 -14)">{face}</g>
        </g>
      ) : (
        <g>
          <circle cx={head[0]} cy={head[1]} r={r} fill="#fff" stroke={ink} strokeWidth={9} />
          {face}
        </g>
      )}
      {variant === "fahim" && <path d={`M-6 ${head[1] - r + 2} q-6 -46 30 -54 q34 -6 34 24 q0 20 -22 26`} stroke={ink} strokeWidth={10} fill="none" strokeLinecap="round" />}
      {((variant === "fahim" && specs !== "none") || specs === "wear") && (
        <g stroke={specs === "new" ? "#7B3FE4" : ink} strokeWidth={specs === "new" ? 9 : 7} fill={specs === "new" ? "rgba(166,108,255,0.18)" : "rgba(255,255,255,0.15)"}>
          <rect x={-62} y={eyesY - 26} width={54} height={46} rx={specs === "new" ? 23 : 14} />
          <rect x={8} y={eyesY - 26} width={54} height={46} rx={specs === "new" ? 23 : 14} />
          <path d={`M-8 ${eyesY - 6} h16`} />
          {specs === "cracked" && <path d={`M-50 ${eyesY - 20} l14 14 l-8 10 l16 14 M20 ${eyesY + 16} l14 -16 l10 6 l12 -18`} stroke={ink} strokeWidth={4} fill="none" />}
          {specs === "new" && <path d={`M62 ${eyesY - 14} l20 -16`} stroke="#7B3FE4" strokeWidth={6} />}
        </g>
      )}
      {variant === "lulu" && (
        <g>
          <path d={`M-58 ${head[1] - 40} q-80 -10 -96 60 q-10 50 20 80 q-10 -60 30 -90Z`} fill={ink} />
          <path d={`M-66 ${head[1] - 70} l-40 -26 v52Z M-66 ${head[1] - 70} l40 -26 v52Z`} fill={accent} stroke={ink} strokeWidth={5} strokeLinejoin="round" transform="rotate(-20 -66 -525)" />
          <circle cx={-66} cy={head[1] - 70} r={10} fill={accent} stroke={ink} strokeWidth={5} />
        </g>
      )}
      {variant === "zeko" && (
        <g>
          <path d={`M-80 ${head[1] - 26} q80 -110 160 0Z`} fill={accent} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M-80 ${head[1] - 26} l-60 14 q-4 -22 30 -30Z`} fill={accent} stroke={ink} strokeWidth={7} strokeLinejoin="round" />
          <circle cx={0} cy={head[1] - 82} r={9} fill={ink} />
        </g>
      )}
    </g>
  );
};

/** Run-cycle limb angles (t = phase in radians, k = intensity 0..1). Figure runs to the right; use flip to run left. */
export const runPose = (t: number, k = 1) => {
  const sw = Math.sin(t) * 45 * k;
  const sw2 = Math.sin(t + Math.PI) * 45 * k;
  return {
    legL: [sw, sw - 10 - Math.max(0, -Math.sin(t)) * 70 * k] as [number, number],
    legR: [sw2, sw2 - 10 - Math.max(0, Math.sin(t)) * 70 * k] as [number, number],
    armL: [-sw2 * 1.1, -sw2 * 1.1 + 70 * k] as [number, number],
    armR: [-sw * 1.1, -sw * 1.1 + 70 * k] as [number, number],
    lean: 14 * k,
    bob: Math.abs(Math.sin(t)) * 18 * k,
  };
};
