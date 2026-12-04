import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { SANS } from "./kit";

/**
 * Storyboard stills for the «عندك شغلة؟ دبّرها!» ad: one generated key frame per scene (frame index = scene),
 * with the real logo, real store screens and the on-screen Arabic text laid over it as they will be in the edit.
 */
const NAVY = "#0F2A44";
const CYAN = "#1D9A9A";
type Scene = { img: string; t: string; head?: string; sub?: string; logo?: boolean; phone?: string; tags?: string[] };
const SCENES: Scene[] = [
  { img: "01-chaos", t: "0–3.5s", head: "عندك شغلة؟!" },
  { img: "02-portal", t: "3.5–8s", sub: "ليش تدوّر في كل مكان؟" },
  { img: "03-reveal", t: "8–11s", logo: true, sub: "خدمات متنوعة في مكان واحد" },
  { img: "04-gov", t: "11–16s", tags: ["معاملات", "تجديد", "توثيق"] },
  { img: "05-business", t: "16–20s", tags: ["سجل تجاري", "عمل حر", "متجر إلكتروني"] },
  { img: "06-creator", t: "20–24s", tags: ["قناة", "محتوى", "تحليل أداء"] },
  { img: "07-ai", t: "24–28s", tags: ["فريق ذكاء اصطناعي", "تدريب"] },
  { img: "08-creative", t: "28–34s", tags: ["هوية", "موشن", "دعم وتمويل"] },
  { img: "09-phone", t: "34–40s", phone: "04-category-gov.png", sub: "dabbirha.online" },
  { img: "10-finale", t: "40–45s", logo: true, head: "عندك شغلة؟ دبّرها!", sub: "dabbirha.online" },
];
export const AD_BOARD_COUNT = SCENES.length;

export const AdBoard: React.FC = () => {
  const f = useCurrentFrame();
  const s = SCENES[Math.min(f, SCENES.length - 1)];
  return (
    <AbsoluteFill style={{ background: NAVY, fontFamily: SANS }}>
      <Img src={staticFile(`ad/frames/${s.img}.jpg`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(15,42,68,0.35) 0%, rgba(15,42,68,0) 25%, rgba(15,42,68,0) 55%, rgba(15,42,68,0.85) 100%)" }} />
      <div style={{ position: "absolute", top: 70, left: 60, padding: "6px 18px", borderRadius: 999, background: "rgba(0,0,0,0.45)", color: "#fff", fontSize: 26, direction: "ltr" }}>
        {f + 1}/10 · {s.t}
      </div>
      {s.logo && (
        <div style={{ position: "absolute", left: 0, right: 0, top: s.head ? 560 : 620, display: "flex", justifyContent: "center" }}>
          <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 460, height: 460, filter: `drop-shadow(0 0 60px ${CYAN})` }} />
        </div>
      )}
      {s.phone && (
        <div style={{ position: "absolute", left: 540 - 230, top: 470, width: 460, height: 960, borderRadius: 56, background: "#111", padding: 12, boxShadow: `0 0 80px ${CYAN}88` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 46, overflow: "hidden", position: "relative" }}>
            <Img src={staticFile(`ad/screens/${s.phone}`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            <div style={{ position: "absolute", left: 296, top: 486, width: 70, height: 70, borderRadius: 35, border: `5px solid ${CYAN}`, boxShadow: `0 0 30px ${CYAN}` }} />
          </div>
        </div>
      )}
      {s.head && (
        <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: s.logo ? 1080 : 1180, textAlign: "center", color: "#fff", fontWeight: 800, fontSize: 104, textShadow: "0 8px 40px rgba(0,0,0,0.7)" }}>
          {s.head}
        </div>
      )}
      {s.tags && (
        <div dir="rtl" style={{ position: "absolute", left: 60, right: 140, top: 1240, display: "flex", flexWrap: "wrap", gap: 18, justifyContent: "center" }}>
          {s.tags.map((t, i) => (
            <div key={t} style={{ padding: "12px 30px 18px", borderRadius: 22, background: i === 0 ? CYAN : "rgba(255,255,255,0.14)", border: `2px solid ${CYAN}`, color: "#fff", fontWeight: 800, fontSize: 52, backdropFilter: "blur(8px)" }}>
              {t}
            </div>
          ))}
        </div>
      )}
      {s.sub && (
        <div dir={s.sub.startsWith("dabbirha") ? "ltr" : "rtl"} style={{ position: "absolute", left: 60, right: 60, top: s.head ? 1250 : 1460, textAlign: "center", color: s.sub.startsWith("dabbirha") ? "#7FE3E3" : "#fff", fontWeight: 800, fontSize: s.sub.startsWith("dabbirha") ? 64 : 64, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>
          {s.sub}
        </div>
      )}
    </AbsoluteFill>
  );
};
