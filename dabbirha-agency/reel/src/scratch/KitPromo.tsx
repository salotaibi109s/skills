import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/kitpromo-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * Promo for the AI content-agency kit (4 agents, 3 commands, 22 skills, 14 guides, 1 template).
 * Dark 'aurora' template (new look: aurora glow, gradient-border cards, segmented header, boxed captions), same motion language as DubReach (kinetic words, pop, push-in, blur cut, word-synced captions).
 * Account numbers (2,500 followers, 10K likes, < 1 month) are the owner's statement 2026-12-09; 82.9K from TikTok analytics 2026-12-08.
 */
export const kitTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(kitTimeline, "audio/kitpromo");

const L = {
  bg: "#07070C",
  ink: "#F4F2FF",
  ink2: "#A9A6BD",
  muted: "#6E6B80",
  card: "#12121B",
  line: "rgba(255,255,255,0.12)",
  coral: "#FF7A59",
  teal: "#2EE6C5",
  amber: "#FFC94D",
  purple: "#9B7BFF",
  sky: "#5AA9FF",
  ok: "#3BE38B",
  no: "#FF5A6A",
  term: "#0B0B12",
};
const ACC: Record<string, string> = { H1: L.coral, H2: L.no, H3: L.purple, S1: L.sky, P1: L.amber, P2: L.teal, V1: L.purple, W1: L.ok, S6: L.sky, S7: L.coral };
const CHAP: Record<string, [string, string]> = { H1: ["", "أقل من شهر"], H2: ["", "أقل من شهر"], H3: ["", "أقل من شهر"], S1: ["01", "الدليل"], P1: ["02", "الطريق الطويل"], P2: ["02", "الطريق المختصر"], V1: ["03", "داخل الملف"], W1: ["04", "لمين؟"], S6: ["04", "للأمانة"], S7: ["05", "العرض"] };
const smooth = (x: number) => x * x * (3 - 2 * x);
const outC = (x: number) => 1 - Math.pow(1 - x, 3);

