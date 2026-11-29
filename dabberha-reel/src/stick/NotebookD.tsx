import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, spring, staticFile } from "remotion";
import data from "../data/nb4-timeline.json";
import mouthData from "../data/nb4-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { Cam, Caption, Doodle, GROUND, INK, Page, RadialLines, Ruler, Runner, Svg } from "./NotebookA";
import { Shikhbout } from "./Shikhbout";
import { StickHero } from "./Stick";

const T = data as TimelineData;
const { line, at, endOf, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "nb4");
const S = (id: string) => line(id).from;

/** Zippered pencil case lying on the page; open 0..1 lifts the flap. */
const PencilCase: React.FC<{ x: number; y: number; s: number; open?: number }> = ({ x, y, s, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-260} width={600} height={260} rx={70} fill="#4FA3E0" stroke={INK} strokeWidth={10} />
    <rect x={-250} y={-200} width={500} height={160} rx={40} fill="#1A2A44" opacity={0.85} />
    <g transform={`rotate(${-open * 35} -300 -200)`}>
      <path d="M-300 -200 Q0 -330 300 -200 L300 -170 Q0 -290 -300 -170Z" fill="#3B8BD0" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 14 }).map((_, i) => (
        <rect key={i} x={-280 + i * 40} y={-212 + Math.abs(i - 6.5) * 4} width={18} height={14} fill="#C9D3E0" stroke={INK} strokeWidth={3} />
      ))}
    </g>
  </g>
);

const Chip: React.FC<{ n: string; t: string; k: number; color: string }> = ({ n, t, k, color }) => (
  <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px", borderRadius: 40, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.15)", opacity: k, transform: `scale(${0.7 + 0.3 * k})`, fontFamily: FONT, fontWeight: 800, fontSize: 50, color: INK }}>
    <span style={{ width: 70, height: 70, borderRadius: 35, background: color, color: "#fff", display: "grid", placeItems: "center" }}>{n}</span>
    {t}
  </div>
);

const Tears: React.FC<{ x: number; y: number; f: number }> = ({ x, y, f }) => (
  <g>
    {[-1, 1].map((d) => (
      <path key={d} d="M0 -14 q-12 18 0 26 q12 -8 0 -26Z" fill="#7FD3FF" stroke={INK} strokeWidth={2} transform={`translate(${x + d * 40} ${y + ((f * 3) % 60)}) scale(1.2)`} />
    ))}
  </g>
);

