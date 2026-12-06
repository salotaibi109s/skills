import React from "react";
import { AbsoluteFill } from "remotion";
import { CharDefs, Kid } from "../joanna/chars";
import { FONT } from "../room404/kit";

const INK = "#2B2140";
const outline = (c: string, w: number) => Array.from({ length: 16 }).map((_, i) => `${Math.round(Math.cos((i / 16) * Math.PI * 2) * w)}px ${Math.round(Math.sin((i / 16) * Math.PI * 2) * w)}px 0 ${c}`).join(",");

/** Erupting volcano + cracked ground, drawn for a 1280x720 frame. */
const Scene: React.FC<{ v: "A" | "B" }> = ({ v }) => (
  <g>
    <defs>
      <linearGradient id="thSky" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor={v === "A" ? "#3A1C3F" : "#FF7A2F"} />
        <stop offset="100%" stopColor={v === "A" ? "#FF7A2F" : "#FFD08A"} />
      </linearGradient>
      <radialGradient id="thGlow">
        <stop offset="0%" stopColor="#FFE27A" stopOpacity={0.9} />
        <stop offset="100%" stopColor="#FF5A1F" stopOpacity={0} />
      </radialGradient>
    </defs>
    <rect width={1280} height={720} fill="url(#thSky)" />
    <circle cx={330} cy={250} r={300} fill="url(#thGlow)" />
    {/* ash clouds */}
    {[[250, 140, 110], [380, 90, 90], [170, 70, 80], [330, 30, 70]].map(([x, y, r], i) => (
      <circle key={i} cx={x} cy={y} r={r} fill="#4A4250" opacity={0.85} />
    ))}
    {/* volcano */}
    <path d="M-40 720 L240 300 L420 300 L720 720Z" fill="#5E4A3E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M240 300 Q330 270 420 300 L400 330 Q330 310 260 330Z" fill="#3E2F26" />
    {/* lava */}
    <path d="M300 310 Q270 450 200 560 Q160 640 120 720 L190 720 Q230 600 300 470 Q330 400 330 320Z" fill="#FF5A1F" stroke="#A8300E" strokeWidth={5} />
    <path d="M350 315 Q390 440 470 560 Q520 640 560 720 L490 720 Q440 620 380 470Z" fill="#FF7A2F" stroke="#A8300E" strokeWidth={5} />
    {/* sparks */}
    {Array.from({ length: 18 }).map((_, i) => {
      const a = -Math.PI / 2 + (i - 9) * 0.12;
      const d = 80 + (i % 5) * 45;
      return <circle key={i} cx={330 + Math.cos(a) * d * 1.6} cy={290 + Math.sin(a) * d} r={9 + (i % 3) * 4} fill={i % 2 ? "#FFE14D" : "#FF7A2F"} />;
    })}
    {/* cracked ground front */}
    <path d="M0 640 H1280 V720 H0Z" fill="#8A6238" />
    <path d="M760 640 l30 25 l-25 20 l35 35 M1100 640 l-20 30 l30 20 l-15 30" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

export const LessonThumb: React.FC<{ v: "A" | "B" }> = ({ v }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <svg viewBox="0 0 1280 720" width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
      <CharDefs />
      <Scene v={v} />
      {/* Joanna, shocked, pointing at the volcano */}
      <Kid x={545} y={1060} s={0.8} who="joanna" glasses="pink" expr={v === "A" ? "shock" : "happy"} blink={0} look={[-0.8, -0.3]} armR={v === "A" ? { target: [-150, -820] } : { a: 150, b: 170 }} armL={v === "A" ? { target: [-300, -640] } : { target: [-320, -700] }} />
    </svg>
    <div dir="rtl" style={{ position: "absolute", right: 24, top: 40, width: 500, textAlign: "center", fontFamily: FONT }}>
      <div style={{ display: "inline-block", padding: "8px 30px", borderRadius: 22, background: "#2E7D5B", color: "#fff", fontWeight: 800, fontSize: 46, transform: "rotate(-3deg)", boxShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>علوم ثالث 📚</div>
      <div style={{ marginTop: 24, fontWeight: 800, fontSize: 112, lineHeight: 1.08, color: "#fff", textShadow: `${outline(INK, 9)}, 0 12px 0 ${INK}` }}>
        الزلازل
        <br />
        <span style={{ color: "#FFE14D" }}>والبراكين</span>
      </div>
      <div style={{ marginTop: 26, display: "inline-block", padding: "10px 34px", borderRadius: 24, background: "#E8417A", color: "#fff", fontWeight: 800, fontSize: 44, whiteSpace: "nowrap", boxShadow: "0 8px 0 rgba(0,0,0,0.25)" }}>{v === "A" ? "ليش يصير الزلزال؟ 🌋" : "شرح كامل + مراجعة ✅"}</div>
    </div>
  </AbsoluteFill>
);
export const LessonThumbA: React.FC = () => <LessonThumb v="A" />;
export const LessonThumbB: React.FC = () => <LessonThumb v="B" />;