const ICON: Record<string, string[]> = {
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  camera: ["M3 8h4l2-3h6l2 3h4v11H3z", "M12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z"],
  zip: ["M6 2h9l5 5v15H6z", "M14 2v6h6", "M10 4h2", "M10 7h2", "M10 10h2", "M9.5 13h3v4h-3z"],
  bulb: ["M9 18h6", "M10 21h4", "M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"],
  pen: ["M4 20l4-1 11-11-3-3L5 16z"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14"],
  send: ["M3 11l18-8-8 18-2-8z"],
  play: ["M8 6l11 6-11 6z"],
  book: ["M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z", "M20 4h-6", "M20 4v14h-6"],
  info: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M12 11v6", "M12 7.5v.5"],
  card: ["M3 6h18v12H3z", "M3 10h18", "M7 15h4"],
  clock: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M12 7v5l3 2"],
  arrowUp: ["M12 20V5", "M6 11l6-6 6 6"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  terminal: ["M3 5h18v14H3z", "M7 10l3 2-3 2", "M12 15h5"],
  layers: ["M12 3l9 5-9 5-9-5z", "M3 13l9 5 9-5"],
  x: ["M6 6l12 12", "M18 6L6 18"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number; fill?: string }> = ({ n, size = 32, color = L.ink, w = 2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ light look
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: L.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1.5px, transparent 1.5px)", backgroundSize: "44px 44px", backgroundPosition: `0px ${(f * 0.4) % 44}px`, maskImage: "radial-gradient(ellipse at 50% 40%, black 0%, transparent 70%)" }} />
    <div style={{ position: "absolute", left: -300 + Math.sin(f / 80) * 160, top: -200 + Math.cos(f / 95) * 120, width: 1100, height: 1100, borderRadius: "50%", background: `radial-gradient(circle, ${acc}55 0%, ${acc}00 65%)`, filter: "blur(40px)" }} />
    <div style={{ position: "absolute", right: -360 + Math.cos(f / 70) * 160, top: 900 + Math.sin(f / 85) * 140, width: 1200, height: 1200, borderRadius: "50%", background: "radial-gradient(circle, #5B3DF544 0%, #5B3DF500 65%)", filter: "blur(40px)" }} />
    <div style={{ position: "absolute", left: 140, right: 140, top: -200, height: 900, background: "linear-gradient(180deg, rgba(255,255,255,0.07), rgba(255,255,255,0))", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)", opacity: 0.6 }} />
    {Array.from({ length: 30 }).map((_, k) => {
      const x = random(`dx${k}`) * 1080;
      const y = 1920 - ((f * (0.3 + random(`ds${k}`) * 0.8) + random(`dy${k}`) * 1920) % 2000);
      const s = 2 + random(`dz${k}`) * 3;
      return <div key={k} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: k % 5 ? "rgba(255,255,255,0.45)" : acc, boxShadow: k % 5 ? undefined : `0 0 10px ${acc}` }} />;
    })}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; acc?: string; on?: boolean }> = ({ children, style, acc = L.coral, on }) => {
  const r = typeof style?.borderRadius === "number" ? style.borderRadius : 30;
  const w = typeof style?.width === "number" ? style.width : undefined;
  const h = typeof style?.height === "number" ? style.height : undefined;
  return (
    <div style={{ borderRadius: r, padding: 2, width: w, height: h, boxSizing: "border-box", background: on ? `linear-gradient(135deg, ${acc}, ${acc}22 55%, ${acc})` : "linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.04) 50%, rgba(255,255,255,0.16))", boxShadow: on ? `0 0 70px ${acc}55` : "0 30px 80px rgba(0,0,0,0.6)" }}>
      <div style={{ ...style, width: w ? w - 4 : undefined, height: h ? h - 4 : style?.height, borderRadius: r - 2, background: on ? `linear-gradient(160deg, ${acc}26, #101019 55%)` : "linear-gradient(160deg, #1A1A25, #0E0E15)", boxSizing: "border-box" }}>{children}</div>
    </div>
  );
};
const Kinetic: React.FC<{ text: string; f: number; t: number; size?: number; color?: string; top: number }> = ({ text, f, t, size = 110, color = L.ink, top }) => (
  <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", fontFamily: SANS, fontWeight: 700, fontSize: size, lineHeight: 1.15, color }}>
    {text.split(" ").map((w, i) => {
      const p = spring({ frame: f - t - i * 4, fps: 30, config: { damping: 14, stiffness: 160, mass: 0.7 } });
      return (
        <span key={i} style={{ display: "inline-block", opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 60}px`, filter: p < 0.95 ? `blur(${(1 - p) * 14}px)` : undefined }}>
          {w}
        </span>
      );
    })}
  </div>
);
const Cam: React.FC<{ l: number; d: number; children: React.ReactNode; from?: number; to?: number }> = ({ l, d, children, from = 1.06, to = 1 }) => {
  const t = smooth(Math.min(1, l / Math.max(1, d)));
  return <AbsoluteFill style={{ scale: String(from + (to - from) * t), transformOrigin: "50% 42%" }}>{children}</AbsoluteFill>;
};
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const count = (f: number, a: number, b: number, to: number) => to * outC(interpolate(f, [a, b], [0, 1], clamp));
const Chip: React.FC<{ text: string; color: string; p: number; size?: number; solid?: boolean; mono?: boolean }> = ({ text, color, p, size = 48, solid, mono }) => (
  <div style={{ padding: "10px 30px 16px", borderRadius: 22, border: `2.5px solid ${color}`, background: solid ? color : `${color}14`, fontFamily: mono ? MONO : SANS, fontWeight: 700, fontSize: size, color: solid ? L.bg : L.ink, scale: String(p), opacity: Math.min(1, p * 1.5), whiteSpace: "nowrap", direction: mono ? "ltr" : "rtl" }}>{text}</div>
);
const Terminal: React.FC<{ text: string; cursor: boolean; width?: number; size?: number; hidden?: boolean }> = ({ text, cursor, width = 860, size = 70, hidden }) => (
  <div style={{ width, borderRadius: 28, background: L.term, boxShadow: "0 40px 90px rgba(0,0,0,0.7)", border: "1.5px solid rgba(255,255,255,0.12)", overflow: "hidden", direction: "ltr" }}>
    <div style={{ display: "flex", gap: 12, padding: "20px 26px", background: "#232329" }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
      ))}
      <div style={{ marginLeft: 20, fontFamily: MONO, fontSize: 24, color: "#8A8A92" }}>claude</div>
    </div>
    <div style={{ padding: "34px 40px 44px", fontFamily: MONO, fontSize: size, color: "#F5F3EE", display: "flex", alignItems: "center", gap: 18 }}>
      <span style={{ color: L.coral }}>›</span>
      {hidden ? <span style={{ filter: "blur(14px)", color: "#F5F3EE" }}>/produce</span> : <span>{text}</span>}
      <span style={{ width: size * 0.5, height: size * 0.95, background: L.coral, opacity: cursor ? 1 : 0 }} />
    </div>
  </div>
);

// ------------------------------------------------------------ header + captions
const Header: React.FC<{ f: number; id: string; acc: string }> = ({ f, id, acc }) => {
  const [n, t] = CHAP[id];
  const p = pop(f, start(id) + 2, 30, 200, 14);
  const cur = n ? Number(n) : 0;
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ display: "flex", gap: 10, direction: "rtl" }}>
        {[1, 2, 3, 4, 5].map((k) => (
          <div key={k} style={{ width: k === cur ? 90 : 46, height: 8, borderRadius: 4, background: k < cur ? `${acc}88` : k === cur ? acc : "rgba(255,255,255,0.14)", boxShadow: k === cur ? `0 0 16px ${acc}` : undefined }} />
        ))}
      </div>
      <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 14, padding: "8px 26px 12px", borderRadius: 40, background: "rgba(255,255,255,0.06)", border: "1.5px solid rgba(255,255,255,0.12)", opacity: Math.min(1, p * 1.4), scale: String(0.9 + 0.1 * p) }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: acc, boxShadow: `0 0 12px ${acc}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: L.ink }}>{t}</div>
      </div>
    </div>
  );
};
const ALL: Word[] = kitTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
const CHUNKS: Word[][] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ALL) {
    cur.push(w);
    if (cur.length >= 4 || /[،,.؟?!…:]»?$/.test(w.raw ?? w.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{ f: number; acc: string }> = ({ f, acc }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 30) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1560, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 64, lineHeight: 1.4 }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? L.bg : L.ink, background: active ? acc : "transparent", borderRadius: 16, padding: "0 14px 8px", boxShadow: active ? `0 0 40px ${acc}88` : undefined, unicodeBidi: "isolate", textShadow: active ? undefined : "0 4px 20px rgba(0,0,0,0.8)" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:؟…]+$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes (sales arc: proof → long road → shortcut → value stack → who → honesty → offer)
type SP = { f: number; l: number; d: number; acc: string };
const THUMBS = ["v0", "v1", "v2", "v3", "v6", "v4"];
const AGENTS: [string, string][] = [["bulb", "مسوّق"], ["pen", "كاتب"], ["film", "مصمم"], ["send", "ناشر"]];
const Strike: React.FC<{ p: number; size: number }> = ({ p, size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0 }}>
    <path d="M4 4L20 20" stroke={L.no} strokeWidth={2.2} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);
const drawIn = (f: number, t: number) => interpolate(f, [t, t + 8], [0, 1], clamp);

const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => {
    const a = start("H1") + 2;
    const b = at("H1", "متابع") + 8;
    const n = count(f, a, b, 2500);
    const stamp = pop(f, at("H1", "شهر") - 3, 30, 260, 9);
    const draw = interpolate(f, [a, b + 10], [1, 0], clamp);
    const shake = f > b && f < b + 10 ? Math.sin(f * 3) * 8 * (1 - (f - b) / 10) : 0;
    return (
      <Cam l={l} d={d} from={1.12} to={1}>
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, a, 30, 220, 13)) }}>
          <Card acc={acc} on style={{ padding: "14px 34px", display: "flex", alignItems: "center", gap: 14 }}>
            <Ic n="user" size={44} color={acc} />
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: L.ink }}>متابعين الحساب</span>
          </Card>
        </div>
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 300, lineHeight: 1, color: L.ink, direction: "ltr", translate: `${shake}px 0px` }}>{fmt(n)}</div>
        <svg width={900} height={260} viewBox="0 0 900 260" style={{ position: "absolute", left: 90, top: 760 }}>
          <path d="M0 240 C 180 236, 300 220, 420 180 S 640 90, 900 10" fill="none" stroke={acc} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} />
        </svg>
        {stamp > 0.01 && (
          <div style={{ position: "absolute", top: 1080, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ padding: "4px 46px 18px", border: `9px solid ${acc}`, borderRadius: 26, color: acc, background: L.bg, fontFamily: SANS, fontWeight: 700, fontSize: 120, rotate: "-6deg", scale: String(2.2 - 1.2 * stamp), opacity: Math.min(1, stamp * 1.4) }}>أقل من شهر</div>
          </div>
        )}
      </Cam>
    );
  },
  H2: ({ f, l, d }) => {
    const items: [string, string, string][] = [["اصور", "camera", "تصوير"], ["امونتج", "film", "مونتاج"], ["اكتب", "pen", "سكربت"]];
    return (
      <Cam l={l} d={d}>
        <Kinetic text="بدون" f={f} t={start("H2") + 2} size={150} top={300} />
        <div dir="rtl" style={{ position: "absolute", top: 600, left: 60, right: 60, display: "flex", justifyContent: "center", gap: 36 }}>
          {items.map(([cue, ic, lb]) => {
            const t = at("H2", cue) - 4;
            return (
              <div key={cue} style={{ scale: String(pop(f, t - 6, 30, 220, 12)), display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
                <Card style={{ width: 270, height: 270, borderRadius: 70, display: "grid", placeItems: "center", position: "relative" }}>
                  <Ic n={ic} size={150} color={L.ink2} w={1.5} />
                  <Strike p={drawIn(f, t)} size={270} />
                </Card>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, color: f >= t ? L.no : L.ink, textDecoration: f >= t + 4 ? "line-through" : undefined }}>{lb}</div>
              </div>
            );
          })}
        </div>
      </Cam>
    );
  },
  H3: ({ f, l, d, acc }) => {
    const t0 = at("H3", "فريق") - 4;
    const tf = at("H3", "اعطيك") - 4;
    const tz = at("H3", "نفسه") - 3;
    const zip = pop(f, tf - 6, 30, 200, 12);
    const pulse = f >= tz ? 1 + 0.08 * Math.max(0, 1 - (f - tz) / 10) : 1;
    const pos: [number, number][] = [[-330, -330], [330, -330], [-330, 330], [330, 330]];
    return (
      <Cam l={l} d={d} from={1} to={1.06}>
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(zip * pulse) }}>
          <Card acc={acc} on={f >= tz} style={{ width: 360, height: 440, display: "grid", placeItems: "center" }}>
            <Ic n="zip" size={240} color={acc} w={1.3} />
          </Card>
        </div>
        {AGENTS.map(([ic, name], k) => {
          const p = interpolate(f, [tf + k * 3, tf + k * 3 + 16], [0, 1], { ...clamp, easing: (q) => q * q });
          const vis = pop(f, t0 + k * 4, 30, 220, 12);
          if (p >= 1) return null;
          const [dx, dy] = pos[k];
          return (
            <div key={k} style={{ position: "absolute", left: 540 + dx * (1 - p) - 110, top: 690 + dy * (1 - p) - 110, scale: String(vis * (1 - 0.6 * p)), opacity: 1 - p * 0.6 }}>
              <Card acc={acc} on style={{ width: 220, height: 220, borderRadius: 56, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <Ic n={ic} size={90} color={acc} w={1.6} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: L.ink }}>{name}</div>
              </Card>
            </div>
          );
        })}
        <Kinetic text="الفريق نفسه… لك" f={f} t={tz} size={100} top={1060} color={acc} />
      </Cam>
    );
  },
  S1: ({ f, l, d, acc }) => {
    const hi = at("S1", "الثمانين") - 4;
    const likeT = at("S1", "عشره") - 4;
    const like = pop(f, likeT, 30, 220, 12);
    const likes = count(f, likeT, likeT + 24, 10000);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 190, left: 75, width: 930, display: "flex", flexWrap: "wrap", gap: 30, justifyContent: "center", direction: "rtl" }}>
          {THUMBS.map((s, k) => {
            const p = pop(f, start("S1") + 2 + k * 3, 30, 220, 13);
            const star = k === 0 && f >= hi;
            const dim = f >= hi && k !== 0;
            const sp = pop(f, hi, 30, 240, 10);
            return (
              <div key={s} style={{ position: "relative", width: 270, height: 480, scale: String(p * (star ? 1 + 0.1 * sp : 1)), opacity: Math.min(1, p * 1.5) * (dim ? 0.35 : 1), zIndex: star ? 2 : 1 }}>
                <Img src={staticFile(`kitpromo/${s}.jpg`)} style={{ width: 270, height: 480, borderRadius: 24, objectFit: "cover", boxShadow: star ? `0 0 0 8px ${acc}, 0 30px 70px ${acc}55` : "0 20px 50px rgba(20,20,20,0.18)" }} />
                {star && (
                  <div style={{ position: "absolute", bottom: -30, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 22px 10px", borderRadius: 30, background: acc, color: L.bg, fontFamily: MONO, fontWeight: 700, fontSize: 40, scale: String(sp), direction: "ltr" }}>
                      <Ic n="eye" size={36} color={L.bg} /> 82.9K
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {like > 0.01 && (
          <div style={{ position: "absolute", top: 1235, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(like) }}>
            <Card style={{ padding: "14px 40px", display: "flex", alignItems: "center", gap: 18 }}>
              <Ic n="heart" size={60} color={L.no} fill={`${L.no}33`} />
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 64, color: L.ink, direction: "ltr" }}>{fmt(likes)}</span>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: L.ink2 }}>لايك</span>
            </Card>
          </div>
        )}
      </Cam>
    );
  },
  P1: ({ f, l, d, acc }) => {
    const td = at("P1", "ثمنتعش") - 4;
    const tc = at("P1", "تعديل") - 4;
    const te = at("P1", "واخطاء") - 4;
    const days = count(f, td, td + 18, 18);
    const edits = count(f, tc - 10, tc + 8, 168);
    const errs: [string, number, number, number][] = [["الصوت أطول من الفيديو", -120, 0, -4], ["الكابشن معكوس", 170, 110, 4], ["المنصة رفضت النشر", -140, 220, 3], ["رقم مفهوم غلط", 160, 330, -4]];
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 250, left: 90, right: 90, display: "flex", gap: 30 }}>
          <div style={{ flex: 1, scale: String(pop(f, td, 30, 220, 12)) }}>
            <Card acc={acc} on style={{ padding: "26px 0 34px", textAlign: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 170, lineHeight: 1.1, color: acc, direction: "ltr" }}>{Math.round(days)}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: L.ink }}>يوم بناء</div>
            </Card>
          </div>
          <div style={{ flex: 1, scale: String(pop(f, tc - 10, 30, 220, 12)) }}>
            <Card style={{ padding: "26px 0 34px", textAlign: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 170, lineHeight: 1.1, color: L.ink, direction: "ltr" }}>{Math.round(edits)}</div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: L.ink }}>تعديل</div>
            </Card>
          </div>
        </div>
        <div style={{ position: "absolute", top: 680, left: 90, right: 90, display: "flex", gap: 10, direction: "rtl" }}>
          {Array.from({ length: 18 }).map((_, k) => (
            <div key={k} style={{ flex: 1, height: 22, borderRadius: 6, background: days >= k + 1 ? acc : L.line }} />
          ))}
        </div>
        {errs.map(([tx, x, y, r], k) => {
          const p = pop(f, te + k * 4, 30, 240, 10);
          return p > 0.01 ? (
            <div key={tx} style={{ position: "absolute", top: 800 + y, left: 540 + x - 230, width: 460, display: "flex", justifyContent: "center", rotate: `${r}deg`, scale: String(p) }}>
              <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 26px 16px", borderRadius: 20, background: `${L.no}1F`, border: `2.5px solid ${L.no}`, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: L.no, whiteSpace: "nowrap" }}>
                <Ic n="x" size={34} color={L.no} w={3} /> {tx}
              </div>
            </div>
          ) : null;
        })}
      </Cam>
    );
  },
  P2: ({ f, l, d, acc }) => {
    const tk = at("P2", "تكتب") - 4;
    const typed = "/produce".slice(0, Math.max(0, Math.floor((f - tk) / 2)));
    const ti = at("P2", "فكرتك") - 2;
    const idea = ' "فكرتك"'.slice(0, Math.max(0, Math.floor((f - ti) / 2)));
    const pe = at("P2", "جاهز") - 4;
    const prog = interpolate(f, [ti + 6, pe], [0, 1], clamp);
    const vid = pop(f, pe, 30, 230, 11);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="تبدأ من حيث وقفت" f={f} t={start("P2") + 2} size={92} top={230} color={acc} />
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, at("P2", "تجهزه") - 4, 30, 200, 13)) }}>
          <Terminal text={typed + idea} cursor={Math.floor(f / 12) % 2 === 0} size={60} />
        </div>
        <div style={{ position: "absolute", top: 790, left: 60, right: 60, height: 200, direction: "rtl" }}>
          <div style={{ position: "absolute", top: 78, right: 80, left: 80, height: 6, borderRadius: 3, background: L.line }} />
          <div style={{ position: "absolute", top: 78, right: 80, width: `${prog * 760}px`, height: 6, borderRadius: 3, background: acc }} />
          {AGENTS.map(([ic], k) => {
            const on = prog >= k / 3 - 0.001 && f >= ti + 6;
            return (
              <div key={k} style={{ position: "absolute", top: 0, right: 20 + k * 253, scale: String(pop(f, ti - 4 + k * 3, 30, 220, 12)) }}>
                <Card acc={acc} on={on} style={{ width: 160, height: 160, borderRadius: 80, display: "grid", placeItems: "center" }}>
                  <Ic n={ic} size={76} color={on ? acc : L.ink2} w={1.6} />
                </Card>
              </div>
            );
          })}
        </div>
        {vid > 0.01 && (
          <div style={{ position: "absolute", top: 1030, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(vid) }}>
            <Card acc={L.ok} on style={{ padding: "18px 44px", display: "flex", alignItems: "center", gap: 16 }}>
              <Ic n="play" size={56} color={L.ok} fill={`${L.ok}33`} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: L.ink }}>فيديو جاهز للنشر</span>
            </Card>
          </div>
        )}
      </Cam>
    );
  },
  V1: ({ f, l, d, acc }) => {
    const rows: [string, string, string, string][] = [
      ["اربع", "user", "4", "وكلاء يشتغلون كفريق"],
      ["وثلاث", "terminal", "3", "أوامر جاهزة"],
      ["وعشرين", "layers", "22", "مهارة محتوى وموشن"],
      ["واربعتعش", "book", "14", "دليل بالعربي"],
      ["وقالب", "film", "1", "قالب فيديو + صور مصغرة"],
    ];
    const tot = at("V1", "وقالب") + 14;
    const totP = pop(f, tot, 30, 220, 12);
    return (
      <Cam l={l} d={d} from={1.04} to={1}>
        <div dir="rtl" style={{ position: "absolute", top: 200, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 20 }}>
          {rows.map(([cue, ic, n, lb]) => {
            const t = at("V1", cue) - 4;
            const p = pop(f, t, 30, 230, 12);
            const ck = pop(f, t + 6, 30, 300, 10);
            return (
              <div key={cue} style={{ scale: String(p), opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * -80}px 0px` }}>
                <Card acc={acc} on={f >= t && f < t + 22} style={{ height: 150, display: "flex", alignItems: "center", gap: 26, padding: "0 34px" }}>
                  <Ic n={ic} size={64} color={acc} w={1.7} />
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, color: L.ink, minWidth: 110, textAlign: "center", direction: "ltr" }}>{n}</span>
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: L.ink2 }}>{lb}</span>
                  <div style={{ marginRight: "auto", width: 62, height: 62, borderRadius: 31, background: L.ok, display: "grid", placeItems: "center", scale: String(ck) }}>
                    <Ic n="check" size={42} color={L.bg} w={3} />
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
        {totP > 0.01 && (
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(totP) }}>
            <div dir="rtl" style={{ display: "flex", gap: 18, alignItems: "center", padding: "16px 40px 22px", borderRadius: 30, background: acc, color: L.bg, fontFamily: SANS, fontWeight: 700, fontSize: 50 }}>
              <Ic n="zip" size={52} color={L.bg} /><span dir="rtl" style={{ unicodeBidi: "isolate" }}>431 ملف</span><span style={{ opacity: 0.4 }}>|</span><span dir="rtl" style={{ unicodeBidi: "isolate" }}>أكثر من 160 ألف كلمة</span>
            </div>
          </div>
        )}
      </Cam>
    );
  },
  W1: ({ f, l, d, acc }) => {
    const items: [string, string][] = [["قناه", "عندك فكرة قناة"], ["بوجهك", "ما تبي تطلع بوجهك"], ["فريق", "ما عندك فريق"]];
    return (
      <Cam l={l} d={d}>
        <Kinetic text="هذا لك إذا…" f={f} t={start("W1") + 2} size={100} top={260} />
        <div dir="rtl" style={{ position: "absolute", top: 480, left: 110, right: 110, display: "flex", flexDirection: "column", gap: 30 }}>
          {items.map(([cue, lb]) => {
            const t = at("W1", cue) - 4;
            const ck = pop(f, t + 4, 30, 300, 10);
            return (
              <div key={cue} style={{ scale: String(pop(f, t - 4, 30, 220, 12)) }}>
                <Card acc={acc} on={f >= t + 4} style={{ height: 150, display: "flex", alignItems: "center", gap: 30, padding: "0 36px" }}>
                  <div style={{ width: 76, height: 76, borderRadius: 20, border: `4px solid ${f >= t + 4 ? acc : L.line}`, background: f >= t + 4 ? acc : "transparent", display: "grid", placeItems: "center" }}>
                    <div style={{ scale: String(ck) }}>
                      <Ic n="check" size={52} color={L.bg} w={3.2} />
                    </div>
                  </div>
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 58, color: L.ink }}>{lb}</span>
                </Card>
              </div>
            );
          })}
        </div>
        <Kinetic text="هذا الملف لك" f={f} t={at("W1", "لك") - 6} size={110} top={1080} color={acc} />
      </Cam>
    );
  },
  S6: ({ f, l, d, acc }) => {
    const a = pop(f, at("S6", "كلود") - 6, 30, 220, 12);
    const b = pop(f, at("S6", "تختلف") - 6, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="للأمانة" f={f} t={start("S6") + 2} size={120} top={290} color={acc} />
        <div dir="rtl" style={{ position: "absolute", top: 560, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ scale: String(a) }}>
            <Card style={{ padding: "34px 40px", display: "flex", alignItems: "center", gap: 28 }}>
              <Ic n="card" size={90} color={acc} w={1.6} />
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: L.ink }}>اشتراك Claude + ElevenLabs</div>
                <div style={{ fontFamily: MONO, fontSize: 44, color: L.ink2, direction: "ltr", textAlign: "right" }}>≈ $26 / month</div>
              </div>
            </Card>
          </div>
          <div style={{ scale: String(b) }}>
            <Card style={{ padding: "34px 40px", display: "flex", alignItems: "center", gap: 28 }}>
              <Ic n="info" size={90} color={L.amber} w={1.6} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: L.ink }}>النتائج تختلف من حساب لحساب</div>
            </Card>
          </div>
        </div>
      </Cam>
    );
  },
  S7: ({ f, l, d, acc }) => {
    const stamp = pop(f, at("S7", "محدوده") - 6, 30, 260, 9);
    const bio = pop(f, at("S7", "البايو") - 6, 30, 220, 12);
    const logo = pop(f, at("S7", "دبرها") - 8, 30, 160, 12);
    const bob = Math.sin(f / 5) * 14;
    return (
      <Cam l={l} d={d} from={1.04} to={1}>
        {stamp > 0.01 && (
          <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "10px 46px 22px", borderRadius: 30, background: acc, color: L.bg, fontFamily: SANS, fontWeight: 700, fontSize: 86, rotate: "-4deg", scale: String(2 - stamp), opacity: Math.min(1, stamp * 1.4), boxShadow: `0 30px 70px ${acc}66` }}>
              <Ic n="clock" size={80} color={L.bg} /> عرض لفترة محدودة
            </div>
          </div>
        )}
        {bio > 0.01 && (
          <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, scale: String(bio) }}>
            <div style={{ translate: `0px ${-Math.abs(bob)}px` }}>
              <Ic n="arrowUp" size={110} color={L.ink} w={2.4} />
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 92, color: L.ink }}>الرابط في البايو</div>
          </div>
        )}
        {logo > 0.01 && (
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, scale: String(logo) }}>
            <Card style={{ width: 300, height: 300, borderRadius: 150, display: "grid", placeItems: "center" }}>
              <Img src={staticFile("brand/logo-color.png")} style={{ width: 240 }} />
            </Card>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: L.ink2 }}>متجر دبّرها</div>
          </div>
        )}
      </Cam>
    );
  },
};

// ------------------------------------------------------------ cover (frame 0) — content in the centre safe zone
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={40} acc={L.coral} />
    <AbsoluteFill style={{ translate: "0px 100px" }}>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Chip text="أقل من شهر · بدون تصوير" color={L.coral} p={1} size={44} />
      </div>
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 290, lineHeight: 1, color: L.ink, direction: "ltr" }}>2,500</div>
      <div style={{ position: "absolute", top: 660, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 80, color: L.coral }}>متابع</div>
      <div style={{ position: "absolute", top: 820, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Card style={{ padding: "18px 40px", display: "flex", alignItems: "center", gap: 18 }}>
          <Ic n="zip" size={70} color={L.purple} w={1.5} />
          <div dir="rtl" style={{ display: "flex", gap: 18, fontFamily: SANS, fontWeight: 700, fontSize: 52, color: L.ink }}><span dir="rtl" style={{ unicodeBidi: "isolate" }}>4 وكلاء</span><span style={{ opacity: 0.4 }}>|</span><span dir="rtl" style={{ unicodeBidi: "isolate" }}>22 مهارة</span><span style={{ opacity: 0.4 }}>|</span><span dir="rtl" style={{ unicodeBidi: "isolate" }}>14 دليل</span></div>
        </Card>
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 1040, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 84, lineHeight: 1.2, color: L.ink }}>
        <div>خذ الفريق اللي سواها</div>
        <div style={{ color: L.coral }}>في ملف واحد</div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const KitPromo: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const scenes = kitTimeline.scenes;
  const idx = scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[scenes[idx - 1].id] : acc;
  const mix = interpolate(l, [0, 20], [0, 1], clamp);
  const cut = idx > 0 ? interpolate(l, [0, 8], [1, 0], { ...clamp, easing: outC }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.5, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: L.bg, fontFamily: SANS, color: L.ink }}>
      <Backdrop f={f} acc={mix < 1 ? prevAcc : acc} />
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <Backdrop f={f} acc={acc} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String(1.04 + cut * 0.08), translate: "0px 90px", filter: cut > 0.03 ? `blur(${cut * 10}px)` : undefined }}>
        <C f={f} l={l} d={d} acc={acc} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash * 0.35})` }} />}
      <Header f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(7,7,12,0) 0%, rgba(7,7,12,0.9) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={kitTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={kitTimeline} src="audio/kitpromo/music/calm.mp3" />
      {scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="riser" at={start("H1")} gain={0.5} />
      <Sfx name="impact" at={at("H1", "متابع") + 8} />
      <Sfx name="thud" at={at("H1", "شهر") - 3} />
      {["اصور", "امونتج", "اكتب"].map((w) => (
        <Sfx key={w} name="glitch" at={at("H2", w) - 4} gain={0.5} />
      ))}
      {[0, 4, 8, 12].map((k) => (
        <Sfx key={k} name="pop" at={at("H3", "فريق") - 4 + k} gain={0.4} />
      ))}
      <Sfx name="swish" at={at("H3", "اعطيك") - 4} />
      <Sfx name="impact" at={at("H3", "نفسه") - 3} gain={0.8} />
      {THUMBS.map((s, k) => (
        <Sfx key={s} name="pop" at={start("S1") + 2 + k * 3} gain={0.35} />
      ))}
      <Sfx name="level" at={at("S1", "عشره") - 4} gain={0.6} />
      <Sfx name="ding" at={at("S1", "الثمانين") - 4} />
      <Sfx name="tick" at={at("P1", "ثمنتعش") - 4} />
      <Sfx name="tick" at={at("P1", "تعديل") - 14} />
      {[0, 4, 8, 12].map((k) => (
        <Sfx key={k} name="glitch" at={at("P1", "واخطاء") - 4 + k} gain={0.35} />
      ))}
      <Sfx name="type" at={at("P2", "تكتب") - 4} />
      <Sfx name="enter" at={at("P2", "فكرتك") + 4} />
      <Sfx name="check" at={at("P2", "جاهز") - 4} />
      {["اربع", "وثلاث", "وعشرين", "واربعتعش", "وقالب"].map((w) => (
        <Sfx key={w} name="check" at={at("V1", w) + 2} gain={0.6} />
      ))}
      <Sfx name="level" at={at("V1", "وقالب") + 14} gain={0.6} />
      {["قناه", "بوجهك", "فريق"].map((w) => (
        <Sfx key={w} name="tick" at={at("W1", w)} gain={0.7} />
      ))}
      <Sfx name="sparkle" at={at("W1", "لك") - 6} />
      <Sfx name="thud" at={at("S6", "تختلف") - 6} gain={0.7} />
      <Sfx name="impact" at={at("S7", "محدوده") - 6} />
      <Sfx name="sparkle" at={at("S7", "دبرها") - 8} />
    </AbsoluteFill>
  );
};
export const KitPromoCover = Cover;
