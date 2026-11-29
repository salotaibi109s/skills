import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, spring, staticFile } from "remotion";
import data from "../data/nb2-timeline.json";
import mouthData from "../data/nb2-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { Cam, Caption, Doodle, GROUND, INK, Page, RadialLines, Ruler, Runner, SpeedLines, Svg } from "./NotebookA";
import { Shikhbout } from "./Shikhbout";
import { StickHero } from "./Stick";

const T = data as TimelineData;
const { line, at, endOf, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "nb2");
const S = (id: string) => line(id).from;
const JUICE = "#FFA41B";
const JUICE2 = "#FFC65C";
const PURPLE = "#A66CFF";

/** Wave of juice: covers everything below a wavy line at height `top`, from x0 to x1 (front edge at x1). */
const Juice: React.FC<{ f: number; top: number; x0?: number; x1?: number; amp?: number }> = ({ f, top, x0 = -1600, x1 = 3200, amp = 26 }) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 40) pts.push(`${x},${top + Math.sin(x / 90 + f / 5) * amp + Math.sin(x / 37 - f / 3) * amp * 0.4}`);
  return (
    <g>
      <polygon points={`${x0},3000 ${pts.join(" ")} ${x1},3000`} fill={JUICE} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {Array.from({ length: 10 }).map((_, i) => (
        <path key={i} d={`M${x0 + 200 + ((i * 271 + f * 6) % (x1 - x0 - 400))} ${top + 80 + (i % 3) * 70} q30 -16 60 0`} stroke={JUICE2} strokeWidth={10} fill="none" strokeLinecap="round" />
      ))}
    </g>
  );
};

const Drops: React.FC<{ f: number; x: number; y: number; n?: number; spread?: number }> = ({ f, x, y, n = 8, spread = 160 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const t = ((f * 2 + i * 13) % 40) / 40;
      const dx = Math.cos(i * 2.1) * spread * t;
      const dy = -Math.sin(1 + i) * 160 * t + 260 * t * t;
      return <circle key={i} cx={x + dx} cy={y + dy} r={10 - t * 5} fill={JUICE} stroke={INK} strokeWidth={3} opacity={1 - t} />;
    })}
  </g>
);

