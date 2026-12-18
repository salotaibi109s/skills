import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/toptools-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** «أفضل ١٠ أدوات ذكاء اصطناعي في ٢٠٢٦… ووحدة لا تقرب منها» — dark countdown, voice: Abdulrahman. */
export const topToolsTimeline = data as TimelineData;
const TL = topToolsTimeline;
const { Sfx, SceneVoice, at, start, end } = makeStory(TL, "audio/toptools");
const T = TL.durationInFrames;

const D = { bg: "#0A0A0B", ink: "#F5F3EE", ink2: "#A8A39A", muted: "#6B675F", glassB: "rgba(255,255,255,0.12)", ok: "#34D399", no: "#F87171", coral: "#FF6B4A", purple: "#A78BFA", teal: "#2DD4BF", amber: "#FBBF24", blue: "#60A5FA", pink: "#F472B6", claude: "#D97757", panel: "#141416", line: "#2A2A2E" };

type Tool = { id: string; n: number; name: string; tag: string; acc: string };
const TOOLS: Tool[] = [
  { id: "T10", n: 10, name: "GameTranslator", tag: "تعريب الألعاب", acc: D.teal },
  { id: "T9", n: 9, name: "YouTube Auto-dub", tag: "دبلجة تلقائية", acc: D.no },
  { id: "T8", n: 8, name: "Windsor", tag: "كل الأرقام بمكان واحد", acc: D.blue },
  { id: "T7", n: 7, name: "Metricool", tag: "جدولة النشر", acc: D.purple },
  { id: "T6", n: 6, name: "vidIQ", tag: "أفكار وكلمات بحث", acc: D.ok },
  { id: "T5", n: 5, name: "Canva", tag: "أغلفة وتصاميم", acc: D.pink },
  { id: "T4", n: 4, name: "Topview", tag: "منتج ← إعلان", acc: D.amber },
  { id: "T3", n: 3, name: "Higgsfield", tag: "صور وفيديو مولّد", acc: D.purple },
  { id: "T2", n: 2, name: "Claude Cloud Agent", tag: "يشتغل وجوالك مقفل", acc: D.claude },
  { id: "T1", n: 1, name: "Claude", tag: "الأساس", acc: D.claude },
];
const ACC: Record<string, string> = { H: D.no, I: D.coral, X: D.no, O: D.coral, ...Object.fromEntries(TOOLS.map((t) => [t.id, t.acc])) };
const toolOf = (id: string) => TOOLS.find((t) => t.id === id);
const smooth = (x: number) => x * x * (3 - 2 * x);
const typed = (s: string, f: number, t0: number, cps = 1.4) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - t0) * cps))));

const ICON: Record<string, string[]> = {
  x: ["M6 6l12 12", "M18 6L6 18"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  bookmark: ["M6 3h12v18l-6-4-6 4z"],
  hourglass: ["M6 3h12", "M6 21h12", "M7 3c0 5 10 5 10 9s-10 4-10 9", "M17 3c0 5-10 5-10 9s10 4 10 9"],
  flame: ["M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 2 2 3 4 3 6 1-1 2-2 2-4 3 3 5 5 5 8 0 4-3 7-7 7z"],
  comment: ["M4 5h16v11H9l-5 4z"],
  play: ["M9 7.5l8 4.5-8 4.5z"],
  spark: ["M12 3v5", "M12 16v5", "M3 12h5", "M16 12h5", "M6 6l3 3", "M15 15l3 3", "M18 6l-3 3", "M9 15l-3 3"],
  cloud: ["M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 18z"],
};
const Ic: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 32, color = D.ink, w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

// ------------------------------------------------------------ chrome
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.8) % 72}px`, maskImage: "radial-gradient(circle at 50% 42%, black 0%, transparent 75%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 70) * 280 - 650, top: 620 + Math.cos(f / 90) * 160 - 650, width: 1300, height: 1300, borderRadius: "50%", background: `radial-gradient(circle, ${acc}40 0%, ${acc}00 62%)` }} />
    {Array.from({ length: 24 }).map((_, k) => {
      const x = random(`px${k}`) * 1080;
      const y = 1920 - ((f * (0.8 + random(`ps${k}`)) + random(`py${k}`) * 1920) % 2000);
      return <div key={k} style={{ position: "absolute", left: x, top: y, width: 3, height: 3, borderRadius: 2, background: k % 5 ? "rgba(255,255,255,0.35)" : acc }} />;
    })}
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

const Panel: React.FC<{ l: number; children: React.ReactNode; acc: string; h?: number; top?: number }> = ({ l, children, acc, h = 640, top = 640 }) => {
  const f = useCurrentFrame();
  const e = spring({ frame: l - 8, fps: 30, config: { damping: 15, stiffness: 120, mass: 0.8 } });
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: top + (1 - e) * 160 + Math.sin(f / 24) * 5, height: h, borderRadius: 36, background: `linear-gradient(160deg, ${D.panel}, #0d0d0f)`, border: `1.5px solid ${acc}66`, boxShadow: `0 40px 120px rgba(0,0,0,0.65), 0 0 80px ${acc}22, inset 0 1px 0 rgba(255,255,255,0.1)`, overflow: "hidden", opacity: Math.min(1, e * 1.5), transform: `perspective(2000px) rotateX(${(1 - e) * 24}deg) rotateY(${Math.sin(f / 50) * 3}deg)` }}>
      <div style={{ height: 54, borderBottom: `1px solid ${D.line}`, display: "flex", alignItems: "center", gap: 12, paddingLeft: 24, direction: "ltr" }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, bottom: 0 }}>{children}</div>
    </div>
  );
};

