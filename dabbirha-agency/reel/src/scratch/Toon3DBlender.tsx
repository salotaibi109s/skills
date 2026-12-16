import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { SANS } from "./kit";

// Arabic caption layer over the Blender test render (public/toon3d/blender-test.mp4, 24 fps, 120 frames).
const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });

const LINES: { from: number; to: number; who: "me" | "bot"; words: string[] }[] = [
  { from: 4, to: 34, who: "me", words: ["رجعت", "من", "الإجازة!"] },
  { from: 36, to: 80, who: "bot", words: ["جهّزت", "لك", "فيديوهات", "الأسبوع…", "تنتظر", "موافقتك"] },
  { from: 92, to: 120, who: "me", words: ["كلها؟!"] },
];

const WHO = {
  me: { label: "أنا", color: "#ffb36b" },
  bot: { label: "كلود", color: "#d97757" },
};

export const Toon3DBlender: React.FC = () => {
  const f = useCurrentFrame();
  const line = LINES.find((l) => f >= l.from && f < l.to);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("toon3d/blender-test.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {line && (
        <AbsoluteFill>
          <div style={{ position: "absolute", bottom: 470, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div dir="rtl" style={{ padding: "6px 22px 10px", borderRadius: 30, background: WHO[line.who].color, color: "#141413", fontFamily: SANS, fontWeight: 700, fontSize: 30, opacity: ease(f, line.from, line.from + 4) }}>
              {WHO[line.who].label}
            </div>
          </div>
          <div dir="rtl" style={{ position: "absolute", bottom: 300, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.26em", fontFamily: SANS, fontWeight: 700, fontSize: 74, lineHeight: 1.3, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.75)" }}>
            {line.words.map((w, i) => {
              const t = line.from + 2 + i * Math.max(3, Math.floor((line.to - line.from - 10) / line.words.length));
              const p = ease(f, t, t + 5);
              return (
                <span key={i} style={{ opacity: p, translate: `0px ${(1 - p) * 24}px`, color: i === line.words.length - 1 ? WHO[line.who].color : "#fff" }}>
                  {w}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
