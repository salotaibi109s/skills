import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/viralwhy-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «٨٣ ألف مشاهدة… و٤٪ بس كمّلوه» — part 2 of the 9-day video.
 * Same dark keynote template as ClaudeGuide2; every number comes from the owner's
 * TikTok analytics screenshot (2026-12-08).
 */
export const viralWhyTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(viralWhyTimeline, "audio/viralwhy");
const T = viralWhyTimeline.durationInFrames;

const D = {
  bg: "#0A0A0B",
  ink: "#F5F3EE",
  ink2: "#A8A39A",
  muted: "#6B675F",
  glass: "rgba(255,255,255,0.06)",
  glassB: "rgba(255,255,255,0.12)",
  ok: "#34D399",
  no: "#F87171",
  coral: "#FF6B4A",
  purple: "#A78BFA",
  teal: "#2DD4BF",
  amber: "#FBBF24",
};
const ACC: Record<string, string> = { H1: D.coral, H2: D.no, H3: D.amber, S1: D.amber, S2: D.no, S3: D.teal, S4: D.teal, S5: D.purple, S6: D.teal, S7: D.no, S8: D.coral, S9: D.coral };
const CHAP: Record<string, [string, string]> = { H1: ["", "التحليل"], H2: ["", "التحليل"], H3: ["", "التحليل"], S1: ["01", "الهوك"], S2: ["01", "الهوك"], S3: ["02", "الحفظ"], S4: ["02", "الحفظ"], S5: ["03", "المشاركة"], S6: ["", "الخلاصة"], S7: ["04", "الغلطة"], S8: ["", "الدرس"], S9: ["", "الختام"] };

const smooth = (x: number) => x * x * (3 - 2 * x);
const en = (n: number) => n.toLocaleString("en-US");

const ICON: Record<string, string[]> = {
  bookmark: ["M6 3h12v18l-6-4.5L6 21z"],
  heart: ["M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"],
  share: ["M14 5l7 7-7 7", "M21 12H10a7 7 0 0 0-7 7"],
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  comment: ["M4 5h16v11H9l-5 4z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  play: ["M9 7.5l8 4.5-8 4.5z"],
  exit: ["M10 4H5v16h5", "M14 8l4 4-4 4", "M18 12H9"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number; fill?: string }> = ({ n, size = 32, color = D.ink, w = 2, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ shared look
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.6) % 72}px`, maskImage: "radial-gradient(circle at 50% 42%, black 0%, transparent 75%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 280 - 650, top: 560 + Math.cos(f / 90) * 160 - 650, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${acc}38 0%, ${acc}00 62%)` }} />
    {Array.from({ length: 26 }).map((_, k) => {
      const x = random(`px${k}`) * 1080;
      const y = 1920 - ((f * (0.6 + random(`ps${k}`)) + random(`py${k}`) * 1920) % 2000);
      return <div key={k} style={{ position: "absolute", left: x, top: y, width: 3, height: 3, borderRadius: 2, background: k % 5 ? "rgba(255,255,255,0.35)" : acc }} />;
    })}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.65) 100%)" }} />
  </AbsoluteFill>
);
const Glass: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; acc?: string; on?: boolean }> = ({ children, style, acc = D.coral, on }) => (
  <div style={{ borderRadius: 28, background: "linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))", border: `1.5px solid ${on ? acc : D.glassB}`, boxShadow: on ? `0 0 60px ${acc}55, inset 0 1px 0 rgba(255,255,255,0.12)` : "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)", ...style }}>{children}</div>
);
const Kinetic: React.FC<{ text: string; f: number; t: number; size?: number; color?: string; top: number }> = ({ text, f, t, size = 120, color = D.ink, top }) => (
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
/** Big number counting up, with a glow. */
const Count: React.FC<{ f: number; t: number; to: number; fmt: (v: number) => string; size: number; color: string; top: number; dur?: number }> = ({ f, t, to, fmt, size, color, top, dur = 22 }) => {
  const p = interpolate(f, [t, t + dur], [0, 1], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  if (f < t - 1) return null;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: size, color, direction: "ltr", textShadow: `0 0 90px ${color}99`, scale: String(0.8 + 0.2 * p), opacity: Math.min(1, p * 3) }}>
      {fmt(to * p)}
    </div>
  );
};
const Shot: React.FC<{ f: number; t: number; src: string; top: number; w?: number; acc: string }> = ({ f, t, src, top, w = 900, acc }) => {
  const p = pop(f, t, 30, 170, 15);
  if (f < t - 1) return null;
  return (
    <div style={{ position: "absolute", top: top + Math.sin(f / 20) * 5, left: 540 - w / 2, width: w, opacity: Math.min(1, p * 1.5), transform: `perspective(1800px) rotateX(${(1 - p) * 30}deg)`, scale: String(0.85 + 0.15 * p) }}>
      <Glass acc={acc} on style={{ padding: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 10px 10px", direction: "ltr", fontFamily: MONO, fontSize: 20, color: D.ink2 }}>TikTok · Video analysis · Dec 8</div>
        <Img src={staticFile(`viralwhy/${src}`)} style={{ display: "block", width: "100%", borderRadius: 18 }} />
      </Glass>
    </div>
  );
};

// ------------------------------------------------------------ header + captions
const Header: React.FC<{ f: number; id: string; acc: string }> = ({ f, id, acc }) => {
  const [n, t] = CHAP[id];
  const p = pop(f, start(id) + 2, 30, 200, 14);
  return (
    <>
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 3, background: "rgba(255,255,255,0.1)", direction: "ltr", borderRadius: 2 }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, boxShadow: `0 0 14px ${acc}` }} />
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 100, right: 60, left: 60, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4) }}>
        {n && <div style={{ fontFamily: MONO, fontSize: 30, color: acc, direction: "ltr" }}>{n} / 04</div>}
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: D.ink, translate: `${(1 - p) * -30}px 0px` }}>{t}</div>
        <div style={{ marginRight: "auto", fontFamily: MONO, fontSize: 22, color: D.muted, direction: "ltr" }}>DABBIRHA · LAB</div>
      </div>
    </>
  );
};
const ALL: Word[] = viralWhyTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? acc : D.ink, textShadow: active ? `0 0 30px ${acc}99` : "0 4px 20px rgba(0,0,0,0.7)", unicodeBidi: "isolate" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
            {active && <span style={{ position: "absolute", left: "5%", right: "5%", bottom: -4, height: 6, borderRadius: 3, background: acc }} />}
          </span>
        );
      })}
    </div>
  );
};

