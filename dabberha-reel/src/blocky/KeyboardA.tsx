import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, spring, staticFile } from "remotion";
import data from "../data/kb1-timeline.json";
import mouthData from "../data/kb1-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { BlockKid, type BlockKidProps } from "./Block";
import { cam0, type Camera, proj, Runway, Sky, Streaks, Trail } from "./Runway";

const T = data as TimelineData;
const { line, at, endOf, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "kb1");
const S = (id: string) => line(id).from;
const INK = "#1B1B2A";
const KEYH = 0.43;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {children}
  </svg>
);

/** A block kid standing on the runway at world (x, y), lifted by z. */
const OnTrack: React.FC<Omit<BlockKidProps, "x" | "y" | "s"> & { c: Camera; wx: number; wy: number; wz?: number; k?: number }> = ({ c, wx, wy, wz = 0, k = 1, ...p }) => {
  const pt = proj(c, wx, wy, KEYH + wz);
  if (!pt) return null;
  const sc = c.f / Math.max(0.3, wy - c.y);
  return <BlockKid x={pt[0]} y={pt[1]} s={(sc / 210) * k} {...p} />;
};

const Pop: React.FC<{ text: string; k: number; top?: number; color?: string }> = ({ text, k, top = 300, color = "#FFE14D" }) =>
  k <= 0 ? null : (
    <div dir="rtl" style={{ position: "absolute", top: top - k * 60, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 104, color, opacity: k < 0.85 ? 1 : (1 - k) / 0.15, transform: `scale(${0.6 + Math.min(1, k * 3) * 0.45}) rotate(-4deg)`, textShadow: `0 8px 0 ${INK}, 5px 5px 0 ${INK}, -5px -5px 0 ${INK}, 5px -5px 0 ${INK}, -5px 5px 0 ${INK}` }}>
      {text}
    </div>
  );

const Hud: React.FC<{ dots: number; blink?: boolean; f: number; danger?: boolean }> = ({ dots, blink, f, danger }) => (
  <div dir="rtl" style={{ position: "absolute", bottom: 120, left: 110, right: 110, padding: "18px 30px", borderRadius: 30, background: "rgba(27,27,42,0.88)", border: `6px solid ${danger ? "#FF4D6D" : "#FFE14D"}`, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT, fontWeight: 800 }}>
    <span style={{ color: "#fff", fontSize: 50 }}>كلمة السر:</span>
    <span style={{ color: "#FFE14D", fontSize: 66, letterSpacing: 14 }}>
      {"•".repeat(dots)}
      <span style={{ opacity: blink && Math.floor(f / 6) % 2 ? 0.2 : 1, color: "#FF4D6D" }}>{blink ? "•" : ""}</span>
    </span>
  </div>
);

/** Floating platform + stranger + "free gems" billboard ahead on the track. */
const StrangerAhead: React.FC<{ c: Camera; wy: number; f: number; talk: number; glitch?: number }> = ({ c, wy, f, talk, glitch = 0 }) => {
  const p = proj(c, 0.9, wy, 2.2);
  const b = proj(c, -0.9, wy + 0.2, 3.4);
  if (!p || !b) return null;
  const sc = c.f / (wy - c.y);
  return (
    <g>
      <rect x={p[0] - sc * 0.8} y={p[1]} width={sc * 1.6} height={sc * 0.3} rx={sc * 0.05} fill="#9AA6B2" stroke={INK} strokeWidth={3} />
      <BlockKid x={p[0]} y={p[1]} s={sc / 210} who="stranger" face="grin" talk={talk} point={0.7} flip glitch={glitch} />
      <g transform={`translate(${b[0]} ${b[1]}) rotate(${Math.sin(f / 8) * 3})`}>
        <rect x={-sc * 1.35} y={-sc * 0.45} width={sc * 2.7} height={sc * 0.9} rx={sc * 0.12} fill="#5A2BD6" stroke="#FFE14D" strokeWidth={Math.max(3, sc * 0.04)} />
        <text x={0} y={sc * 0.14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={sc * 0.36} fill="#fff">
          💎 ١٠٠٠٠ جوهرة مجانية!
        </text>
      </g>
    </g>
  );
};

/** Faisal's bedroom (flat block style). */
const Room: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <g>
    <rect width={1080} height={1920} fill="#BFD7EA" />
    <rect y={1300} width={1080} height={620} fill="#C99A6B" />
    <rect y={1290} width={1080} height={20} fill="#8B6A3E" />
    <rect x={640} y={300} width={300} height={360} rx={10} fill="#8FD3FF" stroke={INK} strokeWidth={8} />
    <path d="M790 300 v360 M640 480 h300" stroke={INK} strokeWidth={6} />
    <rect x={60} y={1080} width={460} height={220} rx={10} fill="#4F8FD6" stroke={INK} strokeWidth={6} />
    <rect x={60} y={1040} width={140} height={60} rx={10} fill="#fff" stroke={INK} strokeWidth={6} />
    {glow > 0 && <circle cx={760} cy={1180} r={420 * glow} fill="#B68CFF" opacity={0.25} />}
  </g>
);

