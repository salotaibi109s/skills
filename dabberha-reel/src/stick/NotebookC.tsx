import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, spring, staticFile } from "remotion";
import data from "../data/nb3-timeline.json";
import mouthData from "../data/nb3-mouth.json";
import type { TimelineData } from "../lib/timing";
import { makeHome } from "../home/kit";
import { ease, Flash, FONT, musicLevel, Shot } from "../room404/kit";
import { Cam, Caption, Doodle, GROUND, INK, Page, RadialLines, Runner, Svg } from "./NotebookA";
import { Shikhbout } from "./Shikhbout";
import { StickHero } from "./Stick";

const T = data as TimelineData;
const { line, at, endOf, talkOf, Sfx } = makeHome(T, mouthData as Record<string, number[]>, "nb3");
const S = (id: string) => line(id).from;

export const Lollipop: React.FC<{ x: number; y: number; s: number; r?: number; f?: number }> = ({ x, y, s, r = 0, f = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-8} y={0} width={16} height={260} rx={6} fill="#fff" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-90} r={100} fill="#FF6FA8" stroke={INK} strokeWidth={8} />
    <path d="M0 -90 m0 0 a20 20 0 0 1 40 0 a40 40 0 0 1 -80 0 a60 60 0 0 1 120 0 a80 80 0 0 1 -160 0" stroke="#FFE14D" strokeWidth={14} fill="none" transform={`rotate(${f * 4} 0 -90)`} />
  </g>
);

/** The «stranger»: tall figure in a long coat and top hat with a huge grin. reveal 0..1 knocks the hat off. */
const Stranger: React.FC<{ x: number; y: number; s?: number; f: number; talk?: number; reach?: number; hair?: number; reveal?: number }> = ({ x, y, s = 1, f, talk = 0, reach = 0, hair = 0, reveal = 0 }) => {
  const head = -560;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={110} ry={14} fill="#000" opacity={0.1} />
      <g stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none">
        <path d="M-30 -230 L-60 0 M30 -230 L60 0" />
        <path d={`M-40 -430 L${-120 - reach * 30} ${-320 + reach * 20} L${-150 - reach * 140} ${-300 + reach * 40}`} />
      </g>
      <path d="M-80 -460 L80 -460 L120 -200 L-120 -200Z" fill="#4B2E83" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M0 -460 V-200" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((i) => <circle key={i} cx={14} cy={-420 + i * 70} r={8} fill="#FFD23F" />)}
      <circle cx={0} cy={head} r={92} fill="#fff" stroke={INK} strokeWidth={9} />
      <ellipse cx={-32} cy={head - 14} rx={11} ry={14} fill={INK} />
      <ellipse cx={32} cy={head - 14} rx={11} ry={14} fill={INK} />
      <path d={`M-56 ${head + 24} Q0 ${head + 80 + talk * 16} 56 ${head + 24}`} stroke={INK} strokeWidth={8} fill={talk > 0.2 ? INK : "#fff"} />
      <path d={`M-46 ${head + 30} h92`} stroke={INK} strokeWidth={4} opacity={talk > 0.2 ? 0 : 1} />
      {hair > 0 &&
        [-80, -60, 60, 82].map((hx, i) => (
          <path key={i} d={`M${hx} ${head - 70} q${(i % 2 ? 1 : -1) * 30} -10 ${(i % 2 ? 1 : -1) * 10} -40 q-20 -20 ${(i % 2 ? -1 : 1) * 10} -30`} stroke={INK} strokeWidth={10} fill="none" opacity={hair} transform={`rotate(${Math.sin(f / 3 + i) * 10} ${hx} ${head - 70})`} />
        ))}
      <g transform={`translate(${reveal * 260} ${-reveal * 380}) rotate(${reveal * 140} 0 ${head - 90})`}>
        <rect x={-110} y={head - 90} width={220} height={22} rx={8} fill={INK} />
        <rect x={-70} y={head - 250} width={140} height={170} fill={INK} />
        <rect x={-70} y={head - 120} width={140} height={22} fill="#FF6FA8" />
      </g>
    </g>
  );
};

