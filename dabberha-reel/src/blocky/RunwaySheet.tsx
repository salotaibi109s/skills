import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "../room404/kit";
import { BlockKid } from "./Block";
import { cam0, proj, Runway, Sky, Streaks, Trail } from "./Runway";

/** Test frame: chase camera behind Faisal sprinting down the keyboard runway. */
export const RunwaySheet: React.FC<{ variant?: number }> = ({ variant = 0 }) => {
  const f = 40;
  const runnerY = 2.0;
  const c = { ...cam0, y: runnerY - 3.2 };
  const feet = proj(c, 0, runnerY, 0.43)!;
  const sc = c.f / (runnerY - c.y);
  const jo = proj(c, -1.2, runnerY + 2.4, 0.43)!;
  const scj = c.f / (runnerY + 2.4 - c.y);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sky f={f} c={c} />
        <Runway c={c} r0={-4} r1={34} pressed={(r, col) => (col === 2 && r < 2 ? 1 : r === 4 && col === 1 ? 1 : 0)} />
        <Trail c={c} x={0} y0={c.y} y1={runnerY} />
        {variant === 0 && <BlockKid x={jo[0]} y={jo[1]} s={scj / 210} who="joanna" back run={f * 0.9 + 1} lean={8} />}
        <BlockKid x={feet[0]} y={feet[1]} s={sc / 210} who="faisal" back run={f * 0.9} lean={10} hat={1} />
        <Streaks f={f} c={c} o={0.45} />
      </svg>
      <div dir="rtl" style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 110, color: "#FFE14D", textShadow: "0 8px 0 #1B1B2A, 5px 5px 0 #1B1B2A, -5px -5px 0 #1B1B2A, 5px -5px 0 #1B1B2A, -5px 5px 0 #1B1B2A", transform: "rotate(-4deg)" }}>
        +١ حرف! 🔑
      </div>
      <div dir="rtl" style={{ position: "absolute", bottom: 120, left: 120, right: 120, padding: "18px 30px", borderRadius: 30, background: "rgba(27,27,42,0.85)", border: "5px solid #FFE14D", display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: FONT, fontWeight: 800 }}>
        <span style={{ color: "#fff", fontSize: 50 }}>كلمة السر:</span>
        <span style={{ color: "#FFE14D", fontSize: 64, letterSpacing: 12 }}>••••</span>
      </div>
    </AbsoluteFill>
  );
};
