import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../room404/kit";
import { StickHero, type StickVariant } from "./Stick";

const OPTIONS: { v: StickVariant; name: string; idea: string }[] = [
  { v: "fahim", name: "فهيم", idea: "نظارة + خصلة «؟» + فيونكة صفرا" },
  { v: "nouri", name: "نوري", idea: "راسه لمبة… تنوّر لما تجيه فكرة 💡" },
  { v: "zeko", name: "زيكو", idea: "كاب برتقالي + شنطة مغامرات" },
];

export const StickSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FBFAF5", backgroundImage: "repeating-linear-gradient(#FBFAF5 0 58px, #E3EAF2 58px 60px)" }}>
    <div dir="rtl" style={{ position: "absolute", top: 34, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 60, color: "#111" }}>
      شخصية سلسلة الستيك مان · ٣ خيارات
    </div>
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      {OPTIONS.map((o, i) => {
        const cx = 1600 - i * 640;
        return (
          <g key={o.v}>
            <rect x={cx - 300} y={130} width={600} height={840} rx={36} fill="#fff" stroke="#111" strokeWidth={4} strokeDasharray="14 10" />
            <StickHero x={cx - 150} y={720} s={0.62} variant={o.v} expr="happy" armR={[115, 155]} />
            <StickHero x={cx + 10} y={720} s={0.62} variant={o.v} expr="think" glow={1} armR={[40, 150]} armL={[-20, -10]} />
            <StickHero x={cx + 170} y={720} s={0.62} variant={o.v} expr="shock" armL={[-112, -150]} armR={[112, 150]} legL={[-20, -10]} legR={[20, 10]} />
          </g>
        );
      })}
    </svg>
    {OPTIONS.map((o, i) => (
      <div key={o.v} dir="rtl" style={{ position: "absolute", top: 760, left: 1600 - i * 640 - 290, width: 580, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontWeight: 800, fontSize: 64, color: "#111" }}>
          {["أ", "ب", "ج"][i]}) {o.name}
        </div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "#444", lineHeight: 1.3 }}>{o.idea}</div>
      </div>
    ))}
    <div dir="rtl" style={{ position: "absolute", bottom: 40, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 32, color: "#555" }}>
      الوضعيات: عادي · يفكّر · مصدوم — خطوط سودا عريضة + لون واحد مميز لكل شخصية
    </div>
  </AbsoluteFill>
);