const Ladder: React.FC<{ f: number; id: string; acc: string }> = ({ f, id, acc }) => {
  const cur = toolOf(id)?.n ?? (id === "X" || id === "O" ? 0 : 11);
  return (
    <>
      <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 3, background: "rgba(255,255,255,0.1)", direction: "ltr", borderRadius: 2 }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, boxShadow: `0 0 14px ${acc}` }} />
      </div>
      <div style={{ position: "absolute", top: 100, left: 60, right: 60, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
        {TOOLS.map((t) => {
          const done = t.n > cur;
          const on = t.n === cur;
          return (
            <div key={t.id} style={{ width: 70, height: 70, borderRadius: 20, display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: on ? "#0A0A0B" : done ? D.ink : D.muted, background: on ? acc : done ? "rgba(255,255,255,0.10)" : "transparent", border: `1.5px solid ${on ? acc : D.glassB}`, scale: on ? String(1.12 + 0.04 * Math.sin(f / 5)) : "1", boxShadow: on ? `0 0 30px ${acc}aa` : undefined }}>
              {t.n}
            </div>
          );
        })}
      </div>
    </>
  );
};

const ALL: Word[] = TL.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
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
  if (f > chunk[chunk.length - 1].end + 24) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1560, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 62, lineHeight: 1.4 }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? acc : D.ink, textShadow: active ? `0 0 30px ${acc}99` : "0 4px 20px rgba(0,0,0,0.7)" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ tool title (rank slam + name)