const Tablet: React.FC<{ x: number; y: number; s: number; portal?: number; f: number; text?: string }> = ({ x, y, s, portal = 0, f, text }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-160} y={-220} width={320} height={440} rx={30} fill={INK} />
    <rect x={-140} y={-200} width={280} height={400} rx={18} fill={portal > 0 ? "#2A1A5E" : "#8FD3FF"} />
    {portal > 0 &&
      [0, 1, 2, 3].map((i) => (
        <circle key={i} cx={0} cy={0} r={(40 + i * 40) * portal} fill="none" stroke={["#FFE14D", "#FF7FB0", "#5AB8FF", "#6BD38A"][i]} strokeWidth={14} strokeDasharray="40 30" transform={`rotate(${f * (8 + i * 3)})`} />
      ))}
    {text && (
      <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={90} fill={INK}>
        {text}
      </text>
    )}
  </g>
);

const Chip: React.FC<{ n: string; t: string; k: number; color: string }> = ({ n, t, k, color }) => (
  <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px", borderRadius: 26, background: "#fff", border: `6px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.2)", opacity: k, transform: `scale(${0.7 + 0.3 * k})`, fontFamily: FONT, fontWeight: 800, fontSize: 50, color: INK }}>
    <span style={{ width: 70, height: 70, borderRadius: 16, background: color, color: "#fff", display: "grid", placeItems: "center" }}>{n}</span>
    {t}
  </div>
);

