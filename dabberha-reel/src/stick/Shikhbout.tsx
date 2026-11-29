import React from "react";

/** Deterministic pseudo-random in [0,1). */
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** «شخبوط»: a ball of messy scribble strokes with googly eyes. Lines "boil" every 3 frames. */
export const Shikhbout: React.FC<{ x: number; y: number; s: number; f: number; mood?: "angry" | "silly" | "sneeze"; look?: number }> = ({ x, y, s, f, mood = "angry", look = -1 }) => {
  const seed = Math.floor(f / 3);
  const loops = Array.from({ length: 9 }).map((_, i) => {
    const pts = Array.from({ length: 7 }).map((__, j) => {
      const a = rnd(seed * 31 + i * 7 + j) * Math.PI * 2;
      const r = 70 + rnd(seed * 17 + i * 13 + j * 3) * 120;
      return [Math.cos(a) * r, Math.sin(a) * r * 0.9];
    });
    let d = `M${pts[0][0].toFixed(0)} ${pts[0][1].toFixed(0)}`;
    for (let j = 1; j < pts.length; j++) {
      const c = pts[j - 1];
      const p = pts[j];
      d += ` Q${(c[0] + p[0] * 0.2).toFixed(0)} ${(c[1] - 60).toFixed(0)} ${p[0].toFixed(0)} ${p[1].toFixed(0)}`;
    }
    return d;
  });
  const bob = Math.sin(f / 5) * 8;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      <ellipse cx={0} cy={210} rx={170} ry={22} fill="#000" opacity={0.12} />
      {loops.map((d, i) => (
        <path key={i} d={d} stroke="#151515" strokeWidth={i % 3 === 0 ? 14 : 9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      ))}
      {/* little scribble legs */}
      {[-60, 60].map((lx, i) => (
        <path key={i} d={`M${lx} 150 q${10 + Math.sin(f / 3 + i) * 20} 30 ${lx > 0 ? 10 : -10} 60`} stroke="#151515" strokeWidth={12} fill="none" strokeLinecap="round" />
      ))}
      {/* eyes */}
      {[-48, 48].map((ex, i) => (
        <g key={i}>
          <circle cx={ex} cy={-30} r={mood === "sneeze" ? 10 : 40} fill="#fff" stroke="#151515" strokeWidth={8} />
          {mood !== "sneeze" && <circle cx={ex + look * 14} cy={-24 + (i ? 4 : -2)} r={16} fill="#151515" />}
          {mood === "angry" && <path d={`M${ex - 40} ${-86 + (i ? -14 : 14)} L${ex + 40} ${-86 + (i ? 14 : -14)}`} stroke="#151515" strokeWidth={12} strokeLinecap="round" />}
        </g>
      ))}
      {mood === "angry" && <path d="M-60 50 l20 -16 l20 16 l20 -16 l20 16 l20 -16 l20 16" stroke="#151515" strokeWidth={10} fill="#fff" strokeLinejoin="round" />}
      {mood === "silly" && <path d="M-50 40 q50 50 100 0" stroke="#151515" strokeWidth={10} fill="none" strokeLinecap="round" />}
      {mood === "sneeze" && <ellipse cx={0} cy={50} rx={36} ry={28} fill="#151515" />}
    </g>
  );
};