const Cup: React.FC<{ x: number; y: number; s: number; r: number; fill?: number }> = ({ x, y, s, r, fill = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-180 -320 L180 -320 L140 200 L-140 200Z" fill="#E9F4FF" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d={`M${-170 + (1 - fill) * 10} ${-260 + (1 - fill) * 400} L${170 - (1 - fill) * 10} ${-260 + (1 - fill) * 400} L140 200 L-140 200Z`} fill={JUICE} opacity={0.95} />
    <rect x={60} y={-480} width={30} height={260} rx={10} fill="#FF6FA8" stroke={INK} strokeWidth={6} transform="rotate(12 75 -350)" />
  </g>
);

const Boat: React.FC<{ x: number; y: number; s: number; r?: number; k?: number }> = ({ x, y, s, r = 0, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-260 -40 L260 -40 L180 70 L-180 70Z" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeDasharray={k < 1 ? 1600 : undefined} strokeDashoffset={k < 1 ? 1600 * (1 - k) : undefined} />
    <path d="M-120 -40 L0 -230 L120 -40" fill="#fff" stroke={INK} strokeWidth={10} strokeLinejoin="round" opacity={k} />
    <path d="M0 -230 V-40" stroke={INK} strokeWidth={6} opacity={k} />
  </g>
);

const Umbrella: React.FC<{ x: number; y: number; s: number; k?: number }> = ({ x, y, s, k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={k}>
    <path d="M-320 0 Q-320 -260 0 -280 Q320 -260 320 0 Q260 -50 200 0 Q130 -50 70 0 Q0 -50 -70 0 Q-130 -50 -200 0 Q-260 -50 -320 0Z" fill={PURPLE} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    <path d="M0 -280 V200 q0 50 -50 50" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);

const Crayon: React.FC<{ x: number; y: number; s: number; r?: number; glow?: number }> = ({ x, y, s, r = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {glow > 0 && <circle cy={-60} r={90} fill={PURPLE} opacity={0.25 * glow} />}
    <rect x={-22} y={-150} width={44} height={150} rx={6} fill={PURPLE} stroke={INK} strokeWidth={6} />
    <path d="M-22 -150 L0 -200 L22 -150Z" fill={PURPLE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

export const NotebookB: React.FC = () => {
  const s2 = S("C02-H");
  const s3 = S("C03-N");
  const s4 = S("C04-Z");
  const spill = s4 + 8;
  const s5 = S("C05-S");
  const s6 = S("C06-H");
  const s7 = S("C07-L");
  const s8 = S("C08-L");
  const s9 = S("C09-Z");
  const s10 = S("C10-N");
  const s11 = S("C11-N");
  const s12 = S("C12-S");
  const s13 = S("C13-Z");
  const s14 = S("C14-L");
  const close = at("C14-L") - 30;
  const tbc = endOf("C14-L") + 20;
  const endFrom = tbc + 60;
  const total = T.durationInFrames;
  const tk = (w: string) => (f: number) => talkOf(w, f);
  const tL = tk("L");
  const tZ = tk("Z");
  const tN = tk("N");
  const tH = tk("H");
  return (
    <AbsoluteFill style={{ background: "#FBFAF3" }}>
      {/* 1 HOOK: Lulu hops on one leg */}
      <Shot from={0} to={s2}>
        {(f, l) => {
          const hop = Math.abs(Math.sin(l / 5)) * 70;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1.35 - ease(l, 0, 30) * 0.15} f={f} shake={hop < 6 ? 6 : 0}>
                  <Page />
                  <StickHero x={540} y={GROUND - hop} variant="lulu" expr="shock" talk={tL(f)} noLegR legL={[0, 0]} armL={[-120 + Math.sin(l / 4) * 20, -150]} armR={[120 - Math.sin(l / 4) * 20, 150]} sq={hop < 6 ? 0.92 : 1.03} />
                  <StickHero x={200} y={GROUND} s={0.8} variant="zeko" expr="laugh" armR={[60, 120]} />
                  <StickHero x={880} y={GROUND} s={0.8} variant="nouri" flip expr="shock" />
                </Cam>
              </Svg>
              <Caption text="وين رجلي؟!" k={ease(f, at("C01-L"), at("C01-L") + 6)} top={250} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 2-3 fixing the leg: too long, then measured right */}
      <Shot from={s2} to={s4}>
        {(f) => {
          const drawn = ease(f, at("C02-H"), at("C02-H") + 20);
          const fixed = f >= at("C03-N") + 40;
          const len = fixed ? 1 : 1 + 0.9 * drawn;
          return (
            <Svg>
              <Cam fx={560} fy={1150} z={1.25} f={f}>
                <Page />
                <StickHero x={560} y={GROUND - (fixed ? 0 : (len - 1) * 195)} variant="lulu" expr={fixed ? "laugh" : drawn > 0.5 ? "shock" : "think"} talk={tL(f)} noLegR={drawn === 0} legRLen={len} legL={[0, 0]} legR={[6, 2]} lean={fixed ? 0 : Math.sin(f / 4) * 10} />
                <StickHero x={860} y={GROUND} variant="fahim" flip expr={f >= at("C02-H") + 30 && !fixed ? "shock" : "happy"} talk={tH(f)} armR={[110, 130]} />
                <Ruler x={760} y={GROUND - 520} s={0.4} r={-70} />
                {f >= s3 && <StickHero x={260} y={GROUND} variant="nouri" expr={fixed ? "happy" : "think"} glow={fixed ? 1 : 0} talk={tN(f)} armR={[80, 100]} />}
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 4 the juice spill: giant cup tips, wave floods the page */}
      <Shot from={s4} to={s5}>
        {(f, l) => {
          const tip = ease(f, spill - 6, spill + 10);
          const wave = ease(f, spill + 6, s5);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1050} z={1} f={f} shake={tip > 0.5 ? 12 : 0}>
                  <Page />
                  <Cup x={760} y={480} s={0.8} r={tip * 115} fill={1 - wave * 0.6} />
                  {tip > 0.5 && <Juice f={f} top={GROUND - 120 - wave * 300} x0={1200 - wave * 2400} x1={1400} />}
                  {tip > 0.3 && <Drops f={f} x={760} y={500} n={10} />}
                  {(["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => (
                    <Runner key={v} x={420 - i * 90 - l * 4} f={f + i * 5} variant={v} expr="shock" talk={v === "zeko" ? tZ(f) : 0} speed={0.75} s={0.75} />
                  ))}
                </Cam>
                <SpeedLines f={f} dir={1} o={0.25} />
              </Svg>
              <Caption text="عصيييير!!" k={ease(f, at("C04-Z"), at("C04-Z") + 6)} top={250} color="#E07A00" />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 5 the trap lines melt; Shikhbout is free */}
      <Shot from={s5} to={s6}>
        {(f, l) => {
          const melt = ease(l, 0, 30);
          return (
            <Svg>
              <Cam fx={540} fy={1250} z={1.35} f={f} shake={6}>
                <Page />
                <g opacity={1 - melt}>
                  <rect x={340} y={GROUND - 420} width={400} height={420} fill="none" stroke={INK} strokeWidth={16} strokeDasharray={`${400 * (1 - melt)} ${80 * melt + 1}`} />
                </g>
                <Juice f={f} top={GROUND - 120} />
                <Shikhbout x={540} y={GROUND - 260 - ease(l, 20, 40) * 120} s={0.7 + ease(l, 20, 50) * 0.3} f={f} mood="angry" look={-1} />
                <Drops f={f} x={540} y={GROUND - 150} n={12} spread={260} />
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 6 chase: Shikhbout surfs the wave */}
      <Shot from={s6} to={s7}>
        {(f, l) => {
          const camX = 540 - l * 16;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={camX} fy={1200} z={1} f={f} shake={5}>
                  <Page />
                  <Doodle kind="tree" x={-200} y={GROUND} />
                  <Doodle kind="house" x={-700} y={GROUND} />
                  <Juice f={f} top={GROUND - 60} x0={camX + 120} x1={camX + 3000} amp={40} />
                  <g transform={`translate(${camX + 380} ${GROUND - 140 + Math.sin(l / 4) * 20}) rotate(${Math.sin(l / 5) * 10})`}>
                    <path d="M-160 0 q160 -40 320 0 q-160 50 -320 0Z" fill="#fff" stroke={INK} strokeWidth={8} />
                    <Shikhbout x={0} y={-200} s={0.6} f={f} mood="silly" look={-1} />
                  </g>
                  {(["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => (
                    <Runner key={v} x={camX - 120 - i * 110} f={f + i * 6} variant={v} expr="shock" talk={v === "fahim" ? tH(f) : 0} speed={0.75} s={0.72} />
                  ))}
                </Cam>
                <SpeedLines f={f} dir={1} o={0.3} />
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 7 Lulu stops: slow-mo hero moment with her crayon */}
      <Shot from={s7} to={s8}>
        {(f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 10 } });
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1100} z={1.6 - k * 0.2} f={f} rot={-4}>
                  <Page />
                  <StickHero x={540} y={GROUND} variant="lulu" expr="happy" talk={tL(f)} armR={[155, 175]} armL={[-30, -10]} />
                  <Crayon x={540 + 50} y={GROUND - 470 - 150} s={0.9 * k} r={10} glow={1} />
                </Cam>
                <RadialLines f={f} o={0.2} />
              </Svg>
              <AbsoluteFill style={{ border: "36px solid rgba(0,0,0,0.85)", borderLeft: "none", borderRight: "none", opacity: 0.9 }} />
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 8 she draws a paper boat → it becomes real */}
      <Shot from={s8} to={s9}>
        {(f, l) => {
          const k = ease(l, 0, 30);
          const real = l > 32;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1250} z={1.1} f={f}>
                  <Page />
                  <Juice f={f} top={GROUND - 40} />
                  <Boat x={540} y={GROUND - 60 + (real ? Math.sin(l / 5) * 14 : 0)} s={1.1} r={real ? Math.sin(l / 6) * 5 : 0} k={k} />
                  {!real && <Crayon x={300 + k * 500} y={GROUND - 200 - Math.sin(k * 6) * 60} s={0.7} r={30} glow={1} />}
                  {real &&
                    (["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => {
                      const land = ease(l, 34 + i * 6, 46 + i * 6);
                      return <StickHero key={v} x={330 + i * 140} y={GROUND - 100 - (1 - land) * 300 + Math.sin(l / 5) * 14} s={0.62} variant={v} expr={v === "lulu" ? "laugh" : "happy"} talk={v === "lulu" ? tL(f) : 0} armR={[120, 150]} />;
                    })}
                </Cam>
              </Svg>
              {real && l < 38 && <Flash l={l - 32} color="#EBDDFF" />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 9 river chase */}
      <Shot from={s9} to={s10}>
        {(f, l) => {
          const camX = 540 - l * 20;
          const bob = Math.sin(l / 4) * 30;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={camX} fy={1200} z={1} f={f} shake={4} rot={Math.sin(l / 8) * 3}>
                  <Page />
                  <Juice f={f} top={GROUND - 260} amp={50} />
                  <g transform={`translate(${camX - 120} ${GROUND - 300 + bob}) rotate(${Math.sin(l / 4) * 8})`}>
                    <Boat x={0} y={0} s={0.9} />
                    {(["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => (
                      <StickHero key={v} x={-180 + i * 120} y={-40} s={0.5} variant={v} expr={v === "zeko" ? "laugh" : "shock"} talk={v === "zeko" ? tZ(f) : 0} armR={v === "zeko" ? [150, 170] : [40, 20]} armL={v === "zeko" ? [-150, -170] : [-40, -20]} />
                    ))}
                  </g>
                  <Drops f={f} x={camX - 120} y={GROUND - 260} n={10} spread={220} />
                  <g transform={`translate(${camX + 380} ${GROUND - 300 - bob}) rotate(${Math.cos(l / 5) * 10})`}>
                    <path d="M-160 0 q160 -40 320 0 q-160 50 -320 0Z" fill="#fff" stroke={INK} strokeWidth={8} />
                    <Shikhbout x={0} y={-200} s={0.55} f={f} mood="angry" look={-1} />
                  </g>
                </Cam>
                <SpeedLines f={f} dir={1} o={0.3} />
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 10 waterfall ahead! */}
      <Shot from={s10} to={s11}>
        {(f, l) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={400} fy={1300} z={0.85} f={f} shake={8}>
                <Page />
                <Juice f={f} top={GROUND - 260} x0={-200} x1={300} amp={40} />
                <rect x={300} y={GROUND - 260} width={1200} height={2000} fill="#2A2A33" />
                {Array.from({ length: 8 }).map((_, i) => (
                  <path key={i} d={`M${200 + i * 14} ${GROUND - 250} q60 ${200 + ((f * 9 + i * 40) % 300)} ${80 + i * 10} 900`} stroke={JUICE} strokeWidth={22} fill="none" opacity={0.9} />
                ))}
                <g transform={`translate(${-60 + ease(l, 0, 40) * 180} ${GROUND - 300 + Math.sin(l / 3) * 16}) rotate(${ease(l, 0, 40) * 16})`}>
                  <Boat x={0} y={0} s={0.8} />
                  {(["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => (
                    <StickHero key={v} x={-160 + i * 105} y={-40} s={0.45} variant={v} expr="shock" talk={v === "nouri" ? tN(f) : 0} armL={[-150, -170]} armR={[150, 170]} />
                  ))}
                </g>
              </Cam>
            </Svg>
            <Caption text="شلال!!" k={ease(f, at("C10-N"), at("C10-N") + 6)} top={240} />
          </AbsoluteFill>
        )}
      </Shot>
      {/* 11 the idea + umbrella glide (slow motion) */}
      <Shot from={s11} to={s12}>
        {(f, l) => {
          const bulb = at("C11-N") - 20;
          const lit = f >= bulb;
          const glide = ease(l, 50, s12 - s11);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1000 + glide * 300} z={1} f={f}>
                  <Page />
                  <rect x={-1600} y={GROUND + 200} width={4800} height={1600} fill={JUICE} opacity={0.35 - glide * 0.25} />
                  <g transform={`translate(${540 + Math.sin(l / 10) * 60} ${700 + glide * 700})`}>
                    <Umbrella x={0} y={-10} s={0.9} k={ease(l, 30, 44)} />
                    {(["zeko", "lulu", "nouri", "fahim"] as const).map((v, i) => (
                      <StickHero key={v} x={-180 + i * 120} y={420} s={0.5} variant={v} expr={lit ? "happy" : "shock"} glow={v === "nouri" && lit ? 1 : 0} talk={v === "nouri" ? tN(f) : 0} armL={[-160, -175]} armR={[160, 175]} legL={[-20, 10]} legR={[20, -10]} />
                    ))}
                  </g>
                </Cam>
              </Svg>
              {lit && Math.abs(f - bulb) < 6 && <Flash l={f - bulb} color="#FFF6C8" />}
              {f >= at("C11-N") + 20 && (
                <div dir="rtl" style={{ position: "absolute", top: 220, left: 80, right: 80, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 52, color: INK, background: "#fff", border: `6px solid ${INK}`, borderRadius: 30, padding: "14px 20px", opacity: ease(f, at("C11-N") + 20, at("C11-N") + 32) }}>
                  💡 الورق يمتص العصير… والموجة تخف!
                </div>
              )}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 12 Shikhbout falls into the juice and shrinks */}
      <Shot from={s12} to={s13}>
        {(f, l) => {
          const fall = ease(l, 0, 20);
          const shrink = ease(l, 24, 60);
          return (
            <Svg>
              <Cam fx={540} fy={1300} z={1.4} f={f} shake={Math.abs(l - 20) < 6 ? 12 : 0}>
                <Page />
                <ellipse cx={540} cy={GROUND + 20} rx={380} ry={60} fill={JUICE} stroke={INK} strokeWidth={6} opacity={1 - shrink * 0.6} />
                <Shikhbout x={540} y={GROUND - 600 + fall * 420 + shrink * 120} s={0.8 - shrink * 0.55} f={f} mood={shrink > 0.6 && l % 40 < 12 ? "sneeze" : "silly"} look={0} />
                {Math.abs(l - 20) < 14 && <Drops f={f} x={540} y={GROUND} n={14} spread={300} />}
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 13 welcome to the team */}
      <Shot from={s13} to={s14}>
        {(f, l) => {
          const five = l > 30 && l < 60;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1.15} f={f} shake={l === 34 ? 8 : 0}>
                  <Page />
                  <StickHero x={210} y={GROUND} s={0.85} variant="nouri" expr="laugh" glow={1} armR={five ? [140, 160] : [25, 10]} />
                  <StickHero x={430} y={GROUND} s={0.85} variant="zeko" expr="laugh" talk={tZ(f)} armR={five ? [140, 160] : [25, 10]} />
                  <StickHero x={650} y={GROUND} s={0.85} variant="lulu" flip expr="laugh" armR={five ? [140, 160] : [25, 10]} />
                  <StickHero x={870} y={GROUND} s={0.85} variant="fahim" flip expr="laugh" armR={five ? [140, 160] : [25, 10]} />
                  {five && <Doodle kind="star" x={540} y={GROUND - 640} s={1.2} />}
                  <Shikhbout x={980} y={GROUND - 90} s={0.2} f={f} mood="silly" look={-1} />
                </Cam>
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 14 the notebook closes: darkness */}
      <Shot from={s14} to={endFrom}>
        {(f) => {
          const shut = ease(f, close, close + 24);
          const dark = ease(f, tbc, tbc + 16);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={540} fy={1150} z={1.15} f={f} shake={Math.abs(f - close - 24) < 6 ? 14 : 0}>
                  <Page />
                  {(["nouri", "zeko", "lulu", "fahim"] as const).map((v, i) => (
                    <StickHero key={v} x={210 + i * 220} y={GROUND} s={0.85} variant={v} flip={i > 1} expr="shock" talk={v === "lulu" ? tL(f) : 0} glow={v === "nouri" ? 1 : 0} />
                  ))}
                </Cam>
              </Svg>
              <AbsoluteFill style={{ perspective: 1600 }}>
                <div style={{ position: "absolute", inset: 0, transformOrigin: "100% 50%", transform: `rotateY(${(1 - shut) * 110}deg)`, background: "linear-gradient(90deg, #1E3A6E, #2B4C9B)", opacity: shut > 0 ? 1 : 0, boxShadow: "-40px 0 80px rgba(0,0,0,0.6)" }} />
              </AbsoluteFill>
              {shut >= 1 && (
                <AbsoluteFill style={{ background: "#0A0A12", justifyContent: "center", alignItems: "center" }}>
                  {f >= at("C14-L") && f < tbc && <div style={{ display: "flex", gap: 60 }}>{[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 26, height: 30, borderRadius: 13, background: "#fff", opacity: Math.sin(f / 8 + i) > -0.6 ? 1 : 0 }} />)}</div>}
                  {f >= tbc && (
                    <div dir="rtl" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 130, color: "#fff", opacity: dark }}>
                      يتبع…
                    </div>
                  )}
                </AbsoluteFill>
              )}
              {shut >= 1 && f < tbc && <Caption text="…ليش طفت الأنوار؟!" top={1300} color="#fff" stroke="#0A0A12" k={ease(f, at("C14-L"), at("C14-L") + 6)} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      <Shot from={endFrom} to={total}>
        {(_f, l) => {
          const k = spring({ frame: l, fps: 30, config: { damping: 12 } });
          return (
            <AbsoluteFill>
              <AbsoluteFill style={{ background: "#FBFAF3", backgroundImage: "repeating-linear-gradient(#FBFAF3 0 70px, #C9DAEA 70px 74px)" }} />
              <Svg>
                <StickHero x={200} y={1560} s={0.8} variant="nouri" expr="laugh" glow={1} armR={[120, 160]} />
                <StickHero x={420} y={1560} s={0.8} variant="zeko" expr="laugh" armL={[-120, -160]} armR={[120, 160]} />
                <StickHero x={640} y={1560} s={0.8} variant="lulu" flip expr="laugh" armR={[120, 160]} />
                <StickHero x={860} y={1560} s={0.8} variant="fahim" flip expr="laugh" armR={[120, 160]} />
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 130, color: INK }}>أبطال الدفتر ✏️</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 40px", borderRadius: 40, background: "#E5D4FF", color: INK, fontWeight: 800, fontSize: 52, border: `6px solid ${INK}` }}>كل صديق جديد… موهبة جديدة 🤝</div>
                <div style={{ marginTop: 30, fontWeight: 800, fontSize: 52, color: "#555" }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="pageflip" at={0} />
      <Sfx name="boing" at={10} />
      <Sfx name="boing" at={26} />
      <Sfx name="draw" at={at("C02-H")} />
      <Sfx name="boing" at={at("C02-H") + 24} />
      <Sfx name="ding" at={at("C03-N") + 40} />
      <Sfx name="whoosh" at={spill - 6} />
      <Sfx name="splash" at={spill + 6} />
      <Sfx name="wave" at={spill + 10} />
      <Sfx name="growl" at={s5 + 20} />
      <Sfx name="run" at={s6} />
      <Sfx name="wave" at={s6} />
      <Sfx name="sparkle" at={s7 + 6} />
      <Sfx name="draw" at={s8} />
      <Sfx name="magic" at={s8 + 32} />
      <Sfx name="wave" at={s9} />
      <Sfx name="splash" at={s9 + 40} />
      <Sfx name="waterfall" at={s10} />
      <Sfx name="ding" at={at("C11-N") - 20} />
      <Sfx name="whoosh" at={s11 + 30} />
      <Sfx name="splash" at={s12 + 20} />
      <Sfx name="sneeze" at={s12 + 70} />
      <Sfx name="clap" at={s13 + 32} />
      <Sfx name="book" at={close + 20} />
      <Sfx name="sting" at={tbc} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/nb2/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/nb2/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};

