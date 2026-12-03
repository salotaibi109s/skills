import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../room404/kit";
import { BlockKid, Box, Keyboard, keyPos, P } from "./Block";

/** Design sheet: the keyboard map + the block cast. */
export const BlockSheet: React.FC = () => {
  const [fx, fy, fz] = keyPos(1, 9, 70);
  const [sx, sy] = P(fx, fy, fz + 140);
  const [jx, jy] = P(...keyPos(2, 3, 70));
  const [tx, ty] = P(...keyPos(0, 10, 70));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #7FD3FF 0%, #BFE9FF 55%, #E9F7FF 100%)" }}>
      {/* floating blocks */}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform="translate(40 980) scale(0.55)">
          <Box x={-200} y={1200} z={600} w={160} d={160} h={160} c="#8AD36B" />
          <Box x={2300} y={1100} z={500} w={140} d={140} h={140} c="#FF8C42" />
          <Keyboard pressed={{ "1,9": 1, "2,3": 0.6 }} />
          <Box x={keyPos(0, 10)[0] - 40} y={keyPos(0, 10)[1] - 40} z={70} w={80} d={80} h={320} c="#9AA6B2" />
        </g>
        <g transform="translate(40 980) scale(0.55)">
          <BlockKid x={sx} y={sy} s={1} who="faisal" face="laugh" jump={1} armUp={0.8} hat={1} />
          <BlockKid x={jx} y={jy} s={1} who="joanna" face="shock" run={1.2} lean={12} />
          <BlockKid x={tx} y={ty - 320} s={1} who="stranger" face="grin" point={0.8} flip />
        </g>
        {/* floating password field */}
        <g transform="translate(520 120)">
          <rect x={0} y={0} width={560} height={110} rx={24} fill="#1B1B2A" opacity={0.85} />
          <text x={530} y={72} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={48} fill="#fff">
            كلمة السر:
          </text>
          <text x={40} y={78} fontFamily={FONT} fontWeight={800} fontSize={64} fill="#FFE14D" letterSpacing={10}>
            ••••
          </text>
        </g>
      </svg>
      {/* cast lineup panel */}
      <div style={{ position: "absolute", right: 30, top: 30, bottom: 30, width: 640, borderRadius: 40, background: "rgba(255,255,255,0.88)", border: "6px solid #1B1B2A" }}>
        <div dir="rtl" style={{ textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 54, color: "#1B1B2A", marginTop: 20 }}>
          عالم الكيبورد 🧱⌨️
        </div>
        <svg viewBox="0 0 640 900" width={640} height={900} style={{ position: "absolute", left: 0, top: 80 }}>
          <BlockKid x={110} y={560} s={1.05} who="dad" face="happy" />
          <BlockKid x={270} y={560} s={1.05} who="joanna" face="happy" armUp={0.5} />
          <BlockKid x={410} y={560} s={1.05} who="faisal" face="laugh" hat={1} />
          <BlockKid x={550} y={560} s={1.05} who="stranger" face="grin" flip />
          {[
            ["بابا", 110],
            ["جوانا", 270],
            ["فيصل", 410],
            ["الغريب", 550],
          ].map(([n, x]) => (
            <text key={n as string} x={x as number} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#1B1B2A">
              {n}
            </text>
          ))}
          <text x={320} y={720} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#444">
            مفاتيح ضخمة بحروف عربية · كل قفزة = حرف
          </text>
          <text x={320} y={765} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={28} fill="#444">
            حركة سريعة · ألوان لعبة فاتحة · لافا تحت المفاتيح
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