/** Horizontal video timeline 0:00 → 1:50 with markers (seconds). */
const Track: React.FC<{ f: number; t: number; top: number; marks: { s: number; label: string; color: string; t: number; up?: boolean }[]; fillTo?: number; fillColor?: string; gap?: [number, number, number] }> = ({ f, t, top, marks, fillTo, fillColor = D.ink2, gap }) => {
  const X0 = 90;
  const W = 900;
  const x = (s: number) => X0 + (s / 110) * W;
  const grow = ease(f, t, t + 14);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, height: 300, direction: "ltr" }}>
      <div style={{ position: "absolute", left: X0, top: 140, width: W * grow, height: 16, borderRadius: 8, background: D.glassB }} />
      {fillTo !== undefined && <div style={{ position: "absolute", left: X0, top: 140, width: (x(fillTo) - X0) * ease(f, t + 10, t + 34), height: 16, borderRadius: 8, background: fillColor, boxShadow: `0 0 30px ${fillColor}` }} />}
      {gap && <div style={{ position: "absolute", left: x(gap[0]), top: 140, width: (x(gap[1]) - x(gap[0])) * ease(f, gap[2], gap[2] + 30), height: 16, background: "repeating-linear-gradient(90deg, #555 0 10px, transparent 10px 18px)" }} />}
      {["0:00", "1:50"].map((s, i) => (
        <div key={s} style={{ position: "absolute", left: i ? X0 + W - 60 : X0, top: 172, fontFamily: MONO, fontSize: 26, color: D.muted, opacity: grow }}>{s}</div>
      ))}
      {marks.map((m) => {
        const p = pop(f, m.t, 30, 240, 12);
        if (f < m.t - 1) return null;
        return (
          <div key={m.label} style={{ position: "absolute", left: x(m.s) - 3, top: m.up ? 20 : 120, width: 6, height: m.up ? 140 : 70, background: m.color, borderRadius: 3, scale: `1 ${p}`, transformOrigin: m.up ? "bottom" : "top" }}>
            <div style={{ position: "absolute", [m.up ? "top" : "bottom"]: m.up ? -62 : -70, left: -160, width: 320, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: m.color, whiteSpace: "nowrap", direction: "rtl", opacity: Math.min(1, p * 1.5) }}>
              {m.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number; acc: string };
const SCENES: Record<string, React.FC<SP>> = {
  H1: ({ f, l, d, acc }) => (
    <Cam l={l} d={d} from={1.1} to={1}>
      <Shot f={f} t={start("H1") + 2} src="top.jpg" top={250} w={880} acc={acc} />
      <Count f={f} t={at("H1", "ثلاثه") - 4} to={82.9} fmt={(v) => `${v.toFixed(1)}K`} size={230} color={D.ink} top={780} dur={30} />
      <Kinetic text="مشاهدة" f={f} t={at("H1", "مشاهده") - 4} size={84} top={1080} color={D.ink2} />
    </Cam>
  ),
  H2: ({ f, l, d, acc }) => {
    const t = at("H2", "اربعه") - 4;
    const p = interpolate(f, [t, t + 16], [100, 4.3], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 4) });
    const shake = f > t + 14 && f < t + 26 ? Math.sin(f * 2.9) * 10 * (1 - (f - t - 14) / 12) : 0;
    return (
      <Cam l={l} d={d} from={1} to={1.05}>
        <Kinetic text="كم واحد كمّله للآخر؟" f={f} t={start("H2") + 2} size={78} top={330} color={D.ink2} />
        {f >= t - 1 && (
          <>
            <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 300, color: acc, direction: "ltr", translate: `${shake}px 0px`, textShadow: `0 0 120px ${acc}AA` }}>{p.toFixed(1)}%</div>
            <div style={{ position: "absolute", top: 1000, left: 140, right: 140, height: 40, borderRadius: 20, background: D.glass, border: `1.5px solid ${D.glassB}`, direction: "ltr", overflow: "hidden" }}>
              <div style={{ width: `${p}%`, height: "100%", background: acc, borderRadius: 20 }} />
            </div>
          </>
        )}
        {f >= at("H2", "بس", 1) - 2 && <Kinetic text="بس" f={f} t={at("H2", "بس", 1) - 2} size={90} top={1110} />}
      </Cam>
    );
  },
  H3: ({ f, l, d, acc }) => {
    const chip = pop(f, at("H3", "الف") - 4, 30, 220, 11);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="؟" f={f} t={start("H3") + 2} size={360} top={250} color={acc} />
        <Kinetic text="ما أحد كمّله" f={f} t={at("H3", "كمله") - 6} size={80} top={720} color={D.ink2} />
        {chip > 0.01 && (
          <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(chip) }}>
            <Glass acc={acc} on style={{ padding: "24px 50px", display: "flex", alignItems: "center", gap: 24, direction: "ltr" }}>
              <Ic n="user" size={90} color={acc} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 130, color: D.ink }}>+1.4K</span>
            </Glass>
          </div>
        )}
      </Cam>
    );
  },
  S1: ({ f, l, d, acc }) => (
    <Cam l={l} d={d}>
      <Shot f={f} t={start("S1") + 2} src="metrics.jpg" top={240} w={760} acc={acc} />
      <Track
        f={f}
        t={at("S1", "متوسط") - 4}
        top={1040}
        fillTo={24.2}
        fillColor={acc}
        marks={[
          { s: 22.9, label: "الهوك خلص 0:23", color: D.coral, t: at("S1", "والهوك") - 2, up: true },
          { s: 24.2, label: "المتوسط 0:24", color: acc, t: at("S1", "متوسط") + 6 },
        ]}
      />
    </Cam>
  ),
  S2: ({ f, l, d, acc }) => {
    const hook = pop(f, start("S2") + 2, 30, 220, 12);
    const tOut = at("S2", "طلعت") - 6;
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 330, left: 90, right: 90, display: "flex", gap: 20, direction: "rtl" }}>
          <div style={{ flex: 1, scale: String(hook) }}>
            <Glass acc={D.ok} on style={{ padding: "40px 20px", textAlign: "center" }}>
              <Ic n="check" size={100} color={D.ok} w={3} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink }}>الهوك</div>
              <div style={{ fontFamily: MONO, fontSize: 30, color: D.ink2, direction: "ltr" }}>0:00–0:23</div>
            </Glass>
          </div>
          <div style={{ flex: 1.6, scale: String(pop(f, at("S2", "الشرح") - 4, 30, 220, 12)) }}>
            <Glass acc={acc} on={f >= tOut} style={{ padding: "40px 20px", textAlign: "center", position: "relative", overflow: "hidden" }}>
              <Ic n="play" size={100} color={D.ink2} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.ink }}>الشرح</div>
              <div style={{ fontFamily: MONO, fontSize: 30, color: D.ink2, direction: "ltr" }}>0:23–1:50</div>
            </Glass>
          </div>
        </div>
        {Array.from({ length: 24 }).map((_, k) => {
          const p = ease(f, tOut + (k % 8) * 2, tOut + 26 + (k % 8) * 2);
          const x0 = 140 + (k % 8) * 110;
          const y0 = 860 + Math.floor(k / 8) * 110;
          return (
            <div key={k} style={{ position: "absolute", left: x0 - p * (700 + random(`o${k}`) * 300), top: y0 + p * (random(`v${k}`) - 0.5) * 200, opacity: 1 - p * 0.9 }}>
              <Ic n="user" size={70} color={k === 5 ? D.ok : D.ink2} />
            </div>
          );
        })}
      </Cam>
    );
  },
  S3: ({ f, l, d, acc }) => {
    const t1 = at("S3", "الحفظ") - 4;
    const t2 = at("S3", "اللايكات") - 4;
    const H = 560;
    const bar = (v: number, t: number) => H * (v / 4922) * ease(f, t, t + 20);
    const diff = pop(f, at("S3", "بالف") - 4, 30, 260, 10);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="رقم غريب" f={f} t={start("S3") + 2} size={80} top={260} color={D.ink2} />
        {[
          { v: 4922, t: t1, ic: "bookmark", c: acc, x: 640 },
          { v: 3519, t: t2, ic: "heart", c: D.no, x: 260 },
        ].map((b) => (
          <div key={b.ic} style={{ position: "absolute", left: b.x, top: 420, width: 180, height: H + 200, direction: "ltr", opacity: f >= b.t - 1 ? 1 : 0 }}>
            <div style={{ position: "absolute", bottom: 160, left: 0, right: 0, height: bar(b.v, b.t), borderRadius: 18, background: `linear-gradient(180deg, ${b.c}, ${b.c}55)`, boxShadow: `0 0 50px ${b.c}66` }} />
            <div style={{ position: "absolute", bottom: 170 + bar(b.v, b.t), left: -40, right: -40, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: D.ink }}>{en(Math.round(b.v * ease(f, b.t, b.t + 20)))}</div>
            <div style={{ position: "absolute", bottom: 60, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Ic n={b.ic} size={80} color={b.c} fill={`${b.c}33`} />
            </div>
          </div>
        ))}
        {diff > 0.01 && (
          <div style={{ position: "absolute", top: 1240, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(diff) }}>
            <div style={{ padding: "10px 40px 18px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 60, direction: "ltr", boxShadow: `0 20px 60px ${acc}88` }}>+1,403</div>
          </div>
        )}
      </Cam>
    );
  },
  S4: ({ f, l, d, acc }) => {
    const t = at("S4", "تحفظه") - 8;
    return (
      <Cam l={l} d={d} from={1.15} to={1}>
        <div style={{ position: "absolute", top: 260, left: 90, right: 90, display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 26, direction: "ltr" }}>
          {Array.from({ length: 36 }).map((_, k) => {
            const p = pop(f, t + k * 1.2, 30, 280, 12);
            return (
              <div key={k} style={{ display: "grid", placeItems: "center", scale: String(p), opacity: Math.min(1, p * 1.5) }}>
                <Ic n="bookmark" size={100} color={acc} fill={k % 7 === 3 ? acc : `${acc}22`} />
              </div>
            );
          })}
        </div>
        <Kinetic text="مرجع" f={f} t={at("S4", "ترجع") - 4} size={120} top={1200} color={D.ink} />
      </Cam>
    );
  },
  S5: ({ f, l, d, acc }) => {
    const t = at("S5", "ثلاثه") - 4;
    const lit = at("S5", "واحد") - 2;
    return (
      <Cam l={l} d={d}>
        <Count f={f} t={start("S5") + 2} to={1308} fmt={(v) => en(Math.round(v))} size={170} color={D.ink} top={240} />
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, alignItems: "center", opacity: ease(f, start("S5") + 10, start("S5") + 20) }}>
          <Ic n="share" size={60} color={acc} />
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: D.ink2 }}>مشاركة</span>
        </div>
        <div style={{ position: "absolute", top: 580, left: 170, right: 170, display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 22, direction: "ltr" }}>
          {Array.from({ length: 63 }).map((_, k) => {
            const p = pop(f, t + k * 0.5, 30, 300, 14);
            const on = k === 31 && f >= lit;
            return <div key={k} style={{ aspectRatio: "1", borderRadius: "50%", background: on ? acc : "rgba(255,255,255,0.18)", scale: String(p * (on ? 1.6 : 1)), boxShadow: on ? `0 0 40px ${acc}` : undefined }} />;
          })}
        </div>
        {f >= lit && <Kinetic text="1 من 63" f={f} t={lit} size={100} top={1240} color={acc} />}
      </Cam>
    );
  },
  S6: ({ f, l, d, acc }) => {
    const a = pop(f, at("S6", "مفيد") - 4, 30, 220, 12);
    const b = pop(f, at("S6", "ممتع") - 4, 30, 220, 12);
    return (
      <Cam l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, fontFamily: SANS, fontWeight: 700 }}>
          <span style={{ fontSize: 170, color: acc, scale: String(a), textShadow: `0 0 90px ${acc}99` }}>مفيد</span>
          <span style={{ fontSize: 120, color: D.ink2, opacity: b }}>&gt;</span>
          <span style={{ fontSize: 130, color: D.muted, scale: String(b), textDecoration: "line-through" }}>ممتع</span>
        </div>
      </Cam>
    );
  },
  S7: ({ f, l, d, acc }) => {
    const t = at("S7", "الوعد") - 4;
    const tAns = at("S7", "جوابه") - 2;
    const few = pop(f, at("S7", "قله") - 2, 30, 240, 10);
    return (
      <Cam l={l} d={d}>
        <Kinetic text="الغلطة" f={f} t={start("S7") + 2} size={110} top={300} color={acc} />
        <Track
          f={f}
          t={t}
          top={620}
          gap={[17, 85, tAns]}
          marks={[
            { s: 17, label: "الوعد 0:17", color: D.amber, t: t + 6, up: true },
            { s: 85, label: "الجواب 1:25", color: D.ok, t: at("S7", "دقيقه") - 4, up: true },
          ]}
        />
        {f >= at("S7", "دقيقه") - 2 && <Kinetic text="٦٨ ثانية" f={f} t={at("S7", "دقيقه") - 2} size={70} top={960} color={D.ink2} />}
        {few > 0.01 && (
          <div style={{ position: "absolute", top: 1130, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(few) }}>
            <div style={{ padding: "8px 36px 16px", borderRadius: 20, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 56, direction: "rtl" }}>وصله ٤٫٣٪</div>
          </div>
        )}
      </Cam>
    );
  },
  S8: ({ f, l, d, acc }) => {
    const t = at("S8", "اقصر") - 4;
    const shrink = ease(f, t, t + 24);
    const badge = pop(f, at("S8", "قبل") - 4, 30, 240, 11);
    const W = 820 * (1 - shrink * (34 / 110));
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 380, left: 130, width: 820, direction: "ltr" }}>
          <div style={{ fontFamily: MONO, fontSize: 34, color: D.muted, marginBottom: 12 }}>Part 1 · 1:50</div>
          <div style={{ height: 70, borderRadius: 20, background: D.glassB }} />
          <div style={{ fontFamily: MONO, fontSize: 34, color: acc, margin: "40px 0 12px" }}>Part 2 · {f >= t + 24 ? "1:16" : "…"}</div>
          <div style={{ width: W, height: 70, borderRadius: 20, background: acc, boxShadow: `0 0 40px ${acc}88` }} />
        </div>
        {badge > 0.01 && (
          <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(badge) }}>
            <Glass acc={D.ok} on style={{ padding: "20px 44px 26px", display: "flex", gap: 20, alignItems: "center", direction: "rtl" }}>
              <Ic n="check" size={70} color={D.ok} w={3} />
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: D.ink }}>الجواب قبل 0:30</span>
            </Glass>
          </div>
        )}
      </Cam>
    );
  },
  S9: ({ f, l, d, acc }) => {
    const endAt = at("S9", "وتابع") - 4;
    if (f < endAt) {
      const save = pop(f, start("S9") + 2, 30, 220, 12);
      const cm = pop(f, at("S9", "بالتعليقات") - 4, 30, 220, 12);
      return (
        <Cam l={l} d={d}>
          <div style={{ position: "absolute", top: 320, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(save) }}>
            <Glass acc={acc} on style={{ width: 300, height: 300, borderRadius: 80, display: "grid", placeItems: "center" }}>
              <Ic n="bookmark" size={170} color={acc} fill={`${acc}44`} w={1.6} />
            </Glass>
          </div>
          {cm > 0.01 && (
            <div style={{ position: "absolute", top: 760, left: 110, right: 110, scale: String(cm) }}>
              <Glass acc={acc} on style={{ padding: "28px 34px", display: "flex", gap: 20, alignItems: "center", direction: "rtl" }}>
                <Ic n="comment" size={64} color={acc} />
                <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.ink, lineHeight: 1.35 }}>وش الفيديو اللي يحلله Claude الجاي؟</span>
              </Glass>
            </div>
          )}
        </Cam>
      );
    }
    const logo = pop(f - endAt, 2, 30, 150, 12);
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: `0 0 120px ${acc}88` }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: acc, color: "#0A0A0B", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.03 * Math.sin(f / 5))) }}>+ تابع دبّرها</div>
        </div>
      </AbsoluteFill>
    );
  },
};

