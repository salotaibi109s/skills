import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/kitpromo-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * Promo for the AI content-agency kit (4 agents, 3 commands, 22 skills, 14 guides, 1 template).
 * Light keynote template: same motion language as DubReach (kinetic words, pop, push-in, blur cut, word-synced captions).
 * Account numbers (2,500 followers, 10K likes, < 1 month) are the owner's statement 2026-12-09; 82.9K from TikTok analytics 2026-12-08.
 */
export const kitTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(kitTimeline, "audio/kitpromo");
const T = kitTimeline.durationInFrames;

const L = {
  bg: "#F6F4EF",
  ink: "#141414",
  ink2: "#55524C",
  muted: "#8F8A80",
  card: "#FFFFFF",
  line: "rgba(20,20,20,0.09)",
  coral: "#EF4E2A",
  teal: "#0B9C8C",
  amber: "#D98A00",
  purple: "#6D4AFF",
  sky: "#2563EB",
  ok: "#16A34A",
  no: "#DC2626",
  term: "#16161A",
};
const ACC: Record<string, string> = { H1: L.coral, H2: L.purple, H3: L.purple, S1: L.sky, S2: L.teal, S3: L.coral, S4: L.purple, S5: L.amber, S6: L.sky, S7: L.coral };
const CHAP: Record<string, [string, string]> = { H1: ["", "أقل من شهر"], H2: ["", "أقل من شهر"], H3: ["", "أقل من شهر"], S1: ["01", "الدليل"], S2: ["02", "داخل الملف"], S3: ["02", "داخل الملف"], S4: ["02", "داخل الملف"], S5: ["02", "داخل الملف"], S6: ["03", "للأمانة"], S7: ["04", "العرض"] };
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
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(20,20,20,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(20,20,20,0.05) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.6) % 72}px`, maskImage: "radial-gradient(circle at 50% 42%, black 0%, transparent 78%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 260 - 650, top: 600 + Math.cos(f / 90) * 160 - 650, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${acc}2E 0%, ${acc}00 62%)` }} />
    {Array.from({ length: 22 }).map((_, k) => {
      const x = random(`lx${k}`) * 1080;
      const y = 1920 - ((f * (0.5 + random(`ls${k}`)) + random(`ly${k}`) * 1920) % 2000);
      return <div key={k} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 2, background: k % 4 ? "rgba(20,20,20,0.12)" : `${acc}99` }} />;
    })}
  </AbsoluteFill>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; acc?: string; on?: boolean }> = ({ children, style, acc = L.coral, on }) => (
  <div style={{ borderRadius: 30, background: L.card, border: `2px solid ${on ? acc : L.line}`, boxShadow: on ? `0 24px 70px ${acc}40, 0 0 0 8px ${acc}14` : "0 24px 60px rgba(20,20,20,0.10), 0 2px 6px rgba(20,20,20,0.05)", ...style }}>{children}</div>
);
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
  <div style={{ padding: "10px 30px 16px", borderRadius: 22, border: `2.5px solid ${color}`, background: solid ? color : `${color}14`, fontFamily: mono ? MONO : SANS, fontWeight: 700, fontSize: size, color: solid ? "#fff" : L.ink, scale: String(p), opacity: Math.min(1, p * 1.5), whiteSpace: "nowrap", direction: mono ? "ltr" : "rtl" }}>{text}</div>
);
const Terminal: React.FC<{ text: string; cursor: boolean; width?: number; size?: number; hidden?: boolean }> = ({ text, cursor, width = 860, size = 70, hidden }) => (
  <div style={{ width, borderRadius: 28, background: L.term, boxShadow: "0 40px 90px rgba(20,20,20,0.28)", overflow: "hidden", direction: "ltr" }}>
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
  return (
    <>
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 4, background: "rgba(20,20,20,0.08)", direction: "ltr", borderRadius: 2 }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, borderRadius: 2 }} />
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 100, right: 60, left: 60, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4) }}>
        {n && <div style={{ fontFamily: MONO, fontSize: 30, color: acc, direction: "ltr" }}>{n} / 04</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: L.ink, translate: `${(1 - p) * -30}px 0px` }}>{t}</div>
        <div style={{ marginRight: "auto", fontFamily: MONO, fontSize: 22, color: L.muted, direction: "ltr" }}>AI CONTENT KIT</div>
      </div>
    </>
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
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? acc : L.ink, unicodeBidi: "isolate" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:؟…]+$/, "")}
            {active && <span style={{ position: "absolute", left: "5%", right: "5%", bottom: -4, height: 7, borderRadius: 4, background: acc }} />}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number; acc: string };