const Chip: React.FC<{ n: string; t: string; k: number; color: string }> = ({ n, t, k, color }) => (
  <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 30px", borderRadius: 40, background: "#fff", border: `5px solid ${INK}`, boxShadow: "0 10px 0 rgba(0,0,0,0.15)", opacity: k, transform: `scale(${0.7 + 0.3 * k})`, fontFamily: FONT, fontWeight: 800, fontSize: 52, color: INK }}>
    <span style={{ width: 70, height: 70, borderRadius: 35, background: color, color: "#fff", display: "grid", placeItems: "center" }}>{n}</span>
    {t}
  </div>
);

export const NotebookC: React.FC = () => {
  const s2 = S("E02-L");
  const s3 = S("E03-Z");
  const s4 = S("E04-N");
  const s5 = S("E05-L");
  const s6 = S("E06-G");
  const s7 = S("E07-L");
  const s8 = S("E08-H");
  const pull = at("E09-Z") - 14;
  const s10 = S("E10-S");
  const s11 = S("E11-N");
  const s12 = S("E12-L");
  const f12 = at("E12-L");
  const e12 = endOf("E12-L");
  const s13 = S("E13-S");
  const endFrom = endOf("E13-S") + 40;
  const total = T.durationInFrames;
  const tk = (w: string) => (f: number) => talkOf(w, f);
  const [tL, tZ, tN, tH, tG] = ["L", "Z", "N", "H", "G"].map(tk);
  return (
    <AbsoluteFill style={{ background: "#FBFAF3" }}>
      {/* 1 HOOK: the stranger offers Lulu a giant lollipop */}
      <Shot from={0} to={s2}>
        {(f, l) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={560 + ease(l, 0, 60) * 40} fy={1150} z={1.5 - ease(l, 0, 60) * 0.25} f={f}>
                <Page tint="#F3F0E6" />
                <rect x={980} y={-600} width={600} height={3200} fill="#2A2A33" opacity={0.18} />
                <Stranger x={800} y={GROUND} f={f} talk={tG(f)} reach={0.6 + Math.sin(l / 10) * 0.1} />
                <Lollipop x={800 - 290} y={GROUND - 300} s={0.7} r={-10} f={f} />
                <StickHero x={330} y={GROUND} s={0.85} variant="lulu" expr="happy" armR={[60 + Math.sin(l / 8) * 10, 80]} />
              </Cam>
            </Svg>
            <Caption text="عندي حلاوة أكثر! 🍭" top={240} color="#7B3FE4" k={ease(f, at("E01-G"), at("E01-G") + 8)} />
          </AbsoluteFill>
        )}
      </Shot>
      {/* 2 flashback: hide and seek */}
      <Shot from={s2} to={s3}>
        {(f, l) => (
          <AbsoluteFill>
            <AbsoluteFill style={{ filter: "sepia(0.6)" }}>
              <Svg>
                <Cam fx={540} fy={1150} z={1.05} f={f}>
                  <Page />
                  <Doodle kind="tree" x={300} y={GROUND} s={1.3} />
                  <StickHero x={200} y={GROUND} s={0.8} variant="nouri" expr="laugh" armR={[150, 170]} armL={[-150, -170]} />
                  <Runner x={560 + l * 4} f={f} variant="lulu" expr="laugh" talk={tL(f)} dirn={1} speed={0.6} s={0.8} />
                  <StickHero x={380} y={GROUND} s={0.8} variant="zeko" expr="happy" armR={[120, 160]} />
                </Cam>
              </Svg>
            </AbsoluteFill>
            <div dir="rtl" style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center" }}>
              <span style={{ padding: "10px 30px", borderRadius: 30, background: "rgba(0,0,0,0.6)", color: "#fff", fontFamily: FONT, fontWeight: 800, fontSize: 46 }}>قبل دقيقة… ⏪ لعبة الغميمة</span>
            </div>
            {l < 6 && <Flash l={l} />}
          </AbsoluteFill>
        )}
      </Shot>
      {/* 3 the team searching */}
      <Shot from={s3} to={s4}>
        {(f) => (
          <Svg>
            <Cam fx={540} fy={1150} z={1.15} f={f}>
              <Page />
              <Doodle kind="tree" x={880} y={GROUND} />
              <StickHero x={260} y={GROUND} variant="zeko" expr="think" talk={tZ(f)} armR={[150, 180]} armL={[-40, -10]} />
              <StickHero x={540} y={GROUND} variant="nouri" flip expr="think" armR={[40, 150]} />
              <StickHero x={790} y={GROUND} variant="fahim" flip expr="shock" armR={[120, 140]} />
            </Cam>
          </Svg>
        )}
      </Shot>
      {/* 4 Lulu reaches… then remembers Nouri's rule */}
      <Shot from={s4} to={s5}>
        {(f, l) => {
          const mem = ease(f, at("E04-N") - 6, at("E04-N") + 8);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={480} fy={950} z={1.35} f={f}>
                  <Page tint="#F3F0E6" />
                  <Lollipop x={720} y={GROUND - 300} s={0.7} r={-10} f={f} />
                  <StickHero x={420} y={GROUND} variant="lulu" expr={mem > 0.5 ? "think" : "happy"} armR={[90 - mem * 70, 100 - mem * 80]} />
                </Cam>
                <g opacity={mem}>
                  <ellipse cx={560} cy={360} rx={380} ry={230} fill="#fff" opacity={0.95} stroke="#FFD23F" strokeWidth={10} />
                  {[0, 1, 2].map((i) => <circle key={i} cx={500 - i * 30} cy={620 + i * 46} r={26 - i * 7} fill="#fff" stroke="#FFD23F" strokeWidth={6} />)}
                  <defs>
                    <clipPath id="cBubble">
                      <ellipse cx={560} cy={360} rx={380} ry={230} />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#cBubble)">
                    <StickHero x={560} y={840} s={0.9} variant="nouri" expr="happy" glow={1} talk={tN(f)} armR={[150, 170]} />
                  </g>
                </g>
              </Svg>
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 5-6 "No!" — the stranger insists */}
      <Shot from={s5} to={s7}>
        {(f, l) => {
          const insist = f >= s6;
          const step = ease(l, 0, 14);
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={insist ? 560 : 520} fy={insist ? 1100 : 1150} z={insist ? 1.45 : 1.35} f={f} shake={insist ? 4 : 0} rot={insist ? 3 : 0}>
                  <Page tint="#EFEADD" />
                  <Stranger x={insist ? 760 - ease(f, s6, s6 + 30) * 80 : 800} y={GROUND} f={f} talk={tG(f)} reach={insist ? 1 : 0.4} />
                  <Lollipop x={(insist ? 760 - ease(f, s6, s6 + 30) * 80 : 800) - 290 - (insist ? 60 : 0)} y={GROUND - 300} s={0.7} r={-10} f={f} />
                  <StickHero x={330 - step * 60} y={GROUND} s={0.85} variant="lulu" expr={insist ? "shock" : "think"} talk={tL(f)} armR={insist ? [40, 20] : [130, 170]} armL={[-40, -20]} />
                </Cam>
              </Svg>
              {!insist && <Caption text="لا! ما أعرفك ✋" top={250} color="#E8414B" k={ease(f, at("E05-L"), at("E05-L") + 6)} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 7 she runs and shouts for her friends */}
      <Shot from={s7} to={s8}>
        {(f, l) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={540 - l * 10} fy={1150} z={1.1} f={f} shake={6}>
                <Page />
                <Runner x={420 - l * 16} f={f} variant="lulu" expr="shock" talk={tL(f)} speed={0.8} s={0.85} />
                <Stranger x={900 - l * 6} y={GROUND} s={0.9} f={f} reach={1} />
              </Cam>
              <RadialLines f={f} o={0.18} />
            </Svg>
            <Caption text="نووووري!! 📣" top={230} k={ease(f, at("E07-L"), at("E07-L") + 6)} />
          </AbsoluteFill>
        )}
      </Shot>
      {/* 8-9 the team arrives; Fahim spots the scribbly hair; Zeko pulls the hat */}
      <Shot from={s8} to={s10}>
        {(f) => {
          const hair = ease(f, at("E08-H") + 10, at("E08-H") + 30);
          const rev = ease(f, pull, pull + 16);
          const zoom = f >= at("E08-H") + 10 && f < pull;
          return (
            <AbsoluteFill>
              <Svg>
                <Cam fx={zoom ? 760 : 560} fy={zoom ? 760 : 1150} z={zoom ? 2.2 : 1.05} f={f} shake={Math.abs(f - pull - 16) < 8 ? 12 : 0}>
                  <Page />
                  {rev < 0.5 ? (
                    <Stranger x={760} y={GROUND} f={f} hair={hair} reveal={rev} />
                  ) : (
                    <g>
                      <Stranger x={760} y={GROUND} f={f} hair={0} reveal={rev} s={1} />
                      <rect x={560} y={GROUND - 720} width={400} height={740} fill="#FBFAF3" opacity={rev} />
                      <Shikhbout x={760} y={GROUND - 240} s={0.8} f={f} mood="silly" look={-1} />
                    </g>
                  )}
                  <StickHero x={150} y={GROUND} s={0.8} variant="lulu" expr={rev > 0.5 ? "shock" : "think"} />
                  <StickHero x={300} y={GROUND} s={0.8} variant="fahim" expr={hair > 0.5 ? "think" : "shock"} talk={tH(f)} armR={hair > 0.5 ? [100, 110] : [25, 10]} />
                  <StickHero x={460} y={GROUND} s={0.8} variant="zeko" expr={rev > 0.5 ? "shock" : "happy"} talk={tZ(f)} armR={f >= pull - 10 ? [100, 90] : [25, 10]} />
                </Cam>
              </Svg>
              {rev > 0.5 && <Caption text="شخبوووط؟!" top={240} k={ease(f, pull + 10, pull + 18)} />}
            </AbsoluteFill>
          );
        }}
      </Shot>
      {/* 10-11 Shikhbout just wanted a friend; Nouri reaches out */}
      <Shot from={s10} to={s12}>
        {(f) => (
          <Svg>
            <Cam fx={600} fy={1200} z={1.3} f={f}>
              <Page />
              <Shikhbout x={820} y={GROUND - 220} s={0.6} f={f} mood="silly" look={-1} />
              {f < s11 && [0, 1].map((i) => <path key={i} d="M0 -14 q-12 18 0 26 q12 -8 0 -26Z" fill="#7FD3FF" transform={`translate(${790 + i * 70} ${GROUND - 260 + ((f * 3) % 60)}) scale(1.4)`} />)}
              <StickHero x={560} y={GROUND} variant="nouri" flip expr="happy" glow={f >= s11 ? 1 : 0} talk={tN(f)} armL={f >= s11 ? [-70, -80] : [-25, -10]} />
              <StickHero x={330} y={GROUND} s={0.85} variant="lulu" flip expr="happy" />
              <StickHero x={160} y={GROUND} s={0.85} variant="zeko" flip expr="happy" />
            </Cam>
          </Svg>
        )}
      </Shot>
      {/* 12 the three rules */}
      <Shot from={s12} to={s13}>
        {(f) => (
          <AbsoluteFill>
            <Svg>
              <Cam fx={540} fy={1250} z={1.1} f={f}>
                <Page />
                <StickHero x={540} y={GROUND} variant="lulu" expr="happy" talk={tL(f)} armR={[150, 175]} />
              </Cam>
            </Svg>
            <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <Chip n="١" t="لا تروح مع غريب 🍭" k={ease(f, f12, f12 + 10)} color="#E8414B" />
              <Chip n="٢" t="ابعد واصرخ 📣" k={ease(f, f12 + (e12 - f12) * 0.33, f12 + (e12 - f12) * 0.33 + 10)} color="#7B3FE4" />
              <Chip n="٣" t="قل لكبير تثق فيه 🤝" k={ease(f, f12 + (e12 - f12) * 0.66, f12 + (e12 - f12) * 0.66 + 10)} color="#2E7D7A" />
            </div>
          </AbsoluteFill>
        )}
      </Shot>
      {/* 13 the joke: the lollipop is just paper */}
      <Shot from={s13} to={endFrom}>
        {(f, l) => {
          const yuck = f >= at("E13-S");
          return (
            <Svg>
              <Cam fx={600} fy={1150} z={1.5} f={f} shake={yuck && l < 30 ? 5 : 0}>
                <Page />
                <Lollipop x={650} y={GROUND - 260 - (yuck ? 0 : 60)} s={0.6} r={yuck ? 30 : -10} f={f} />
                <Shikhbout x={760} y={GROUND - 220} s={0.6} f={f} mood={yuck ? "sneeze" : "silly"} look={-1} />
                <StickHero x={360} y={GROUND} s={0.85} variant="lulu" flip expr="laugh" armR={[120, 160]} />
                <StickHero x={180} y={GROUND} s={0.85} variant="zeko" flip expr="laugh" />
                {yuck && <text x={760} y={GROUND - 520} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={80} fill={INK}>يع! 📄</text>}
              </Cam>
            </Svg>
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
                  <StickHero key={v} x={200 + i * 220} y={1560} s={0.8} variant={v} flip={i > 1} expr="laugh" glow={v === "nouri" ? 1 : 0} armR={[120, 160]} />
                ))}
                <Shikhbout x={980} y={1500} s={0.25} f={l} mood="silly" />
              </Svg>
              <div dir="rtl" style={{ position: "absolute", top: 340, left: 0, right: 0, textAlign: "center", fontFamily: FONT, transform: `scale(${k})` }}>
                <div style={{ fontWeight: 800, fontSize: 130, color: INK }}>أبطال الدفتر ✏️</div>
                <div style={{ marginTop: 20, display: "inline-block", padding: "12px 34px", borderRadius: 40, background: "#FFE0EC", color: INK, fontWeight: 800, fontSize: 48, border: `6px solid ${INK}` }}>لا تروح مع غريب… حتى لو عطاك حلاوة 🍭</div>
                <div style={{ marginTop: 30, fontWeight: 800, fontSize: 52, color: "#555" }}>ابنِ ذكاءك 💡</div>
              </div>
            </AbsoluteFill>
          );
        }}
      </Shot>

      <Sfx name="sting" at={4} />
      <Sfx name="sparkle" at={20} />
      <Sfx name="whoosh" at={s2} />
      <Sfx name="run" at={s2 + 20} />
      <Sfx name="gasp" at={s3 + 6} />
      <Sfx name="magic" at={at("E04-N") - 8} />
      <Sfx name="rumble" at={s6} />
      <Sfx name="run" at={s7} />
      <Sfx name="magnify" at={at("E08-H") + 10} />
      <Sfx name="whoosh" at={pull} />
      <Sfx name="boing" at={pull + 10} />
      <Sfx name="gasp" at={pull + 14} />
      <Sfx name="aww" at={s10 + 20} />
      <Sfx name="pop" at={f12} />
      <Sfx name="pop" at={f12 + (e12 - f12) * 0.33} />
      <Sfx name="pop" at={f12 + (e12 - f12) * 0.66} />
      <Sfx name="sneeze" at={at("E13-S") + 4} />
      <Sfx name="laugh" at={endOf("E13-S")} />
      <Sfx name="jingle" at={endFrom} />
      {T.audio.vo && T.scenes.map((s) => <Audio key={s.id} name={`VO ${s.id}`} src={staticFile(`audio/nb3/vo/${s.id}.mp3`)} from={s.from + s.voFrom} />)}
      {T.audio.music && <Audio src={staticFile("audio/nb3/music/theme.mp3")} loop volume={(f) => musicLevel(T, f)} />}
    </AbsoluteFill>
  );
};