// ------------------------------------------------------------ cover + main
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={0} acc={D.no} />
    <div style={{ position: "absolute", top: 230, left: 90, right: 90, opacity: 0.5 }}>
      <Img src={staticFile("viralwhy/top.jpg")} style={{ width: "100%", borderRadius: 24 }} />
    </div>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,11,0.1) 0%, rgba(10,10,11,0.92) 50%)" }} />
    <div dir="rtl" style={{ position: "absolute", top: 820, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 96, lineHeight: 1.25 }}>٨٣ ألف مشاهدة</div>
      <div style={{ fontSize: 96, lineHeight: 1.25 }}>
        و<span style={{ color: D.no }}>٤٪ بس</span> كمّلوه
      </div>
      <div style={{ display: "inline-block", marginTop: 40, padding: "10px 44px 22px", borderRadius: 24, background: D.teal, color: "#0A0A0B", fontSize: 58 }}>Claude حلّل ليش نجح</div>
    </div>
  </AbsoluteFill>
);

export const ViralWhy: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const scenes = viralWhyTimeline.scenes;
  const idx = scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[scenes[idx - 1].id] : acc;
  const mix = interpolate(l, [0, 20], [0, 1], clamp);
  const cut = idx > 0 ? interpolate(l, [0, 8], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.18, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.85) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={viralWhyTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={viralWhyTimeline} src="audio/viralwhy/music/calm.mp3" />
      {scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="sparkle" at={start("H1") + 2} />
      <Sfx name="tick" at={at("H1", "ثلاثه") - 4} />
      <Sfx name="glitch" at={at("H2", "اربعه") - 4} />
      <Sfx name="impact" at={at("H2", "اربعه") + 10} />
      <Sfx name="pop" at={at("H3", "الف") - 4} />
      <Sfx name="ding" at={at("S1", "والهوك") - 2} />
      <Sfx name="swish" at={at("S2", "طلعت") - 6} />
      <Sfx name="level" at={at("S3", "الحفظ") - 4} />
      <Sfx name="impact" at={at("S3", "بالف") - 4} />
      <Sfx name="riser" at={at("S4", "تحفظه") - 14} gain={0.5} />
      <Sfx name="ding" at={at("S5", "واحد") - 2} />
      <Sfx name="thud" at={at("S6", "ممتع") - 4} />
      <Sfx name="thud" at={at("S7", "قله") - 2} />
      <Sfx name="check" at={at("S8", "قبل") - 4} />
      <Sfx name="riser" at={at("S9", "وتابع") - 16} />
      <Sfx name="pop" at={at("S9", "وتابع")} />
    </AbsoluteFill>
  );
};
export const ViralWhyThumb: React.FC = () => <Cover />;
