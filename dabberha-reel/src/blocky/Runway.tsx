import React from "react";
import { FONT } from "../room404/kit";

/* Perspective "chase camera" for the giant-keyboard runway.
 * World: x = lateral, y = forward (distance down the track), z = up. Units ≈ one key = 1. */
export type Camera = { x: number; y: number; z: number; f: number; hx: number; hy: number; tilt: number };
export const cam0: Camera = { x: 0, y: -3.2, z: 2.1, f: 900, hx: 540, hy: 700, tilt: 0.3 };

/** Project a world point; returns null when behind the camera. */
export const proj = (c: Camera, x: number, y: number, z: number): [number, number] | null => {
  const dy = y - c.y;
  const dz = z - c.z;
  // pitch the camera down by `tilt`
  const yy = dy * Math.cos(c.tilt) - dz * Math.sin(c.tilt);
  const zz = dy * Math.sin(c.tilt) + dz * Math.cos(c.tilt);
  if (yy < 0.15) return null;
  return [c.hx + (c.f * (x - c.x)) / yy, c.hy - (c.f * zz) / yy];
};
const pp = (a: ([number, number] | null)[]) => (a.some((p) => !p) ? null : a.map((p) => `${p![0].toFixed(1)},${p![1].toFixed(1)}`).join(" "));

const COLS = ["#5AB8FF", "#6BD38A", "#FFB347", "#B68CFF", "#FF7FB0"];
const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
const darken = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
};

export const keyAt = (row: number, col: number) => ({ x: (col - 2) * 1.12, y: row * 1.12 });

/** The keyboard track from row r0 to r1 (5 keys wide). `pressed(row,col)` → 0..1. */
export const Runway: React.FC<{ c: Camera; r0: number; r1: number; pressed?: (r: number, col: number) => number; hole?: (r: number, col: number) => boolean; fallen?: (r: number, col: number) => number; f?: number }> = ({ c, r0, r1, pressed = () => 0, hole = () => false, fallen = () => 0, f = 0 }) => {
  const out: React.ReactNode[] = [];
  const W = 0.47;
  // base slab
  const base = pp([proj(c, -3, Math.max(r0 - 1, c.y + 0.3), 0), proj(c, 3, Math.max(r0 - 1, c.y + 0.3), 0), proj(c, 3, r1 * 1.12 + 1, 0), proj(c, -3, r1 * 1.12 + 1, 0)]);
  if (base) out.push(<polygon key="base" points={base} fill="#FF5A1F" />);
  if (base) out.push(<polygon key="base2" points={base} fill="#FFC43D" opacity={0.25 + 0.15 * Math.sin(f / 4)} />);
  for (let r = r1; r >= r0; r--) {
    const order = [0, 4, 1, 3, 2];
    for (const col of order) {
      const { x, y } = keyAt(r, col);
      if (y - c.y < 0.6) continue;
      if (hole(r, col)) continue;
      const fl = fallen(r, col);
      if (fl >= 1) continue;
      const pr = pressed(r, col);
      const h = 0.42 - pr * 0.22 - fl * 3;
      const color = pr > 0 ? "#FFE14D" : COLS[col];
      const top = pp([proj(c, x - W, y - W, h), proj(c, x + W, y - W, h), proj(c, x + W, y + W, h), proj(c, x - W, y + W, h)]);
      const front = pp([proj(c, x - W, y - W, 0), proj(c, x + W, y - W, 0), proj(c, x + W, y - W, h), proj(c, x - W, y - W, h)]);
      const sideX = x > c.x ? x - W : x + W;
      const side = pp([proj(c, sideX, y - W, 0), proj(c, sideX, y + W, 0), proj(c, sideX, y + W, h), proj(c, sideX, y - W, h)]);
      const ctr = proj(c, x, y, h);
      const sc = ctr ? c.f / Math.max(0.2, y - c.y) : 0;
      out.push(
        <g key={`${r}-${col}`}>
          {side && Math.abs(x - c.x) > 0.3 && <polygon points={side} fill={darken(color, 0.62)} stroke="#1B1B2A" strokeWidth={2} />}
          {front && <polygon points={front} fill={darken(color, 0.78)} stroke="#1B1B2A" strokeWidth={2} />}
          {top && <polygon points={top} fill={color} stroke="#1B1B2A" strokeWidth={2} />}
          {pr > 0 && top && <polygon points={top} fill="#FFFFFF" opacity={pr * 0.35} />}
          {ctr && sc > 18 && (
            <text x={ctr[0]} y={ctr[1] + sc * 0.12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={sc * 0.42} fill="#1B1B2A">
              {LETTERS[(r * 7 + col * 3) % LETTERS.length]}
            </text>
          )}
        </g>
      );
    }
  }
  return <g>{out}</g>;
};

/** Glowing trail on the key tops from (x, y0) to (x, y1). */
export const Trail: React.FC<{ c: Camera; x: number; y0: number; y1: number; w?: number }> = ({ c, x, y0, y1, w = 0.32 }) => {
  const q = pp([proj(c, x - w, Math.max(y0, c.y + 0.4), 0.43), proj(c, x + w, Math.max(y0, c.y + 0.4), 0.43), proj(c, x + w * 0.4, y1, 0.43), proj(c, x - w * 0.4, y1, 0.43)]);
  return q ? (
    <g>
      <polygon points={q} fill="#FFFFFF" opacity={0.9} />
      <polygon points={q} fill="#FFE14D" opacity={0.25} />
    </g>
  ) : null;
};

/** Sky with floating blocks and a finish gate far ahead. */
export const Sky: React.FC<{ f: number; c: Camera }> = ({ f, c }) => (
  <g>
    <defs>
      <linearGradient id="rwSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="#6A5BFF" />
        <stop offset="45%" stopColor="#8FD3FF" />
        <stop offset="100%" stopColor="#E9F7FF" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#rwSky)" />
    {Array.from({ length: 10 }).map((_, i) => {
      const x = (i % 2 ? 1 : -1) * (5 + (i % 4) * 2.2);
      const y = c.y + 10 + ((i * 7.3 - c.y * 0.15) % 60 + 60) % 60;
      const z = 2 + (i % 3) * 2.5 + Math.sin(f / 20 + i) * 0.4;
      const p = proj(c, x, y, z);
      if (!p) return null;
      const s = c.f / (y - c.y);
      return <rect key={i} x={p[0] - s * 0.6} y={p[1] - s * 0.6} width={s * 1.2} height={s * 1.2} rx={s * 0.15} fill={["#FFB347", "#6BD38A", "#FF7FB0", "#5AB8FF"][i % 4]} stroke="#1B1B2A" strokeWidth={3} transform={`rotate(${f * 0.5 + i * 30} ${p[0]} ${p[1]})`} />;
    })}
  </g>
);

/** Speed streaks radiating from the vanishing point. */
export const Streaks: React.FC<{ f: number; c: Camera; o?: number }> = ({ f, c, o = 0.5 }) => (
  <g opacity={o}>
    {Array.from({ length: 22 }).map((_, i) => {
      const a = (i / 22) * Math.PI * 2;
      const r0 = 380 + ((f * 60 + i * 97) % 500);
      return <line key={i} x1={c.hx + Math.cos(a) * r0} y1={c.hy + Math.sin(a) * r0 * 0.9} x2={c.hx + Math.cos(a) * (r0 + 180)} y2={c.hy + Math.sin(a) * (r0 + 180) * 0.9} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);