export const NotebookD: React.FC = () => {
  const s2 = S("D02-Z");
  const fall = endOf("D02-Z") + 50;
  const s3 = S("D03-L");
  const s5 = S("D05-S");
  const s6 = S("D06-Z");
  const s7 = S("D07-H");
  const s8 = S("D08-L");
  const s9 = S("D09-H");
  const s10 = S("D10-N");
  const f10 = at("D10-N");
  const e10 = endOf("D10-N");
  const s11 = S("D11-Z");
  const bump = at("D11-Z") - 20;
  const endFrom = endOf("D12-H") + 40;
  const total = T.durationInFrames;
  const tk = (w: string) => (f: number) => talkOf(w, f);
  const [tL, tZ, tN, tH] = ["L", "Z", "N", "H"].map(tk);
  return (
    <AbsoluteFill style={{ background: "#FBFAF3" }}>
      {/* 1 HOOK: Fahim hiding in a pencil case, crying, glasses cracked */}
      <Shot from={0} to={s2}>
        {(f, l) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={540} fy={1180} z={2.0 - ease(l, 0, 60) * 0.4} f={f}>
                <Page tint="#EFEADD" />
                <StickHero x={540} y={GROUND - 4} s={0.75} variant="fahim" specs="cracked" expr="think" talk={tH(f)} />
                <PencilCase x={540} y={GROUND} s={1} open={0.8} />
                <Tears x={540} y={GROUND - 4 - 0.75 * 455 + 10} f={f} />
              </Cam>
            </Svg>
            <Caption text="💔" top={250} k={ease(l, 6, 14)} />
          </AbsoluteFill>
        )}
      </Shot>
      {/* 2 flashback: the teasing, the glasses fall and crack */}
      <Shot from={s2} to={s3}>
        {(f, l) => {
          const walk = f >= endOf("D02-Z") + 6;
          const crack = f >= fall;
          return (
            <AbsoluteFill>
              <AbsoluteFill style={{ filter: "sepia(0.6)" }}>
                <Svg>
                  <Cam fx={540} fy={1150} z={1.1} f={f}>
                    <Page />
                    <StickHero x={220} y={GROUND} s={0.85} variant="zeko" expr="laugh" talk={tZ(f)} armR={[95, 95]} />
                    <StickHero x={420} y={GROUND} s={0.8} variant="lulu" expr="laugh" />
                    <StickHero x={600} y={GROUND} s={0.8} variant="nouri" expr="laugh" />
                    {walk ? (
                      <Runner x={820 + (f - endOf("D02-Z")) * 6} f={f} variant="fahim" specs={crack ? "none" : undefined} dirn={1} expr="think" speed={0.35} k={0.5} s={0.85} />
                    ) : (
                      <StickHero x={820} y={GROUND} s={0.85} variant="fahim" flip expr="shock" />
                    )}
                    {walk && (
                      <g transform={`translate(${820 + (fall - endOf("D02-Z")) * 6 - 40} ${crack ? GROUND - 10 : GROUND - 380 + ease(f, endOf("D02-Z") + 20, fall) * 370})`}>
                        <rect x={-40} y={-14} width={34} height={28} rx={8} fill="none" stroke={INK} strokeWidth={5} />
                        <rect x={6} y={-14} width={34} height={28} rx={8} fill="none" stroke={INK} strokeWidth={5} />
                        {crack && <path d="M-34 -10 l10 8 l-6 8 l12 8 M12 12 l10 -12 l8 4" stroke={INK} strokeWidth={3} fill="none" />}
                      </g>
                    )}
                  </Cam>
                </Svg>
              </AbsoluteFill>
              <div dir="rtl" style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center" }}>
                <span style={{ padding: "10px 30px", borderRadius: 30, background: "rgba(0,0,0,0.6)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 46 }}>قبل ساعة… ⏪</span>
              </div>
              {l < 6 && <Flash l={l} />}
              {crack && f < fall + 6 && <Flash l={f - fall} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 3-4 the team notices; everyone turns to Zeko */}
      <Shot from={s3} to={s5}>
        {(f) => {
          const lit = f >= at("D04-N") - 10;
          const turn = f >= at("D04-N") + 30;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={turn ? 740 : 540} fy={1150} z={turn ? 1.6 : 1.15} f={f}>
                  <Page />
                  <StickHero x={260} y={GROUND} variant="lulu" expr="think" talk={tL(f)} armR={[120, 150]} />
                  <StickHero x={520} y={GROUND} variant="nouri" expr={lit ? "think" : "happy"} glow={lit ? 1 : 0} talk={tN(f)} armR={turn ? [80, 90] : [25, 10]} />
                  <StickHero x={790} y={GROUND} variant="zeko" flip expr={turn ? "shock" : "happy"} sq={turn ? 0.97 : 1} />
                  {turn && <text x={860} y={GROUND - 560} fontSize={90} textAnchor="middle">😳</text>}
                </Cam>
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 5 danger: Shikhbout eating pages near the pencil case */}
      <Shot from={s5} to={s6}>
        {(f, l) => (
          <Svg>
            <Cam fx={600} fy={1150} z={1.05} f={f} shake={8}>
              <Page tint="#EFEADD" erased={[900 - l * 4, 1600]} />
              <PencilCase x={360} y={GROUND} s={0.8} open={0.2} />
              <Shikhbout x={900 - l * 4} y={GROUND - 300} s={1.1} f={f} mood="angry" look={-1} />
              <text x={360} y={GROUND - 260} textAnchor="middle" fontSize={70}>😨</text>
            </Cam>
          </Svg>
        )}
      </Shot>
      {/* 6-7 Zeko runs alone and apologises */}
      <Shot from={s6} to={s8}>
        {(f, l) => {
          const arrived = l > 24;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={arrived ? 520 : 540} fy={1150} z={arrived ? 1.55 : 1.1} f={f}>
                  <Page tint="#EFEADD" />
                  {f >= s7 && <StickHero x={620} y={GROUND - 4} s={0.6} variant="fahim" specs="cracked" expr="think" talk={tH(f)} />}
                  <PencilCase x={620} y={GROUND} s={0.8} open={f >= s7 ? 0.9 : 0.3} />
                  {arrived ? (
                    <StickHero x={330} y={GROUND} variant="zeko" expr="think" talk={tZ(f)} armR={[60, 40]} armL={[-20, -10]} lean={8} />
                  ) : (
                    <Runner x={-100 + l * 18} f={f} variant="zeko" dirn={1} expr="shock" speed={0.8} />
                  )}
                </Cam>
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 8 Lulu draws new glasses */}
      <Shot from={s8} to={s9}>
        {(f, l) => {
          const draw = ease(l, 10, 40);
          const on = l > 44;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={600} fy={950} z={on ? 2.2 : 1.6} f={f}>
                  <Page />
                  <StickHero x={600} y={GROUND} variant="fahim" specs={on ? "new" : "none"} expr={on ? "laugh" : "think"} />
                  {!on && (
                    <g transform={`translate(600 ${GROUND - 470})`} stroke="#7B3FE4" strokeWidth={9} fill="none" strokeDasharray="420" strokeDashoffset={420 * (1 - draw)}>
                      <rect x={-62} y={-26} width={54} height={46} rx={23} />
                      <rect x={8} y={-26} width={54} height={46} rx={23} />
                    </g>
                  )}
                  <StickHero x={330} y={GROUND} variant="lulu" expr="happy" talk={tL(f)} armR={[110, 100]} />
                </Cam>
                {on && <RadialLines f={f} o={0.18} />}
              </Svg>
              {on && l < 50 && <Flash l={l - 44} color="#EBDDFF" />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 9 Fahim is back: the trap montage */}
      <Shot from={s9} to={s10}>
        {(f, l) => {
          const dur = s10 - s9;
          const side = (i: number) => ease(l, 14 + (i * (dur - 30)) / 4, 14 + ((i + 1) * (dur - 30)) / 4);
          const bx = { x0: 360, x1: 720, y0: GROUND - 380, y1: GROUND };
          const zA = l / 6;
          return (
            <Svg>
              <Cam fx={540} fy={1250} z={0.95} f={f} shake={3}>
                <Page />
                <Shikhbout x={540 + Math.sin(l / 8) * 50} y={GROUND - 200} s={0.7} f={f} mood="angry" look={Math.cos(zA) > 0 ? 1 : -1} />
                <g stroke={INK} strokeWidth={16} strokeLinecap="round">
                  <line x1={bx.x0} y1={bx.y0} x2={bx.x0 + (bx.x1 - bx.x0) * side(0)} y2={bx.y0} />
                  <line x1={bx.x1} y1={bx.y0} x2={bx.x1} y2={bx.y0 + (bx.y1 - bx.y0) * side(1)} />
                  <line x1={bx.x1} y1={bx.y1} x2={bx.x1 - (bx.x1 - bx.x0) * side(2)} y2={bx.y1} />
                  <line x1={bx.x0} y1={bx.y1} x2={bx.x0} y2={bx.y1 - (bx.y1 - bx.y0) * side(3)} />
                </g>
                <StickHero x={900} y={GROUND + 260} s={0.8} variant="fahim" specs="new" flip expr="laugh" talk={tH(f)} armR={[100 + Math.sin(f / 3) * 20, 120]} />
                <Ruler x={760} y={GROUND - 120} s={0.35} r={-30} />
                <Runner x={540 + Math.cos(zA) * 320} f={f} variant="zeko" dirn={Math.sin(zA) > 0 ? -1 : 1} expr="laugh" speed={0.8} s={0.65} />
                <StickHero x={180} y={GROUND + 260} s={0.75} variant="nouri" expr="happy" glow={1} armR={[100, 110]} />
              </Cam>
            </Svg>
          );
        }}
      </Shot>
      {/* 10 the rules */}
      <Shot from={s10} to={s11}>
        {(f) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={540} fy={1250} z={1.1} f={f}>
                <Page />
                <rect x={760} y={GROUND - 260} width={240} height={260} fill="none" stroke={INK} strokeWidth={12} />
                <Shikhbout x={880} y={GROUND - 120} s={0.35} f={f} mood="silly" />
                <StickHero x={440} y={GROUND} variant="nouri" expr="happy" glow={1} talk={tN(f)} armR={[150, 175]} />
              </Cam>
            </Svg>
            <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <div dir="rtl" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: INK, opacity: ease(f, f10 - 10, f10) }}>إذا أحد تنمّر عليك:</div>
              <Chip n="١" t="قل له: «وقّف!» ✋" k={ease(f, f10 + (e10 - f10) * 0.3, f10 + (e10 - f10) * 0.3 + 10)} color="#E8414B" />
              <Chip n="٢" t="ابعد عنه 🚶" k={ease(f, f10 + (e10 - f10) * 0.55, f10 + (e10 - f10) * 0.55 + 10)} color="#7B3FE4" />
              <Chip n="٣" t="قل لكبير تثق فيه 🤝" k={ease(f, f10 + (e10 - f10) * 0.78, f10 + (e10 - f10) * 0.78 + 10)} color="#2E7D7A" />
            </div>
          </AbsoluteFill>
        )}
      </Shot>
      {/* 11-12 the joke: Zeko tries the old glasses */}
      <Shot from={s11} to={endFrom}>
        {(f, l) => {
          const blurOn = l > 10 && f < bump + 30;
          const hit = f >= bump;
          return (
            <AbsoluteFill>
              <AbsoluteFill style={{ filter: blurOn ? `blur(${Math.min(8, (l - 10) / 2)}px)` : undefined }}>
                <Svg>
                  <Cam fx={540} fy={1150} z={1.2} f={f} shake={Math.abs(f - bump) < 8 ? 14 : 0}>
                    <Page />
                    <Doodle kind="tree" x={860} y={GROUND} s={1.2} />
                    {hit ? (
                      <StickHero x={790} y={GROUND} variant="zeko" specs="wear" expr="shock" talk={tZ(f)} lean={-14} sq={0.95} armL={[-120, -150]} armR={[120, 150]} />
                    ) : (
                      <Runner x={400 + l * 8} f={f} variant="zeko" specs="wear" dirn={1} expr="happy" speed={0.4} k={0.6} />
                    )}
                    {hit && [0, 1, 2].map((i) => <Doodle key={i} kind="star" x={760 + Math.cos(f / 4 + i * 2) * 90} y={GROUND - 560 + Math.sin(f / 4 + i * 2) * 30} s={0.3} />)}
                    <StickHero x={230} y={GROUND} variant="fahim" specs="new" expr="laugh" talk={tH(f)} armR={[130, 160]} />
                  </Cam>
                </Svg>
              </AbsoluteFill>
              {hit && Math.abs(f - bump) < 6 && <Flash l={f - bump} />}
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
                {(["nouri", "zeko", "lulu", "fahim"] as const).map((v, i) => (
                  <StickHero key={v} x={200 + i * 220} y={1560} s={0.8} variant={v} flip={i > 1} expr="laugh" glow={v === "nouri" ? 1 : 0} specs={v === "fahim" ? "new" : undefined} armR={[120, 160]} />
                ))}
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 130, color: INK }}>أبطال الدفتر ✏️</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 34px", borderRadius: 40, background: "#DFF2FF", color: INK, fontWeight: 800, fontSize: 48, border: `6px solid ${INK}` }}>الكلمة تجرح… والاعتذار شجاعة 🤍</div>
                <div style={{ marginTop: 30, fontWeight: 800, fontSize: 52, color: "#555" }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="sob" at={10} />
      <Sfx name="whoosh" at={s2} />
      <Sfx name="laugh" at={at("D02-Z") + 20} />
      <Sfx name="shatter" at={fall} gain={0.5} />
      <Sfx name="gasp" at={s3 + 4} />
      <Sfx name="ding" at={at("D04-N") - 10} />
      <Sfx name="sting" at={at("D04-N") + 30} />
      <Sfx name="rumble" at={s5} />
      <Sfx name="chomp" at={s5 + 20} />
      <Sfx name="run" at={s6} />
      <Sfx name="aww" at={endOf("D06-Z")} />
      <Sfx name="draw" at={s8 + 10} />
      <Sfx name="magic" at={s8 + 44} />
      <Sfx name="draw" at={s9 + 14} />
      <Sfx name="lock" at={s10 - 10} />
      <Sfx name="pop" at={f10 + (e10 - f10) * 0.3} />
      <Sfx name="pop" at={f10 + (e10 - f10) * 0.55} />
      <Sfx name="pop" at={f10 + (e10 - f10) * 0.78} />
      <Sfx name="boing" at={bump} />
      <Sfx name="laugh" at={endOf("D12-H")} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/nb4/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/nb4/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};