const Title: React.FC<{ f: number; l: number; t: Tool }> = ({ f, l, t }) => {
  const p = spring({ frame: l, fps: 30, config: { damping: 11, stiffness: 220, mass: 0.6 } });
  const nm = spring({ frame: l - 5, fps: 30, config: { damping: 14, stiffness: 180, mass: 0.7 } });
  const big = t.n === 1;
  return (
    <div style={{ position: "absolute", top: 230, left: 60, right: 60, height: 360 }}>
      <div style={{ position: "absolute", right: 0, top: -20, fontFamily: MONO, fontWeight: 700, fontSize: big ? 330 : t.n === 10 ? 220 : 280, lineHeight: 1, color: t.acc, scale: String(2.2 - 1.2 * p), opacity: Math.min(1, p * 1.6), filter: p < 0.95 ? `blur(${(1 - p) * 18}px)` : undefined, textShadow: `0 0 70px ${t.acc}88`, direction: "ltr" }}>
        #{t.n}
      </div>
      <div style={{ position: "absolute", left: 0, top: 60, width: 560, direction: "ltr", opacity: Math.min(1, nm * 1.5), translate: `${(1 - nm) * -80}px 0px` }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: t.name.length > 12 ? 56 : 76, color: D.ink, lineHeight: 1.1 }}>{typed(t.name, f, start(t.id) + 5, 1.6)}</div>
        <div dir="rtl" style={{ display: "inline-block", marginTop: 22, padding: "6px 26px 14px", borderRadius: 40, background: `${t.acc}22`, border: `1.5px solid ${t.acc}`, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: t.acc }}>{t.tag}</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------ per-tool mock UIs
type SP = { f: number; l: number; d: number; acc: string };
const ago = (f: number, w: number, d = 0) => pop(f, w + d, 30, 220, 13);

const UI: Record<string, React.FC<SP>> = {
  T10: ({ f, l, acc }) => {
    const sw = ago(f, at("T10", "تعرب") - 4);
    return (
      <Panel l={l} acc={acc}>
        <AbsoluteFill style={{ background: "linear-gradient(180deg,#1b2a44 0%,#2d4a3e 60%,#1a2218 100%)" }}>
          {Array.from({ length: 7 }).map((_, k) => (
            <div key={k} style={{ position: "absolute", left: k * 140 - 40, bottom: 150 + (k % 3) * 30, width: 180, height: 220 + (k % 2) * 60, background: "#0f1a14", borderRadius: "90px 90px 0 0", opacity: 0.8 }} />
          ))}
          <div style={{ position: "absolute", left: 60, bottom: 120, width: 70, height: 130, borderRadius: 20, background: "#e0b070", translate: `${Math.sin(f / 8) * 6}px 0px` }} />
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 150, borderRadius: 18, background: "rgba(0,0,0,0.75)", border: "2px solid rgba(255,255,255,0.3)", padding: 24, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: "#fff" }}>
          <div style={{ direction: "ltr", opacity: 1 - sw, position: "absolute", top: 24, left: 24 }}>Find the key before the storm…</div>
          <div dir="rtl" style={{ opacity: sw, position: "absolute", top: 24, right: 24, translate: `0px ${(1 - sw) * 20}px` }}>دوّر المفتاح قبل العاصفة…</div>
        </div>
        <div style={{ position: "absolute", right: 30, top: 24, padding: "6px 20px 12px", borderRadius: 30, background: sw > 0.5 ? D.ok : "rgba(255,255,255,0.15)", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: "#0A0A0B" }}>EN → ع</div>
        <div style={{ position: "absolute", left: 30, top: 24, opacity: ago(f, at("T10", "ومجانيه")), scale: String(ago(f, at("T10", "ومجانيه"))), padding: "6px 22px 12px", borderRadius: 30, background: D.amber, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#0A0A0B" }}>مجانية</div>
      </Panel>
    );
  },
  T9: ({ f, l, acc }) => {
    const langs = ["English", "العربية", "Español", "Français", "हिन्दी"];
    const a = at("T9", "لكذا");
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 24, height: 300, borderRadius: 18, background: "linear-gradient(135deg,#3b1c1c,#1c1c3b)", display: "grid", placeItems: "center" }}>
          <div style={{ width: 120, height: 84, borderRadius: 24, background: D.no, display: "grid", placeItems: "center" }}>
            <Ic n="play" size={60} color="#fff" w={3} />
          </div>
          <div style={{ position: "absolute", left: 20, right: 20, bottom: 18, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.2)" }}>
            <div style={{ width: `${((l * 0.6) % 100).toFixed(1)}%`, height: "100%", background: D.no, borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 350, display: "flex", flexWrap: "wrap", gap: 16, justifyContent: "center" }}>
          {langs.map((g, i) => {
            const p = ago(f, a + i * 4);
            const isAr = i === 1;
            const lit = isAr && f > at("T9", "والعربي");
            return (
              <div key={g} style={{ padding: "8px 26px 14px", borderRadius: 30, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: lit ? "#0A0A0B" : D.ink, background: lit ? D.ok : "rgba(255,255,255,0.08)", border: `1.5px solid ${lit ? D.ok : D.glassB}`, scale: String(p * (lit ? 1.12 : 1)), opacity: Math.min(1, p * 1.4), display: "flex", alignItems: "center", gap: 8 }}>
                {lit && <Ic n="check" size={30} color="#0A0A0B" w={3} />}
                {g}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 40, height: 70, display: "flex", alignItems: "center", gap: 6, direction: "ltr" }}>
          {Array.from({ length: 48 }).map((_, k) => (
            <div key={k} style={{ flex: 1, height: 10 + Math.abs(Math.sin(k * 0.7 + f / 3)) * 56, borderRadius: 4, background: acc, opacity: 0.8 }} />
          ))}
        </div>
      </Panel>
    );
  },
  T8: ({ f, l, acc }) => {
    const srcs = ["TikTok", "YouTube", "Instagram", "Facebook"];
    const m = interpolate(f, [at("T8", "مكان") - 10, at("T8", "مكان") + 10], [0, 1], clamp);
    return (
      <Panel l={l} acc={acc}>
        {srcs.map((s, i) => {
          const p = ago(f, at("T8", "يجمع") + i * 4);
          const x0 = 40 + (i % 2) * 440;
          const y0 = 30 + Math.floor(i / 2) * 120;
          return (
            <div key={s} style={{ position: "absolute", left: x0 + (380 - x0) * smooth(m) * 0.0, top: y0 + (300 - y0) * smooth(m), width: 340, height: 90, borderRadius: 18, background: "rgba(255,255,255,0.07)", border: `1.5px solid ${D.glassB}`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", direction: "ltr", opacity: Math.min(1, p * 1.4) * (1 - m * 0.85), scale: String(p * (1 - m * 0.4)) }}>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: D.ink }}>{s}</span>
              <span style={{ fontFamily: MONO, fontSize: 30, color: acc }}>{["1.2K", "880", "640", "210"][i]}</span>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 40, right: 40, top: 280, height: 260, borderRadius: 22, background: `${acc}14`, border: `1.5px solid ${acc}`, opacity: m, scale: String(0.85 + 0.15 * m), direction: "ltr", display: "flex", alignItems: "flex-end", gap: 18, padding: 24 }}>
          {[40, 62, 48, 80, 70, 96, 88].map((h, k) => (
            <div key={k} style={{ flex: 1, height: `${h * interpolate(f, [at("T8", "مكان") + k * 2, at("T8", "مكان") + 14 + k * 2], [0, 1], clamp)}%`, borderRadius: 10, background: `linear-gradient(180deg, ${acc}, ${acc}55)` }} />
          ))}
        </div>
      </Panel>
    );
  },
  T7: ({ f, l, acc }) => {
    const days = ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];
    const plats = [D.no, D.ink, D.pink];
    return (
      <Panel l={l} acc={acc}>
        <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 30, display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 10 }}>
          {days.map((d, i) => (
            <div key={d} style={{ height: 470, borderRadius: 16, background: "rgba(255,255,255,0.05)", border: `1px solid ${D.line}`, padding: 8 }}>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: D.ink2, textAlign: "center", marginBottom: 10 }}>{d}</div>
              {plats.map((c, k) => {
                const p = ago(f, at("T7", "تجدول") + i * 3 + k * 5);
                return <div key={k} style={{ height: 90, marginBottom: 10, borderRadius: 12, background: `${c}33`, borderRight: `5px solid ${c}`, translate: `0px ${(1 - p) * -260}px`, opacity: Math.min(1, p * 1.5) }} />;
              })}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", opacity: ago(f, at("T7", "مره")), scale: String(ago(f, at("T7", "مره"))) }}>
          <div dir="rtl" style={{ padding: "8px 34px 16px", borderRadius: 30, background: acc, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#0A0A0B", display: "flex", gap: 10, alignItems: "center" }}>
            <Ic n="check" size={34} color="#0A0A0B" w={3} /> ٢١ منشور مجدول
          </div>
        </div>
      </Panel>
    );
  },
  T6: ({ f, l, acc }) => {
    const rows: [string, number][] = [["ai tools 2026", 92], ["claude tutorial", 81], ["كيف أبدأ قناة", 74], ["shorts ideas", 66], ["أدوات ذكاء اصطناعي", 88]];
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 24, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.07)", border: `1.5px solid ${D.glassB}`, display: "flex", alignItems: "center", padding: "0 30px", fontFamily: MONO, fontSize: 30, color: D.ink, direction: "ltr" }}>
          {typed("keyword research…", f, start("T6") + 6, 1.2)}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0 }}>|</span>
        </div>
        {rows.map(([k, s], i) => {
          const p = ago(f, at("T6", "افكار") + i * 5);
          return (
            <div key={k} style={{ position: "absolute", left: 30, right: 30, top: 120 + i * 92, height: 76, display: "flex", alignItems: "center", gap: 20, direction: k.match(/[a-z]/) ? "ltr" : "rtl", opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * 120}px 0px` }}>
              <div style={{ width: 330, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: D.ink }}>{k}</div>
              <div style={{ flex: 1, height: 18, borderRadius: 9, background: "rgba(255,255,255,0.08)", direction: "ltr" }}>
                <div style={{ width: `${s * p}%`, height: "100%", borderRadius: 9, background: s > 85 ? acc : `${acc}99` }} />
              </div>
              <div style={{ width: 70, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: acc }}>{Math.round(s * p)}</div>
            </div>
          );
        })}
      </Panel>
    );
  },
  T5: ({ f, l, acc }) => {
    const a = at("T5", "الاغلفه");
    const els = [
      { x: 60, y: 60, w: 760, h: 300, c: "linear-gradient(135deg,#ff6b4a,#a78bfa)", d: 0 },
      { x: 100, y: 120, w: 420, h: 80, c: "#fff", d: 6 },
      { x: 100, y: 220, w: 300, h: 60, c: "#FBBF24", d: 10 },
      { x: 600, y: 140, w: 180, h: 180, c: "#0A0A0B", d: 14, r: 90 },
    ];
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, background: "repeating-conic-gradient(rgba(255,255,255,0.03) 0 25%, transparent 0 50%) 0 0/40px 40px" }} />
        {els.map((e, i) => {
          const p = ago(f, a + e.d - 6);
          const from = [[-400, -200], [500, -300], [-500, 300], [500, 300]][i];
          return <div key={i} style={{ position: "absolute", left: e.x, top: e.y, width: e.w, height: e.h, borderRadius: e.r ?? 16, background: e.c, translate: `${from[0] * (1 - p)}px ${from[1] * (1 - p)}px`, rotate: `${(1 - p) * 25}deg`, opacity: Math.min(1, p * 1.5), outline: p < 0.98 ? `3px dashed ${acc}` : undefined, outlineOffset: 6 }} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center", gap: 20, direction: "ltr" }}>
          {["9:16", "16:9", "1:1"].map((r, i) => (
            <div key={r} style={{ padding: "8px 26px 12px", borderRadius: 26, border: `1.5px solid ${acc}`, color: acc, fontFamily: MONO, fontWeight: 700, fontSize: 30, opacity: ago(f, at("T5", "دقايق") + i * 4), scale: String(ago(f, at("T5", "دقايق") + i * 4)) }}>{r}</div>
          ))}
        </div>
      </Panel>
    );
  },
  T4: ({ f, l, acc }) => {
    const m = interpolate(f, [at("T4", "تصير") - 6, at("T4", "تصير") + 14], [0, 1], clamp);
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 60, top: 60, width: 320, height: 440, borderRadius: 20, background: "#e9e6e0", display: "grid", placeItems: "center", scale: String(1 - m * 0.25), translate: `${-m * 40}px 0px` }}>
          <div style={{ width: 120, height: 260, borderRadius: "40px 40px 24px 24px", background: "linear-gradient(180deg,#2DD4BF,#0f766e)", position: "relative" }}>
            <div style={{ position: "absolute", left: 35, top: -40, width: 50, height: 50, borderRadius: 10, background: "#111" }} />
          </div>
          <div style={{ position: "absolute", bottom: 14, fontFamily: SANS, fontSize: 24, color: "#555" }}>صورة عادية</div>
        </div>
        <div style={{ position: "absolute", left: 400, top: 250, fontSize: 80, color: acc, opacity: m, fontFamily: SANS, fontWeight: 700 }}>←</div>
        <div style={{ position: "absolute", right: 60, top: 40, width: 300, height: 480, borderRadius: 24, overflow: "hidden", background: `radial-gradient(circle at 50% 40%, ${acc}, #3b1d05)`, opacity: m, scale: String(0.7 + 0.3 * m), display: "grid", placeItems: "center" }}>
          <div style={{ width: 120, height: 260, borderRadius: "40px 40px 24px 24px", background: "linear-gradient(180deg,#2DD4BF,#0f766e)", rotate: `${Math.sin(f / 10) * 10}deg`, scale: String(1 + Math.sin(f / 8) * 0.05), boxShadow: "0 30px 60px rgba(0,0,0,0.5)" }} />
          {Array.from({ length: 8 }).map((_, k) => (
            <div key={k} style={{ position: "absolute", left: 150 + Math.cos(k + f / 10) * 120, top: 240 + Math.sin(k * 2 + f / 10) * 180, width: 8, height: 8, borderRadius: 4, background: "#fff" }} />
          ))}
          <div style={{ position: "absolute", top: 16, left: 16, padding: "4px 14px 8px", borderRadius: 14, background: "rgba(0,0,0,0.5)", display: "flex", gap: 6, alignItems: "center", fontFamily: MONO, fontSize: 22, color: "#fff" }}>
            <Ic n="play" size={22} color="#fff" /> 0:{String(Math.floor(l / 30) % 60).padStart(2, "0")}
          </div>
          <div dir="rtl" style={{ position: "absolute", bottom: 18, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#fff" }}>عرض اليوم!</div>
        </div>
      </Panel>
    );
  },
  T3: ({ f, l, acc }) => {
    const g = ["#ff6b4a,#3b0a5e", "#2dd4bf,#0b1d3a", "#fbbf24,#7c2d12", "#a78bfa,#1e1b4b", "#f472b6,#4a044e", "#60a5fa,#0c4a6e"];
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 30, right: 30, top: 30, display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
          {g.map((c, i) => {
            const p = ago(f, at("T3", "صور") + i * 4);
            const sharp = interpolate(f, [at("T3", "صور") + i * 4, at("T3", "صور") + i * 4 + 24], [16, 0], clamp);
            return (
              <div key={i} style={{ height: 250, borderRadius: 18, background: `linear-gradient(${i * 60}deg, ${c})`, position: "relative", overflow: "hidden", filter: `blur(${sharp}px)`, scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                <div style={{ position: "absolute", left: 40 + (i % 3) * 20, top: 60, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.35)" }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 80, background: "rgba(0,0,0,0.35)", clipPath: "polygon(0 60%,30% 10%,55% 50%,75% 20%,100% 55%,100% 100%,0 100%)" }} />
                {i % 2 === 1 && (
                  <div style={{ position: "absolute", right: 12, top: 12 }}>
                    <Ic n="play" size={34} color="#fff" w={2.5} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, display: "flex", justifyContent: "center", opacity: ago(f, at("T3", "عاليه")), scale: String(ago(f, at("T3", "عاليه"))) }}>
          <div style={{ padding: "6px 30px 12px", borderRadius: 30, background: acc, fontFamily: MONO, fontWeight: 700, fontSize: 32, color: "#0A0A0B", display: "flex", gap: 10, alignItems: "center", direction: "ltr" }}>
            <Ic n="spark" size={30} color="#0A0A0B" w={2.5} /> 4K
          </div>
        </div>
      </Panel>
    );
  },
  T2: ({ f, l, acc }) => {
    const steps = ["كتابة السكربت", "توليد الصوت", "رندر الفيديو", "تجهيز للنشر"];
    const lk = ago(f, at("T2", "مقفل") - 4);
    return (
      <Panel l={l} acc={acc}>
        <div style={{ position: "absolute", left: 40, top: 40, width: 260, height: 500, borderRadius: 40, background: "#050506", border: "3px solid #333", display: "grid", placeItems: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: 64, color: "#fff", position: "absolute", top: 60 }}>2:14</div>
          <div style={{ scale: String(0.6 + 0.4 * lk), opacity: Math.min(1, 0.3 + lk) }}>
            <Ic n="lock" size={110} color={lk > 0.5 ? acc : "#555"} w={2} />
          </div>
          <div style={{ position: "absolute", bottom: 30, width: 100, height: 6, borderRadius: 3, background: "#444" }} />
        </div>
        <div style={{ position: "absolute", left: 340, right: 40, top: 40, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: acc }}>
          <Ic n="cloud" size={44} color={acc} /> <span>Cloud</span>
        </div>
        {steps.map((s, i) => {
          const t0 = at("T2", "يكمل") + i * 12;
          const p = ago(f, t0);
          const done = f > t0 + 14;
          return (
            <div key={s} dir="rtl" style={{ position: "absolute", left: 340, right: 40, top: 130 + i * 100, height: 80, borderRadius: 16, background: done ? `${acc}22` : "rgba(255,255,255,0.05)", border: `1.5px solid ${done ? acc : D.glassB}`, display: "flex", alignItems: "center", gap: 16, padding: "0 20px", opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * 80}px 0px` }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, display: "grid", placeItems: "center", background: done ? acc : "transparent", border: `2px solid ${done ? acc : D.muted}` }}>
                {done ? <Ic n="check" size={28} color="#0A0A0B" w={3} /> : <div style={{ width: 16, height: 16, borderRadius: 8, border: `3px solid ${acc}`, borderTopColor: "transparent", rotate: `${f * 12}deg` }} />}
              </div>
              <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: D.ink }}>{s}</span>
            </div>
          );
        })}
      </Panel>
    );
  },
  T1: ({ f, l, acc }) => {
    const outs = [
      ["السكربت", at("T1", "السكربت")],
      ["الأوامر", at("T1", "والاوامر")],
      ["الخطة", at("T1", "والخطه")],
    ] as const;
    return (
      <Panel l={l} acc={acc} h={680}>
        <div style={{ position: "absolute", left: 40, right: 40, top: 30, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: acc, direction: "ltr" }}>
          <span style={{ fontSize: 44, rotate: `${f * 2}deg`, display: "inline-block" }}>✻</span> Claude
        </div>
        <div dir="rtl" style={{ position: "absolute", right: 40, top: 110, maxWidth: 600, padding: "16px 26px 22px", borderRadius: 22, background: "rgba(255,255,255,0.08)", fontFamily: SANS, fontWeight: 600, fontSize: 32, color: D.ink }}>
          {typed("جهّز لي فيديو الأسبوع كامل", f, start("T1") + 8, 1.3)}
        </div>
        {outs.map(([s, t], i) => {
          const p = ago(f, t - 4);
          return (
            <div key={s} dir="rtl" style={{ position: "absolute", left: 40 + i * 270, top: 280, width: 240, height: 300, borderRadius: 20, background: `linear-gradient(160deg, ${acc}30, rgba(255,255,255,0.03))`, border: `1.5px solid ${acc}`, padding: 22, scale: String(p), opacity: Math.min(1, p * 1.4), rotate: `${(1 - p) * (i - 1) * 20}deg`, boxShadow: `0 20px 50px rgba(0,0,0,0.5)` }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: acc, marginBottom: 16 }}>{s}</div>
              {[0.9, 0.7, 0.8, 0.5, 0.75].map((w, k) => (
                <div key={k} style={{ width: `${w * 100}%`, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.25)", marginBottom: 16 }} />
              ))}
            </div>
          );
        })}
      </Panel>
    );
  },
};

// ------------------------------------------------------------ scenes
const Hook: React.FC<SP> = ({ f, l }) => {
  const q = pop(f, 6, 30, 200, 12);
  const x = pop(f, at("H", "لا") - 2, 30, 260, 10);
  const line2 = pop(f, at("H", "ووحده") - 2);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 230, top: 330, width: 460, height: 460, filter: `blur(${22 - 6 * Math.min(1, l / 120)}px)`, scale: String(0.9 + 0.1 * q), rotate: `${Math.sin(f / 20) * 6}deg` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #ffb36b, #e8661f 60%, #5c2507)" }} />
        <div style={{ position: "absolute", left: 120, top: 120, width: 220, height: 220, borderRadius: "50%", background: "#13263f", border: "26px solid #fff" }} />
        <div style={{ position: "absolute", left: -60, top: 80, width: 260, height: 70, borderRadius: 35, background: "#fff", rotate: "-30deg" }} />
      </div>
      <div style={{ position: "absolute", left: 540 - 170, top: 390, width: 340, height: 340, display: "grid", placeItems: "center", scale: String(x * 1.0), opacity: Math.min(1, x * 1.4), rotate: `${(1 - x) * -40}deg` }}>
        <Ic n="x" size={340} color={D.no} w={3.2} />
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 850, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, color: D.ink2, opacity: q }}>خمّن مين؟</div>
      <div dir="rtl" style={{ position: "absolute", top: 980, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 96, lineHeight: 1.25, color: D.ink }}>
        <div style={{ opacity: pop(f, 10), translate: `0px ${(1 - pop(f, 10)) * 40}px` }}>
          <span style={{ color: D.ok }}>١٠</span> تستاهل…
        </div>
        <div style={{ opacity: line2, translate: `0px ${(1 - line2) * 40}px`, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
          و<span style={{ color: D.no }}>١</span> لا تقرب منها
          <span style={{ display: "inline-grid", placeItems: "center", width: 90, height: 90, borderRadius: 20, background: D.no }}>
            <Ic n="x" size={64} color="#fff" w={3.5} />
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Intro: React.FC<SP> = ({ f, l }) => {
  const b = pop(f, at("I", "احفظ") - 3, 30, 240, 11);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, display: "flex", justifyContent: "center", direction: "ltr", gap: 0 }}>
        {TOOLS.map((t, i) => {
          const p = pop(f, start("I") + i * 2);
          return (
            <div key={t.id} style={{ width: 96, height: 240, marginLeft: -6, borderRadius: 22, background: `linear-gradient(180deg, ${t.acc}, ${t.acc}33)`, display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#0A0A0B", scale: String(p), translate: `0px ${(1 - p) * 200 + Math.sin(f / 8 + i) * 8}px`, boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
              {t.n}
            </div>
          );
        })}
      </div>
      <div dir="rtl" style={{ position: "absolute", top: 660, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 92, color: D.ink, opacity: pop(f, start("I") + 4) }}>
        من العاشرة <span style={{ color: D.coral }}>للأولى</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center" }}>
        <div dir="rtl" style={{ padding: "16px 50px 26px", borderRadius: 60, background: D.amber, display: "flex", alignItems: "center", gap: 18, fontFamily: SANS, fontWeight: 700, fontSize: 60, color: "#0A0A0B", scale: String(b * (1 + 0.03 * Math.sin(f / 4))), opacity: Math.min(1, b * 1.4), boxShadow: `0 20px 60px ${D.amber}66` }}>
          <Ic n="bookmark" size={60} color="#0A0A0B" w={2.6} /> احفظ الفيديو
        </div>
      </div>
      {l < 0 && null}
    </AbsoluteFill>
  );
};

const Avoid: React.FC<SP> = ({ f, l }) => {
  const stamp = pop(f, at("X", "بلندر") - 2, 30, 260, 9);
  const prog = interpolate(f, [start("X"), end("X")], [0.04, 0.19], clamp);
  const tok = interpolate(f, [at("X", "ويستهلك") - 10, at("X", "كثير") + 10], [0.3, 0.97], clamp);
  const slow = pop(f, at("X", "طويل") - 2);
  const burn = pop(f, at("X", "توكن") - 2);
  const verdict = pop(f, at("X", "يستاهل") - 2, 30, 260, 10);
  const shake = verdict > 0.2 && verdict < 0.9 ? Math.sin(f * 3) * 8 : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0px` }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, height: 520, borderRadius: 32, background: D.panel, border: `1.5px solid ${D.line}`, overflow: "hidden", boxShadow: "0 40px 120px rgba(0,0,0,0.6)" }}>
        <div style={{ position: "absolute", left: 30, top: 30, fontFamily: MONO, fontSize: 30, color: D.ink2, direction: "ltr" }}>Rendering frame {Math.floor(300 + prog * 1324)} / 1624</div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 90, height: 24, borderRadius: 12, background: "rgba(255,255,255,0.08)", direction: "ltr" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 12, background: D.amber }} />
        </div>
        <div style={{ position: "absolute", left: 30, top: 140, fontFamily: MONO, fontSize: 30, color: D.no, direction: "ltr" }}>ETA 1h 52m</div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 220, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: D.ink2, direction: "rtl" }}>استهلاك التوكن</div>
        <div style={{ position: "absolute", left: 30, right: 30, top: 280, height: 60, borderRadius: 16, background: "rgba(255,255,255,0.08)", direction: "ltr", overflow: "hidden" }}>
          <div style={{ width: `${tok * 100}%`, height: "100%", background: `linear-gradient(90deg, ${D.amber}, ${D.no})`, boxShadow: tok > 0.85 ? `0 0 40px ${D.no}` : undefined }} />
        </div>
        <div style={{ position: "absolute", right: 30, top: 360, fontFamily: MONO, fontWeight: 700, fontSize: 44, color: tok > 0.85 ? D.no : D.amber }}>{Math.round(tok * 100)}%</div>
        <div style={{ position: "absolute", left: 30, top: 380, width: 120, height: 120, opacity: 0.6, rotate: `${l * 4}deg` }}>
          <Ic n="hourglass" size={110} color={D.ink2} />
        </div>
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 880, textAlign: "center", scale: String(1.6 - 0.6 * stamp), opacity: Math.min(1, stamp * 1.5), rotate: `${(1 - stamp) * 8 - 3}deg` }}>
        <div style={{ display: "inline-block", padding: "14px 40px 26px", border: `6px solid ${D.no}`, borderRadius: 24, fontFamily: SANS, fontWeight: 700, fontSize: 60, color: D.no, background: `${D.no}12` }}>
          لا تقرب منها
          <div style={{ fontSize: 50, color: D.ink, marginTop: 6 }}>بلندر + الذكاء الاصطناعي</div>
        </div>
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 1200, display: "flex", justifyContent: "center", gap: 24, fontFamily: SANS, fontWeight: 700, fontSize: 42, color: D.ink2 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 10, opacity: slow, scale: String(slow) }}>
          <Ic n="hourglass" size={44} color={D.amber} /> بطيء
        </span>
        <span style={{ color: D.muted }}>·</span>
        <span style={{ display: "flex", alignItems: "center", gap: 10, opacity: burn, scale: String(burn) }}>
          <Ic n="flame" size={44} color={D.no} /> يستهلك توكن كثير
        </span>
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 36, color: D.muted, opacity: pop(f, at("X", "قوي") - 2) }}>
        البرنامج نفسه قوي ومجاني، بس مو للمحتوى السريع
      </div>
    </AbsoluteFill>
  );
};

const Outro: React.FC<SP> = ({ f }) => {
  const q = pop(f, start("O") + 2);
  const logo = pop(f, at("O", "اكتبها") + 6, 30, 160, 12);
  return (
    <AbsoluteFill>
      <div dir="rtl" style={{ position: "absolute", top: 340, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 84, lineHeight: 1.3, color: D.ink, opacity: q, translate: `0px ${(1 - q) * 40}px` }}>
        وش الأداة اللي <span style={{ color: D.coral }}>ما تستغني</span> عنها؟
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 650, display: "flex", justifyContent: "center" }}>
        <div dir="rtl" style={{ padding: "16px 44px 24px", borderRadius: 50, background: "rgba(255,255,255,0.08)", border: `1.5px solid ${D.glassB}`, display: "flex", alignItems: "center", gap: 16, fontFamily: SANS, fontWeight: 700, fontSize: 48, color: D.ink, scale: String(pop(f, at("O", "اكتبها") - 2)) }}>
          <Ic n="comment" size={52} color={D.coral} /> اكتبها في التعليقات
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: Math.min(1, logo * 1.4), scale: String(0.8 + 0.2 * logo) }}>
        <Img src={staticFile("brand/logo-white.png")} style={{ width: 460 }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SP>> = {
  H: Hook,
  I: Intro,
  X: Avoid,
  O: Outro,
  ...Object.fromEntries(
    TOOLS.map((t) => [
      t.id,
      (p: SP) => {
        const U = UI[t.id];
        return (
          <AbsoluteFill>
            <Title f={p.f} l={p.l} t={t} />
            <U {...p} />
          </AbsoluteFill>
        );
      },
    ]),
  ),
};

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={0} acc={D.coral} />
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", direction: "ltr" }}>
      {TOOLS.map((t) => (
        <div key={t.id} style={{ width: 96, height: 220, marginLeft: -6, borderRadius: 22, background: `linear-gradient(180deg, ${t.acc}, ${t.acc}33)`, display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 44, color: "#0A0A0B" }}>
          {t.n}
        </div>
      ))}
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 640, left: 50, right: 50, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 96, lineHeight: 1.2 }}>
        أفضل <span style={{ color: D.ok }}>١٠</span> أدوات
      </div>
      <div style={{ fontSize: 96, lineHeight: 1.2 }}>ذكاء اصطناعي ٢٠٢٦</div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 16, marginTop: 40, padding: "10px 40px 22px", borderRadius: 24, background: D.no, color: "#fff", fontSize: 64 }}>
        <Ic n="x" size={60} color="#fff" w={3.5} /> ووحدة لا تقرب منها
      </div>
    </div>
  </AbsoluteFill>
);

export const TopTools: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = TL.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = TL.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const acc = ACC[sc.id];
  const prevAcc = idx > 0 ? ACC[TL.scenes[idx - 1].id] : acc;
  const mix = interpolate(l, [0, 16], [0, 1], clamp);
  const cut = idx > 0 ? interpolate(l, [0, 8], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.22, 0], clamp) : 0;
  const dir = idx % 2 ? 1 : -1;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
      <Backdrop f={f} acc={mix < 1 ? prevAcc : acc} />
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <Backdrop f={f} acc={acc} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String(1 + cut * 0.1), translate: `${cut * 120 * dir}px 0px`, filter: cut > 0.03 ? `blur(${cut * 12}px)` : undefined }}>
        <C f={f} l={l} d={d} acc={acc} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Ladder f={f} id={sc.id} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1460, height: 460, background: "linear-gradient(180deg, rgba(10,10,11,0) 0%, rgba(10,10,11,0.85) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <MusicBed timeline={TL} src="audio/toptools/music/calm.mp3" />
      {TL.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      {TOOLS.map((t) => (
        <Sfx key={t.id} name={t.n === 1 ? "impact" : "thud"} at={start(t.id) + 3} gain={0.7} />
      ))}
      <Sfx name="glitch" at={start("H") + 4} gain={0.5} />
      <Sfx name="impact" at={at("H", "لا") - 2} />
      <Sfx name="pop" at={at("I", "احفظ") - 3} />
      <Sfx name="swish" at={at("T10", "تعرب") - 4} gain={0.6} />
      <Sfx name="check" at={at("T9", "والعربي") + 2} />
      <Sfx name="level" at={at("T8", "مكان") - 4} gain={0.6} />
      <Sfx name="check" at={at("T7", "مره")} />
      <Sfx name="type" at={start("T6") + 6} gain={0.6} />
      <Sfx name="swish" at={at("T5", "الاغلفه") - 6} gain={0.6} />
      <Sfx name="sparkle" at={at("T4", "تصير") - 2} />
      <Sfx name="sparkle" at={at("T3", "صور")} gain={0.6} />
      <Sfx name="tick" at={at("T2", "مقفل") - 4} />
      <Sfx name="riser" at={at("T1", "والاولى") - 18} gain={0.5} />
      <Sfx name="ding" at={at("T1", "الاساس")} />
      <Sfx name="glitch" at={start("X") + 2} gain={0.6} />
      <Sfx name="impact" at={at("X", "بلندر") - 2} />
      <Sfx name="thud" at={at("X", "يستاهل") - 2} />
      <Sfx name="pop" at={at("O", "اكتبها") - 2} />
      <Sfx name="sparkle" at={at("O", "اكتبها") + 6} gain={0.6} />
    </AbsoluteFill>
  );
};
export const TopToolsThumb: React.FC = () => <Cover />;