const THUMBS = ["v0", "v1", "v2", "v3", "v6", "v4"];
const AGENTS: [string, string, string, string][] = [
  ["مسوق", "bulb", "مسوّق", "يجيب الأفكار"],
  ["وكاتب", "pen", "كاتب", "السكربت"],
  ["ومصمم", "film", "مصمم", "الموشن"],
  ["ومسؤول", "send", "مسؤول", "النشر"],
];
const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => {
    const a = start("H1") + 2;
    const b = at("H1", "متابع") + 8;
    const n = count(f, a, b, 2500);
    const done = f >= b;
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
        <div style={{ position: "absolute", top: 380, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 300, lineHeight: 1, color: L.ink, direction: "ltr", translate: `${shake}px 0px`, scale: String(done ? 1 + 0.06 * Math.max(0, 1 - (f - b) / 8) : 1) }}>
          {fmt(n)}
        </div>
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
  H2: ({ f, l, d, acc }) => {
    const cam = pop(f, start("H2") + 2, 30, 220, 12);
    const xt = at("H2", "صورت");
    const x = interpolate(f, [xt, xt + 8], [1, 0], clamp);
    const tt = at("H2", "كل") - 4;
    const term = pop(f, tt, 30, 200, 13);
    const word = pop(f, at("H2", "كلمه") - 3, 30, 240, 10);
    const camUp = interpolate(f, [tt - 4, tt + 10], [0, 1], { ...clamp, easing: outC });
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 300 - camUp * 60, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(cam * (1 - 0.35 * camUp)) }}>
          <Card style={{ width: 340, height: 340, borderRadius: 90, display: "grid", placeItems: "center", position: "relative" }}>
            <Ic n="camera" size={190} color={L.ink2} w={1.5} />
            <svg width={340} height={340} viewBox="0 0 24 24" style={{ position: "absolute", inset: 0 }}>
              <path d="M4 4L20 20" stroke={L.no} strokeWidth={2.2} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={x} />
            </svg>
          </Card>
        </div>
        <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(term), opacity: Math.min(1, term * 1.5) }}>
          <Terminal text="" hidden cursor={Math.floor(f / 12) % 2 === 0} />
        </div>
        {word > 0.01 && (
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Chip text="كلمة وحدة" color={acc} p={word} size={84} solid />
          </div>
        )}
      </Cam>
    );
  },
  H3: ({ f, l, d, acc }) => {
    const zip = pop(f, start("H3") + 2, 30, 200, 12);
    const t0 = at("H3", "الفريق") - 4;
    const tz = at("H3", "ملف") - 3;
    const pulse = f >= tz ? 1 + 0.08 * Math.max(0, 1 - (f - tz) / 10) : 1;
    const pos: [number, number][] = [[-380, -300], [380, -300], [-380, 330], [380, 330]];
    return (
      <Cam l={l} d={d} from={1} to={1.06}>
        <div style={{ position: "absolute", top: 470, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(zip * pulse) }}>
          <Card acc={acc} on={f >= tz} style={{ width: 380, height: 460, display: "grid", placeItems: "center" }}>
            <Ic n="zip" size={250} color={acc} w={1.3} />
          </Card>
        </div>
        {AGENTS.map(([, ic], k) => {
          const p = interpolate(f, [t0 + k * 4, t0 + k * 4 + 18], [0, 1], { ...clamp, easing: (q) => q * q });
          const vis = pop(f, start("H3") + 6 + k * 3, 30, 220, 12);
          if (p >= 1) return null;
          const [dx, dy] = pos[k];
          return (
            <div key={k} style={{ position: "absolute", left: 540 + dx * (1 - p) - 80, top: 700 + dy * (1 - p) - 80, scale: String(vis * (1 - 0.6 * p)), opacity: 1 - p * 0.6 }}>
              <Card style={{ width: 160, height: 160, borderRadius: 44, display: "grid", placeItems: "center" }}>
                <Ic n={ic} size={84} color={L.ink} w={1.6} />
              </Card>
            </div>
          );
        })}
        <Kinetic text="ملف واحد" f={f} t={tz} size={120} top={1040} color={acc} />
      </Cam>
    );
  },
  S1: ({ f, l, d, acc }) => {
    const hi = at("S1", "ثمانين") - 4;
    const likeT = at("S1", "عشره") - 4;
    const like = pop(f, likeT, 30, 220, 12);
    const likes = count(f, likeT, likeT + 24, 10000);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 190, left: 75, width: 930, display: "flex", flexWrap: "wrap", gap: 30, justifyContent: "center", direction: "rtl" }}>
          {THUMBS.map((s, k) => {
            const p = pop(f, start("S1") + 4 + k * 4, 30, 220, 13);
            const star = k === 0 && f >= hi;
            const dim = f >= hi && k !== 0;
            const sp = pop(f, hi, 30, 240, 10);
            return (
              <div key={s} style={{ position: "relative", width: 270, height: 480, scale: String(p * (star ? 1 + 0.1 * sp : 1)), opacity: Math.min(1, p * 1.5) * (dim ? 0.35 : 1), zIndex: star ? 2 : 1 }}>
                <Img src={staticFile(`kitpromo/${s}.jpg`)} style={{ width: 270, height: 480, borderRadius: 24, objectFit: "cover", boxShadow: star ? `0 0 0 8px ${acc}, 0 30px 70px ${acc}55` : "0 20px 50px rgba(20,20,20,0.18)" }} />
                {star && (
                  <div style={{ position: "absolute", bottom: -30, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 22px 10px", borderRadius: 30, background: acc, color: "#fff", fontFamily: MONO, fontWeight: 700, fontSize: 40, scale: String(sp), direction: "ltr" }}>
                      <Ic n="eye" size={36} color="#fff" /> 82.9K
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
  S2: ({ f, l, d, acc }) => (
    <Cam l={l} d={d}>
      <Kinetic text="٤ وكلاء" f={f} t={at("S2", "اربع") - 4} size={130} top={250} color={acc} />
      <div dir="rtl" style={{ position: "absolute", top: 500, left: 90, right: 90, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36 }}>
        {AGENTS.map(([cue, ic, name, sub]) => {
          const t = at("S2", cue) - 4;
          const on = f >= t && (f < t + 30 || cue === "ومسؤول");
          return (
            <div key={cue} style={{ scale: String(pop(f, t, 30, 220, 12)) }}>
              <Card acc={acc} on={on} style={{ height: 380, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
                <Ic n={ic} size={110} color={on ? acc : L.ink} w={1.5} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: L.ink }}>{name}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, color: L.ink2 }}>{sub}</div>
              </Card>
            </div>
          );
        })}
      </div>
    </Cam>
  ),
  S3: ({ f, l, d, acc }) => {
    const tp = at("S3", "بروديوس") - 4;
    const cmd = "/produce";
    const typed = cmd.slice(0, Math.max(0, Math.floor((f - tp) / 2)));
    const ti = at("S3", "فكرتك") - 2;
    const idea = " \"فكرتك\"".slice(0, Math.max(0, Math.floor((f - ti) / 2)));
    const ps = at("S3", "يسلمون") - 4;
    const pe = at("S3", "الفيديو") - 4;
    const prog = interpolate(f, [ps, pe], [0, 1], clamp);
    const vid = pop(f, pe, 30, 230, 11);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pop(f, start("S3") + 2, 30, 200, 13)) }}>
          <Terminal text={typed + idea} cursor={Math.floor(f / 12) % 2 === 0} size={62} />
        </div>
        <div style={{ position: "absolute", top: 700, left: 60, right: 60, height: 200, direction: "rtl" }}>
          <div style={{ position: "absolute", top: 98, right: 80, left: 80, height: 6, borderRadius: 3, background: L.line }} />
          <div style={{ position: "absolute", top: 98, right: 80, width: `${prog * 760}px`, height: 6, borderRadius: 3, background: acc }} />
          {AGENTS.map(([, ic], k) => {
            const on = prog >= k / 3 - 0.001 && f >= ps;
            return (
              <div key={k} style={{ position: "absolute", top: 20, right: 20 + k * 253, scale: String(pop(f, ps - 20 + k * 3, 30, 220, 12)) }}>
                <Card acc={acc} on={on} style={{ width: 160, height: 160, borderRadius: 80, display: "grid", placeItems: "center" }}>
                  <Ic n={ic} size={76} color={on ? acc : L.ink2} w={1.6} />
                </Card>
              </div>
            );
          })}
        </div>
        {vid > 0.01 && (
          <div style={{ position: "absolute", top: 950, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(vid) }}>
            <Card acc={L.ok} on style={{ padding: "18px 44px", display: "flex", alignItems: "center", gap: 16 }}>
              <Ic n="play" size={56} color={L.ok} fill={`${L.ok}33`} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: L.ink }}>فيديو جاهز للنشر</span>
            </Card>
          </div>
        )}
        <div style={{ position: "absolute", top: 1170, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, direction: "ltr" }}>
          <Chip text="/week" color={L.purple} p={pop(f, at("S3", "للاسبوع") - 4, 30, 240, 12)} size={56} mono />
          <Chip text="/report" color={L.sky} p={pop(f, at("S3", "للتقرير") - 4, 30, 240, 12)} size={56} mono />
        </div>
      </Cam>
    );
  },
  S4: ({ f, l, d, acc }) => {
    const t = at("S4", "وعشرين") - 10;
    const n = count(f, start("S4") + 2, t + 8, 22);
    const groups: [string, string[]][] = [
      ["هوكات", ["viral-hooks", "viral-short-form"]],
      ["وسكربتات", ["viral-tiktok-content", "viral-youtube-shorts"]],
      ["وموشن", ["remotion-best-practices", "remotion-render"]],
      ["وكابشن", ["viral-captions-and-ctas", "remotion-captions"]],
    ];
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 300, lineHeight: 1, color: acc, direction: "ltr" }}>{Math.round(n)}</div>
        <Kinetic text="مهارة جاهزة" f={f} t={at("S4", "مهاره") - 4} size={84} top={560} />
        <div style={{ position: "absolute", top: 720, left: 70, right: 70, display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "center" }}>
          {groups.flatMap(([cue, names]) => {
            const tc = at("S4", cue) - 4;
            const live = f >= tc && f < tc + 26;
            return names.map((nm, k) => <Chip key={nm} text={nm} color={live ? acc : L.ink2} p={pop(f, tc + k * 3, 30, 240, 12)} size={36} mono solid={live} />);
          })}
          <Chip text="+14" color={L.muted} p={pop(f, at("S4", "وكابشن") + 6, 30, 240, 12)} size={36} mono />
        </div>
      </Cam>
    );
  },
  S5: ({ f, l, d, acc }) => {
    const tq = at("S5", "وقالب") - 4;
    const rows = ["ابدأ هنا", "الحسابات والأدوات", "برومت التأسيس", "المهارات", "ملف القواعد", "الوكلاء والأوامر", "كتابة السكربت", "خط إنتاج الفيديو", "الاستايلات", "النشر والتحليل", "المستشار", "أدوات إضافية", "الأخطاء والحلول", "برومتات جاهزة"];
    const scroll = interpolate(f, [start("S5") + 20, tq], [0, 7 * 92], { ...clamp, easing: smooth });
    const out = interpolate(f, [tq - 6, tq + 6], [1, 0], clamp);
    const fan = pop(f, tq, 30, 200, 13);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, scale: String(pop(f, start("S5") + 2, 30, 220, 12)) }}>
          <Ic n="book" size={100} color={acc} w={1.6} />
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 100, color: L.ink }}>١٤ دليل بالعربي</span>
        </div>
        {out > 0.01 && (
          <div style={{ position: "absolute", top: 420, left: 140, right: 140, height: 700, overflow: "hidden", opacity: out, maskImage: "linear-gradient(180deg, transparent 0%, black 12%, black 85%, transparent 100%)" }}>
            <div style={{ translate: `0px ${-scroll}px` }}>
              {rows.map((r, k) => (
                <div key={r} dir="rtl" style={{ height: 76, marginBottom: 16, borderRadius: 20, background: L.card, border: `2px solid ${L.line}`, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", scale: String(pop(f, start("S5") + 4 + k * 2, 30, 220, 13)) }}>
                  <span style={{ fontFamily: MONO, fontSize: 34, color: acc, direction: "ltr" }}>{String(k).padStart(2, "0")}</span>
                  <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: L.ink }}>{r}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {fan > 0.01 && (
          <div style={{ position: "absolute", top: 470, left: 0, right: 0, height: 700 }}>
            {["v4", "dB", "dC"].map((s, k) => (
              <Img key={s} src={staticFile(`kitpromo/${s}.jpg`)} style={{ position: "absolute", left: 540 - 165 + (k - 1) * 250 * fan, top: 40 + Math.abs(k - 1) * 40, width: 330, height: 587, borderRadius: 26, rotate: `${(k - 1) * 8 * fan}deg`, scale: String(fan), boxShadow: "0 30px 70px rgba(20,20,20,0.25)", zIndex: k === 1 ? 2 : 1 }} />
            ))}
          </div>
        )}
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
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "10px 46px 22px", borderRadius: 30, background: acc, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 86, rotate: "-4deg", scale: String(2 - stamp), opacity: Math.min(1, stamp * 1.4), boxShadow: `0 30px 70px ${acc}66` }}>
              <Ic n="clock" size={80} color="#fff" /> عرض لفترة محدودة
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
        <Terminal text="/produce" cursor width={720} size={64} />
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 1100, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 84, lineHeight: 1.2, color: L.ink }}>
        فريقي كامل… <span style={{ color: L.coral }}>في ملف واحد</span>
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
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Header f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(246,244,239,0) 0%, rgba(246,244,239,0.92) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={kitTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={kitTimeline} src="audio/kitpromo/music/calm.mp3" />
      {scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="riser" at={start("H1")} gain={0.5} />
      <Sfx name="impact" at={at("H1", "متابع") + 8} />
      <Sfx name="thud" at={at("H1", "شهر") - 3} />
      <Sfx name="glitch" at={at("H2", "صورت")} gain={0.6} />
      <Sfx name="type" at={at("H2", "كل") - 4} gain={0.6} />
      <Sfx name="pop" at={at("H2", "كلمه") - 3} />
      {[0, 4, 8, 12].map((k) => (
        <Sfx key={k} name="swish" at={at("H3", "الفريق") - 4 + k} gain={0.35} />
      ))}
      <Sfx name="impact" at={at("H3", "ملف") - 3} gain={0.8} />
      {THUMBS.map((s, k) => (
        <Sfx key={s} name="pop" at={start("S1") + 4 + k * 4} gain={0.4} />
      ))}
      <Sfx name="level" at={at("S1", "عشره") - 4} gain={0.6} />
      <Sfx name="ding" at={at("S1", "ثمانين") - 4} />
      {AGENTS.map(([cue]) => (
        <Sfx key={cue} name="tick" at={at("S2", cue) - 4} gain={0.7} />
      ))}
      <Sfx name="type" at={at("S3", "بروديوس") - 4} />
      <Sfx name="enter" at={at("S3", "يسلمون") - 6} />
      <Sfx name="check" at={at("S3", "الفيديو") - 4} />
      <Sfx name="pop" at={at("S3", "للاسبوع") - 4} />
      <Sfx name="pop" at={at("S3", "للتقرير") - 4} />
      <Sfx name="level" at={at("S4", "وعشرين") - 4} gain={0.6} />
      {["هوكات", "وسكربتات", "وموشن", "وكابشن"].map((w) => (
        <Sfx key={w} name="tick" at={at("S4", w) - 4} gain={0.6} />
      ))}
      <Sfx name="swish" at={at("S5", "وقالب") - 4} />
      <Sfx name="thud" at={at("S6", "تختلف") - 6} gain={0.7} />
      <Sfx name="impact" at={at("S7", "محدوده") - 6} />
      <Sfx name="sparkle" at={at("S7", "دبرها") - 8} />
    </AbsoluteFill>
  );
};
export const KitPromoCover = Cover;
