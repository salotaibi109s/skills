import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import { SANS } from "./kit";

const SERIF = loadAmiri("normal", { weights: ["400", "700"], subsets: ["arabic"] }).fontFamily;
const shadow = "0 4px 30px rgba(0,0,0,0.65), 0 0 2px rgba(0,0,0,0.5)";

export type SaduTitleProps = { kind: "main" | "chapter" | "end"; text: string; sub?: string; vertical?: boolean };

// Transparent title cards for the «خيط» film; rendered as PNG stills and laid over the footage.
export const SaduTitle: React.FC<SaduTitleProps> = ({ kind, text, sub, vertical }) => {
  if (kind === "main")
    return (
      <AbsoluteFill dir="rtl" style={{ alignItems: "center", justifyContent: "center", color: "#F6EEDF" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 230, lineHeight: 1, textShadow: shadow }}>{text}</div>
        <div style={{ width: 360, height: 4, marginTop: 34, borderRadius: 4, background: "linear-gradient(90deg, transparent, #C8102E 20%, #E23A3A 50%, #C8102E 80%, transparent)", boxShadow: "0 0 18px rgba(226,58,58,0.8)" }} />
        {sub ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 34, marginTop: 26, letterSpacing: 2, opacity: 0.85, textShadow: shadow }}>{sub}</div> : null}
      </AbsoluteFill>
    );
  if (kind === "chapter")
    return (
      <AbsoluteFill dir="rtl" style={{ alignItems: "flex-start", justifyContent: "flex-end", padding: vertical ? "0 90px 470px 0" : "0 140px 120px 0", color: "#F6EEDF" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, letterSpacing: 3, opacity: 0.8, textShadow: shadow }}>{sub}</div>
          <div style={{ fontFamily: SERIF, fontWeight: 400, fontSize: 96, lineHeight: 1.15, textShadow: shadow }}>{text}</div>
          <div style={{ width: 120, height: 3, marginTop: 10, borderRadius: 3, background: "#D42A2A", boxShadow: "0 0 12px rgba(226,58,58,0.7)" }} />
        </div>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill dir="rtl" style={{ alignItems: "center", justifyContent: "center", color: "#F6EEDF" }}>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: vertical ? 96 : 120, textAlign: "center", padding: "0 60px", textShadow: shadow }}>{text}</div>
    </AbsoluteFill>
  );
};