export const KeyboardA: React.FC = () => {
  const s3 = S("W03-F");
  const s4 = S("W04-J");
  const s5 = S("W05-J");
  const s6 = S("W06-G");
  const s7 = S("W07-J");
  const s8 = S("W08-J");
  const s9 = S("W09-F");
  const s10 = S("W10-J");
  const s11 = S("W11-F");
  const s12 = S("W12-J");
  const s13 = S("W13-D");
  const s14 = S("W14-J");
  const f14 = at("W14-J");
  const e14 = endOf("W14-J");
  const s15 = S("W15-D");
  const endFrom = endOf("W16-J") + 40;
  const total = T.durationInFrames;
  const tk = (w: string) => (f: number) => talkOf(w, f);
  const [tF, tJ, tD, tG] = ["F", "J", "D", "G"].map(tk);
  const SPEED = 0.3; // track units per frame
  return (
    <AbsoluteFill style={{ background: "#8FD3FF" }}>
      {/* 1-2 HOOK: Faisal sprints, every key = a password letter; the stranger waits ahead */}
      <Shot from={0} to={s3}>
        {(f, l) => {
          const ry = l * SPEED;
          const c = { ...cam0, y: ry - 3.2, x: Math.sin(l / 14) * 0.15 };
          const dots = Math.min(3, Math.floor(l / 26));
          const popK = ((l % 26) / 26) * (dots < 3 ? 1 : 0);
          return (
            <AbsoluteFill>
              <Svg>
                <Sky f={f} c={c} />
                <Runway c={c} r0={Math.floor(ry / 1.12) - 4} r1={Math.floor(ry / 1.12) + 34} f={f} pressed={(r, col) => (col === 2 && r * 1.12 < ry ? 1 : 0)} />
                <Trail c={c} x={0} y0={c.y} y1={ry} />
                <StrangerAhead c={c} wy={ry + 9 - Math.min(2, l * 0.01)} f={f} talk={tG(f)} />
                <OnTrack c={c} wx={0} wy={ry} who="faisal" back run={f * 0.95} lean={12} hat={1} talk={tF(f)} />
                <Streaks f={f} c={c} o={0.5} />
              </Svg>
              <Pop text="+١ حرف! 🔑" k={popK} />
              <Hud dots={dots} f={f} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 3 flashback: the tablet pulls Faisal in */}
      <Shot from={s3} to={s4}>
        {(f, l) => {
          const pull = ease(l, 40, s4 - s3 - 6);
          return (
            <AbsoluteFill>
              <Svg>
                <Room glow={ease(l, 10, 40)} />
                <Tablet x={760} y={1180} s={0.9} portal={ease(l, 6, 30)} f={f} />
                <g transform={`translate(${460 + pull * 300} ${1500 - pull * 320}) rotate(${pull * 540}) scale(${1 - pull * 0.95})`}>
                  <BlockKid x={0} y={0} s={1.5} who="faisal" face={l > 30 ? "shock" : "laugh"} talk={tF(f)} armUp={l > 30 ? 0.7 : 0} hat={1} />
                </g>
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center" }}>
                <span style={{ padding: "10px 30px", borderRadius: 30, background: "rgba(0,0,0,0.65)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 46 }}>قبل ٥ دقايق… ⏪</span>
              </div>
              {l < 6 && <Flash l={l} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 4 Joanna sees the glowing tablet and dives in */}
      <Shot from={s4} to={s5}>
        {(f, l) => {
          const dive = ease(l, s5 - s4 - 30, s5 - s4 - 4);
          return (
            <AbsoluteFill>
              <Svg>
                <Room glow={1} />
                <Tablet x={760} y={1180} s={0.9} portal={1} f={f} />
                <g transform={`translate(${300 + dive * 460} ${1520 - dive * 340}) rotate(${dive * 360}) scale(${1 - dive * 0.95})`}>
                  <BlockKid x={0} y={0} s={1.5} who="joanna" face={dive > 0 ? "worry" : "shock"} talk={tJ(f)} armUp={dive > 0 ? 1 : 0} run={dive > 0 ? undefined : undefined} />
                </g>
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 5 Joanna's sprint: holes over lava, jumps */}
      <Shot from={s5} to={s6}>
        {(f, l) => {
          const ry = l * SPEED * 1.15;
          const holeRow = (r: number) => r % 6 === 4;
          const rowNow = ry / 1.12;
          const frac = rowNow - Math.floor(rowNow);
          const nearHole = holeRow(Math.floor(rowNow)) || holeRow(Math.floor(rowNow) + 1);
          const jz = nearHole ? Math.sin(Math.min(1, (holeRow(Math.floor(rowNow)) ? 0.5 + frac / 2 : frac / 2)) * Math.PI) * 0.9 : 0;
          const c = { ...cam0, y: ry - 3.0, x: Math.sin(l / 10) * 0.2 };
          return (
            <AbsoluteFill>
              <Svg>
                <Sky f={f} c={c} />
                <Runway c={c} r0={Math.floor(ry / 1.12) - 4} r1={Math.floor(ry / 1.12) + 34} f={f} hole={(r) => holeRow(r)} />
                <Trail c={c} x={0} y0={c.y} y1={ry} />
                <OnTrack c={c} wx={0} wy={ry} wz={jz} who="joanna" back run={jz > 0.1 ? undefined : f * 1.05} jump={jz > 0.1 ? 1 : 0} lean={14} />
                <Streaks f={f} c={c} o={0.6} />
              </Svg>
              <Pop text="🔥 لافا! انتبهي!" k={l < 40 ? l / 40 : 0} color="#FF7A2F" top={260} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 6 one letter left */}
      <Shot from={s6} to={s7}>
        {(f, l) => {
          const ry = 40 + l * SPEED * 0.8;
          const c = { ...cam0, y: ry - 3.4 };
          return (
            <AbsoluteFill>
              <Svg>
                <Sky f={f} c={c} />
                <Runway c={c} r0={Math.floor(ry / 1.12) - 4} r1={Math.floor(ry / 1.12) + 30} f={f} pressed={(r, col) => (col === 2 && r * 1.12 < ry ? 1 : 0)} />
                <Trail c={c} x={0} y0={c.y} y1={ry} />
                <StrangerAhead c={c} wy={ry + 5.5} f={f} talk={tG(f)} />
                <OnTrack c={c} wx={0} wy={ry} who="faisal" back run={f * 0.9} lean={12} hat={1} />
              </Svg>
              <Hud dots={3} blink f={f} danger />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 7 slow-motion dive: "STOP!" */}
      <Shot from={s7} to={s8}>
        {(f, l) => {
          const k = ease(l, 0, s8 - s7);
          return (
            <AbsoluteFill>
              <Svg>
                <rect width={1080} height={1920} fill="#8FD3FF" />
                <rect y={1300} width={1080} height={620} fill="#FF5A1F" />
                {Array.from({ length: 6 }).map((_, i) => (
                  <g key={i}>
                    <rect x={-40 + i * 200 - k * 60} y={1240} width={180} height={120} rx={14} fill={["#5AB8FF", "#6BD38A", "#FFB347", "#B68CFF", "#FF7FB0", "#5AB8FF"][i]} stroke={INK} strokeWidth={5} />
                  </g>
                ))}
                <BlockKid x={700} y={1240} s={1.4} who="faisal" face="shock" armUp={0.4} hat={1} />
                <g transform={`translate(${180 + k * 380} ${1100 - Math.sin(k * Math.PI) * 220}) rotate(-70)`}>
                  <BlockKid x={0} y={0} s={1.4} who="joanna" face="shock" talk={tJ(f)} armUp={1} />
                </g>
              </Svg>
              <AbsoluteFill style={{ border: "60px solid rgba(0,0,0,0.88)", borderLeft: "none", borderRight: "none" }} />
              <Pop text="وقّف!!" k={ease(f, at("W07-J"), at("W07-J") + 8) * 0.8} color="#FF4D6D" top={300} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 8 the password = the house key */}
      <Shot from={s8} to={s9}>
        {(f, l) => (
          <AbsoluteFill style={{ background: "linear-gradient(180deg,#6A5BFF,#8FD3FF)" }}>
            <Svg>
              <BlockKid x={380} y={1700} s={2.2} who="joanna" face="happy" talk={tJ(f)} point={0.8} />
              <BlockKid x={860} y={1700} s={1.6} who="faisal" face="worry" hat={1} flip />
            </Svg>
            <div dir="rtl" style={{ position: "absolute", top: 260, left: 60, right: 60, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: "#fff", opacity: ease(l, 10, 24) }}>
              <span style={{ fontSize: 140 }}>🔑</span>
              <span>=</span>
              <span style={{ fontSize: 140 }}>🏠</span>
            </div>
            <div dir="rtl" style={{ position: "absolute", top: 480, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 56, color: "#fff", textShadow: `3px 3px 0 ${INK}`, opacity: ease(l, 30, 44) }}>
              كلمة السر = مفتاح بيتك
            </div>
          </AbsoluteFill>
        )}
      </Shot>
      {/* 9 the stranger glitches; Faisal's hat vanishes */}
      <Shot from={s9} to={s10}>
        {(f, l) => {
          const hat = 1 - ease(l, 4, 20);
          return (
            <AbsoluteFill style={{ background: "linear-gradient(180deg,#2A1A5E,#6A5BFF)" }}>
              <Svg>
                <g transform={`translate(${Math.sin(f * 3) * 12} 0)`}>
                  <BlockKid x={760} y={1500} s={2.1} who="stranger" face="grin" glitch={1} flip />
                </g>
                <BlockKid x={330} y={1700} s={1.8} who="faisal" face="shock" talk={tF(f)} hat={hat} armUp={0.9} />
                {hat < 1 && hat > 0 && [0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={300 + Math.cos(i) * 140 * (1 - hat)} y={950 - (1 - hat) * 200 + Math.sin(i * 2) * 60} width={26} height={26} fill="#FFC83D" stroke={INK} strokeWidth={3} />)}
              </Svg>
              {l < 8 && <Flash l={l} color="#FF4D6D" />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 10 the chase: keys collapse into lava behind them */}
      <Shot from={s10} to={s11}>
        {(f, l) => {
          const camX = l * 22;
          const keysX = (i: number) => i * 200 - (camX % 200);
          const firstIdx = Math.floor(camX / 200);
          const collapseFront = camX - 200; // keys left of this are falling
          return (
            <AbsoluteFill>
              <Svg>
                <rect width={1080} height={1920} fill="#8FD3FF" />
                <rect y={1360} width={1080} height={560} fill="#FF5A1F" />
                <rect y={1360} width={1080} height={560} fill="#FFC43D" opacity={0.2 + 0.1 * Math.sin(f / 3)} />
                {Array.from({ length: 7 }).map((_, i) => {
                  const wx = (firstIdx + i) * 200;
                  const fall = Math.max(0, Math.min(1, (collapseFront - wx) / 300 + (l > 20 ? 0.2 : 0)));
                  return <rect key={i} x={keysX(i)} y={1240 + fall * 500} width={180} height={120} rx={14} fill={["#5AB8FF", "#6BD38A", "#FFB347", "#B68CFF", "#FF7FB0"][(firstIdx + i) % 5]} stroke={INK} strokeWidth={5} transform={`rotate(${fall * 40} ${keysX(i) + 90} ${1300 + fall * 500})`} />;
                })}
                <g transform={`translate(${Math.sin(f * 2.5) * 8} 0)`}>
                  <BlockKid x={160} y={1240} s={1.3} who="stranger" face="grin" glitch={0.7} run={f * 0.9} lean={16} />
                </g>
                <BlockKid x={560} y={1240 - Math.abs(Math.sin(f / 4)) * 30} s={1.3} who="joanna" face="shock" talk={tJ(f)} run={f * 1.1} lean={16} />
                <BlockKid x={760} y={1240 - Math.abs(Math.sin(f / 4 + 1)) * 30} s={1.2} who="faisal" face="shock" run={f * 1.1 + 1} lean={16} />
                {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={(i * 211 - f * 40) % 1200} x2={(i * 211 - f * 40) % 1200 + 160} y1={300 + i * 90} y2={300 + i * 90} stroke="#fff" strokeWidth={6} opacity={0.6} />)}
              </Svg>
              <Pop text="اركض!! 🏃" k={l < 30 ? l / 30 : 0} top={260} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 11 the giant BLOCK and REPORT keys */}
      <Shot from={s11} to={s12}>
        {(f, l) => {
          const BY = 70.6;
          const ry = 60 + Math.min(l, 44) * 0.24;
          const press = ease(l, 44, 54);
          const c = { ...cam0, y: ry - 3.4 };
          const bp = (x: number) => proj(c, x, BY, KEYH + 0.6 - press * 0.4);
          const big = (x: number, color: string, label: string) => {
            const p = bp(x);
            if (!p) return null;
            const sc = (c.f / (BY - c.y)) * 2.1;
            return (
              <g>
                <rect x={p[0] - sc * 0.55} y={p[1] - sc * 0.25} width={sc * 1.1} height={sc * 0.6} rx={sc * 0.1} fill={color} stroke={INK} strokeWidth={5} />
                <text x={p[0]} y={p[1] + sc * 0.17} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={sc * 0.24} fill="#fff">
                  {label}
                </text>
              </g>
            );
          };
          return (
            <AbsoluteFill>
              <Svg>
                <Sky f={f} c={c} />
                <Runway c={c} r0={Math.floor(ry / 1.12) - 4} r1={Math.floor(ry / 1.12) + 30} f={f} />
                {big(-0.7, "#E8414B", "🚫 حظر")}
                {big(0.7, "#FF8C2B", "🚩 إبلاغ")}
                <OnTrack c={c} wx={-0.7} wy={ry} wz={l > 30 && l < 44 ? Math.sin(((l - 30) / 14) * Math.PI) * 0.9 : l >= 44 ? 0.6 - press * 0.4 : 0} who="joanna" back run={l < 30 ? f : undefined} jump={l > 30 && l < 44 ? 1 : 0} lean={10} />
                <OnTrack c={c} wx={0.7} wy={ry} wz={l > 30 && l < 44 ? Math.sin(((l - 30) / 14) * Math.PI) * 0.9 : l >= 44 ? 0.6 - press * 0.4 : 0} who="faisal" back run={l < 30 ? f + 1 : undefined} jump={l > 30 && l < 44 ? 1 : 0} lean={10} talk={tF(f)} />
              </Svg>
              {press > 0 && press < 1 && <Flash l={(l - 40) * 0.8} color="#FFE14D" />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 12 the stranger shatters into pixels; the hat comes back */}
      <Shot from={s12} to={s13}>
        {(f, l) => {
          const sh = ease(l, 0, 30);
          return (
            <AbsoluteFill style={{ background: "linear-gradient(180deg,#6A5BFF,#8FD3FF)" }}>
              <Svg>
                {sh < 0.4 && <BlockKid x={760} y={1500} s={2.1} who="stranger" face="shock" glitch={1} flip />}
                {Array.from({ length: 40 }).map((_, i) => {
                  const a = (i / 40) * Math.PI * 2;
                  const r = sh * (200 + (i % 7) * 60);
                  return <rect key={i} x={760 + Math.cos(a) * r} y={1100 + Math.sin(a) * r + sh * sh * 400} width={34} height={34} fill={["#2B2B3A", "#5CF2FF", "#FF4D6D", "#C9CBD8"][i % 4]} opacity={sh > 0 ? 1 - sh * 0.8 : 0} transform={`rotate(${sh * 360 + i * 20} ${760 + Math.cos(a) * r} ${1100 + Math.sin(a) * r})`} />;
                })}
                <BlockKid x={300} y={1700} s={1.6} who="joanna" face="laugh" talk={tJ(f)} armUp={1} />
                <BlockKid x={560} y={1700} s={1.5} who="faisal" face="laugh" hat={ease(l, 40, 60)} armUp={1} />
              </Svg>
              <Pop text="تم الحظر ✅" k={ease(l, 20, 60) * 0.85} color="#6BD38A" top={300} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 13 back home: tell Dad */}
      <Shot from={s13} to={s14}>
        {(f, l) => (
          <AbsoluteFill>
            <Svg>
              <Room />
              <BlockKid x={760} y={1700} s={2.0} who="dad" face="happy" talk={tD(f)} flip point={0.3} />
              <BlockKid x={330} y={1700} s={1.6} who="faisal" face="happy" hat={1} />
              <Tablet x={560} y={1260} s={0.42} f={f} text={l > 30 ? "🔒" : "؟"} />
            </Svg>
            {l < 6 && <Flash l={l} />}
          </AbsoluteFill>
        )}
      </Shot>
      {/* 14 the three rules */}
      <Shot from={s14} to={s15}>
        {(f) => (
          <AbsoluteFill style={{ background: "linear-gradient(180deg,#6A5BFF,#8FD3FF)" }}>
            <Svg>
              <BlockKid x={540} y={1760} s={1.9} who="joanna" face="happy" talk={tJ(f)} armUp={0.5} />
            </Svg>
            <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
              <Chip n="١" t="كلمة السر لك بس 🔑" k={ease(f, f14, f14 + 10)} color="#5A2BD6" />
              <Chip n="٢" t="«مجاني» بزيادة = فخ 🎣" k={ease(f, f14 + (e14 - f14) * 0.33, f14 + (e14 - f14) * 0.33 + 10)} color="#FF8C2B" />
              <Chip n="٣" t="اضغط حظر وقل لأهلك 🚫" k={ease(f, f14 + (e14 - f14) * 0.66, f14 + (e14 - f14) * 0.66 + 10)} color="#E8414B" />
            </div>
          </AbsoluteFill>
        )}
      </Shot>
      {/* 15-16 the joke: new password 1234 */}
      <Shot from={s15} to={endFrom}>
        {(f) => {
          const typed = f >= at("W16-J") - 40 ? "١٢٣٤" : f >= at("W15-D") + 40 ? "١٢" : "";
          const joke = f >= at("W16-J");
          return (
            <AbsoluteFill>
              <Svg>
                <Room />
                <BlockKid x={840} y={1700} s={1.9} who="dad" face={joke ? "shock" : "happy"} talk={tD(f)} flip />
                <BlockKid x={240} y={1700} s={1.7} who="joanna" face={joke ? "shock" : "happy"} talk={tJ(f)} armUp={joke ? 1 : 0} />
                <BlockKid x={520} y={1700} s={1.5} who="faisal" face="laugh" hat={1} />
                <Tablet x={500} y={960} s={0.62} f={f} text={typed || "_"} />
              </Svg>
              {joke && <Pop text="فيـصـل!! 😂" k={ease(f, at("W16-J"), at("W16-J") + 8) * 0.8} color="#FF7FB0" top={260} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      <Shot from={endFrom} to={total}>
        {(_f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
          return (
            <AbsoluteFill style={{ background: "linear-gradient(180deg,#6A5BFF,#8FD3FF)" }}>
              <Svg>
                <BlockKid x={360} y={1640} s={1.6} who="joanna" face="laugh" armUp={1} />
                <BlockKid x={700} y={1640} s={1.5} who="faisal" face="laugh" armUp={1} hat={1} />
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 120, color: "#FFE14D", textShadow: `0 8px 0 ${INK}` }}>عالم الكيبورد ⌨️</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 34px", borderRadius: 30, background: "#fff", color: INK, fontWeight: 800, fontSize: 50, border: `6px solid ${INK}` }}>كلمة السر لك بس 🔑</div>
                <div style={{ marginTop: 30, fontWeight: 800, fontSize: 52, color: "#fff" }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="whoosh" at={0} />
      {[0, 26, 52].map((t) => <Sfx key={t} name="pop" at={t + 20} />)}
      <Sfx name="sparkle" at={10} />
      <Sfx name="rewind" at={s3} />
      <Sfx name="magic" at={s3 + 20} />
      <Sfx name="whoosh" at={s5 - 28} />
      <Sfx name="run" at={s5} />
      <Sfx name="jump" at={s5 + 30} />
      <Sfx name="tick" at={s6} />
      <Sfx name="whoosh" at={s7} />
      <Sfx name="ding" at={s8 + 12} />
      <Sfx name="glitch" at={s9} />
      <Sfx name="rumble" at={s10} />
      <Sfx name="run" at={s10 + 10} />
      <Sfx name="jump" at={s11 + 30} />
      <Sfx name="lock" at={s11 + 40} />
      <Sfx name="shatter" at={s12 + 2} />
      <Sfx name="sparkle" at={s12 + 40} />
      <Sfx name="pop" at={f14} />
      <Sfx name="pop" at={f14 + (e14 - f14) * 0.33} />
      <Sfx name="pop" at={f14 + (e14 - f14) * 0.66} />
      <Sfx name="boing" at={at("W16-J") - 6} />
      <Sfx name="laugh" at={endOf("W16-J")} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/kb1/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/kb1/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};
