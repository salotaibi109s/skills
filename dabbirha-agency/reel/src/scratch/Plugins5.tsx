import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/plugins5-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO, SERIF } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/**
 * «أفضل ٥ إضافات لـ Claude Code» — cream paper, coral accent, numbered icon badges,
 * typewriter titles and serif accent words (style brief from the owner's reference). Voice: Nasser.
 */
export const plugins5Timeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(plugins5Timeline, "audio/plugins5");

const C = {
  bg: "#FBF8F3",
  dot: "#E7DFD3",
  ink: "#1C1B1A",
  ink2: "#5F5A53",
  muted: "#A39B90",
  coral: "#E0775C",
  coralSoft: "#F6D9CF",
  card: "#FFFFFF",
  line: "#ECE5DA",
  ok: "#3E9B6E",
};
const smooth = (x: number) => x * x * (3 - 2 * x);
const typed = (s: string, f: number, t0: number, cps = 0.7) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((f - t0) * cps))));

// ------------------------------------------------------------ hand-drawn-ish icons (coral/ink line work)
const Glyph: React.FC<{ k: number; size?: number }> = ({ k, size = 70 }) => {
  const s = { stroke: C.ink, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<number, React.ReactNode> = {
    // 1 ponytail: a head with a tie
    1: (
      <>
        <circle cx="12" cy="9" r="4.5" {...s} fill={C.ink} />
        <path d="M12 13.5c0 3-1 5-2.5 7" {...s} />
        <circle cx="12" cy="13.6" r="1.2" fill={C.coral} />
      </>
    ),
    // 2 unslop: paint roller
    2: (
      <>
        <rect x="4" y="4" width="13" height="5" rx="1.5" {...s} fill={C.coral} />
        <path d="M17 6.5h2.5v4H11v3" {...s} />
        <rect x="9.5" y="13.5" width="3" height="7" rx="1" {...s} fill={C.ink} />
      </>
    ),
    // 3 elephant
    3: (
      <>
        <ellipse cx="12" cy="12" rx="6" ry="5" {...s} fill="#B9B3AB" />
        <ellipse cx="6" cy="10.5" rx="3" ry="3.6" {...s} fill="#D7CFC5" />
        <ellipse cx="18" cy="10.5" rx="3" ry="3.6" {...s} fill="#D7CFC5" />
        <path d="M12 14v5" {...s} strokeWidth={2.6} />
        <circle cx="10" cy="11" r=".8" fill={C.ink} />
        <circle cx="14" cy="11" r=".8" fill={C.ink} />
      </>
    ),
    // 4 agent reach: reaching arm
    4: (
      <>
        <path d="M5 19L17 7" {...s} strokeWidth={3} />
        <circle cx="18" cy="6" r="2.4" {...s} fill={C.coral} />
        <circle cx="9" cy="15" r="1.3" fill={C.coral} />
        <circle cx="12.5" cy="11.5" r="1.3" fill={C.coral} />
      </>
    ),
    // 5 setup: gear
    5: (
      <>
        <circle cx="12" cy="12" r="3" {...s} fill={C.coral} />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" {...s} strokeWidth={3} />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {g[k]}
    </svg>
  );
};
const Badge: React.FC<{ k: number; size?: number; p?: number; num?: boolean }> = ({ k, size = 130, p = 1, num = true }) => (
  <div style={{ position: "relative", width: size, height: size, scale: String(Math.max(0, p)), opacity: Math.min(1, p * 1.5) }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, background: C.card, border: `${Math.max(3, size / 26)}px solid ${C.coral}`, display: "grid", placeItems: "center", boxShadow: `0 10px 30px rgba(224,119,92,0.22)` }}>
      <Glyph k={k} size={size * 0.58} />
    </div>
    {num && <div style={{ position: "absolute", top: -6, right: -6, width: size * 0.32, height: size * 0.32, borderRadius: size, background: C.coral, color: "#fff", fontFamily: MONO, fontSize: size * 0.18, display: "grid", placeItems: "center", border: "3px solid #fff" }}>{k}</div>}
  </div>
);
const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, borderRadius: 22, boxShadow: "0 24px 60px rgba(60,40,20,0.14), 0 0 0 1px rgba(0,0,0,0.04)", ...style }}>{children}</div>
);
const Bars: React.FC<{ n?: number; w?: number; red?: number[] }> = ({ n = 5, w = 360, red = [] }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 14, width: w }}>
    {Array.from({ length: n }).map((_, i) => (
      <div key={i} style={{ height: 10, borderRadius: 5, width: `${[92, 70, 84, 58, 76, 66][i % 6]}%`, background: red.includes(i) ? C.coral : i % 3 === 2 ? "#CFC7BC" : C.ink }} />
    ))}
  </div>
);

// ------------------------------------------------------------ backdrop + header + captions
const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: C.bg }}>
    <AbsoluteFill style={{ backgroundImage: `radial-gradient(${C.dot} 2px, transparent 2.6px)`, backgroundSize: "36px 36px", backgroundPosition: `${(f * 0.15) % 36}px 0px` }} />
  </AbsoluteFill>
);
const ORD = ["", "الأولى", "الثانية", "الثالثة", "الرابعة", "والأخيرة"];
const NAME = ["", "Ponytail", "Unslop", "Elephant-Goldfish", "Agent Reach", "Claude Code Setup"];
const Title: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const t0 = start(`P${k}`) + 2;
  const p = pop(f, t0, 30, 220, 13);
  const name = typed(NAME[k], f, t0 + 6, 0.8);
  return (
    <div style={{ position: "absolute", top: 150, left: 70, right: 70, display: "flex", alignItems: "center", gap: 22, direction: "ltr" }}>
      <Badge k={k} size={96} p={p} num={false} />
      <div>
        <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.coral, textAlign: "left", opacity: p }}>
          {ORD[k]}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 66, color: C.ink, lineHeight: 1.1 }}>
          {name}
          <span style={{ display: "inline-block", width: 4, height: 60, marginLeft: 4, background: C.coral, opacity: Math.floor(f / 8) % 2 ? 1 : 0.15, verticalAlign: "middle" }} />
        </div>
      </div>
    </div>
  );
};

const ACCENT = /بوني|أنسلوب|انسلوب|إليفانت|قولدفش|إيجنت|ريتش|كلود|ببلاش|نص|مصمم|الخطة|ضعيفة|رسمية|احتياطي|المثبّت|خمس|رسوم/;
const ALL: Word[] = plugins5Timeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
const CHUNKS: Word[][] = (() => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ALL) {
    cur.push(w);
    if (cur.length >= 3 || /[،,.؟?!…:]»?$/.test(w.raw ?? w.text)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{ f: number }> = ({ f }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 2) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 24) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top: 1470, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.28em", fontSize: 66, lineHeight: 1.45 }}>
      {chunk.map((w, i) => {
        const on = f >= w.start - 2;
        const s = spring({ frame: f - w.start + 2, fps: 30, config: { damping: 14, stiffness: 260, mass: 0.5 } });
        const raw = (w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "");
        const acc = ACCENT.test(raw);
        return (
          <span key={`${idx}-${i}`} style={{ display: "inline-block", fontFamily: acc ? SERIF : SANS, fontWeight: acc ? 600 : 600, fontStyle: acc ? "italic" : "normal", color: acc ? C.coral : on ? C.ink : C.muted, opacity: on ? Math.min(1, s * 1.6) : 0.35, translate: `0px ${(1 - s) * 18}px` }}>
            {raw}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes
type SP = { f: number; l: number; d: number };
const Cam: React.FC<{ l: number; d: number; children: React.ReactNode }> = ({ l, d, children }) => (
  <AbsoluteFill style={{ scale: String(1.05 - 0.05 * smooth(Math.min(1, l / Math.max(1, d)))), transformOrigin: "50% 40%" }}>{children}</AbsoluteFill>
);

const SCENES: Record<string, React.FC<SP>> = {
  P0: ({ f, l, d }) => {
    const five = pop(f, start("P0") + 2, 30, 180, 11);
    const chip = pop(f, at("P0", "كود") - 4, 30, 220, 12);
    const gh = pop(f, at("P0", "هب") - 2, 30, 220, 12);
    const free = pop(f, at("P0", "ببلاش") - 2, 30, 240, 10);
    const ring = ease(f, at("P0", "تخلي") - 6, at("P0", "تخلي") + 16);
    return (
      <Cam l={l} d={d}>
        <div style={{ position: "absolute", top: 160, left: 120, scale: String(five), transformOrigin: "left top" }}>
          <div style={{ position: "relative", fontFamily: SANS, fontWeight: 700, fontSize: 300, color: C.coral, lineHeight: 1, textShadow: `0 16px 40px ${C.coralSoft}` }}>
            5
            <svg width="150" height="90" viewBox="0 0 30 18" style={{ position: "absolute", top: -40, left: 20, rotate: "-10deg" }}>
              <path d="M2 16L4 4l7 6 4-8 4 8 7-6 2 12z" fill="#E8B23A" stroke={C.ink} strokeWidth="1" />
            </svg>
          </div>
        </div>
        <div style={{ position: "absolute", top: 210, right: 110, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 14 }}>
          <div style={{ padding: "8px 26px 12px", borderRadius: 999, background: C.ink, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 40, scale: String(chip), direction: "ltr" }}>Claude Code</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 58, color: C.ink, opacity: chip }}>إضافات</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.ink2, opacity: gh, direction: "ltr" }}>▢ on GitHub</div>
          <div style={{ padding: "4px 18px 8px", borderRadius: 999, background: C.coralSoft, color: C.coral, fontFamily: MONO, fontSize: 24, opacity: gh, direction: "ltr" }}>● LIVE NOW</div>
        </div>
        <div style={{ position: "absolute", left: 540 - 120, top: 820 - 120, width: 240, height: 240, borderRadius: 50, background: C.coralSoft, display: "grid", placeItems: "center", rotate: `${f * 0.6}deg` }}>
          <svg width="150" height="150" viewBox="0 0 24 24">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={i} x1="12" y1="12" x2={12 + Math.cos((i / 12) * Math.PI * 2) * 10} y2={12 + Math.sin((i / 12) * Math.PI * 2) * 10} stroke={C.coral} strokeWidth="2.2" strokeLinecap="round" />
            ))}
          </svg>
        </div>
        {[1, 2, 3, 4, 5].map((k) => {
          const a = -Math.PI / 2 + ((k - 1) / 5) * Math.PI * 2;
          const r = 300 * ring;
          return (
            <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * r - 70, top: 820 + Math.sin(a) * r - 70 }}>
              <Badge k={k} size={140} p={pop(f, at("P0", "تخلي") - 6 + k * 3, 30, 220, 12)} />
            </div>
          );
        })}
        {free > 0.01 && (
          <div style={{ position: "absolute", left: 720, top: 560, scale: String(free), rotate: "10deg" }}>
            <div style={{ position: "relative", padding: "14px 26px 18px", borderRadius: "14px 30px 30px 14px", background: C.coral, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 56, textAlign: "center", boxShadow: "0 16px 40px rgba(224,119,92,0.4)" }}>
              $0
              <div style={{ fontSize: 22, fontFamily: MONO }}>FREE</div>
            </div>
          </div>
        )}
      </Cam>
    );
  },
  P1: ({ f, l, d }) => {
    const card = pop(f, at("P1", "يكتب") - 4, 30, 200, 13);
    const shrink = ease(f, at("P1", "اقل") - 2, at("P1", "اقل") + 20);
    const bench = pop(f, at("P1", "باختبارهم") - 4, 30, 200, 13);
    const v = Math.round(interpolate(f, [at("P1", "نص") - 4, at("P1", "نص") + 16], [100, 46], clamp));
    const safe = pop(f, at("P1", "الامان") - 2, 30, 240, 11);
    return (
      <Cam l={l} d={d}>
        <Title f={f} k={1} />
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(card) }}>
          <Card style={{ padding: "26px 34px 34px", width: 560 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              {[C.coral, "#E8B23A", C.ok].map((c) => (
                <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
              ))}
            </div>
            <div style={{ height: 300 - shrink * 160, overflow: "hidden" }}>
              <Bars n={9} w={490} red={[1]} />
            </div>
          </Card>
        </div>
        {bench > 0.01 && (
          <div style={{ position: "absolute", top: 820, left: 150, right: 150, scale: String(bench), direction: "ltr" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 22px", borderRadius: 999, background: C.ink, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 28, marginBottom: 22 }}>⏱ باختبارهم</div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: C.muted, marginBottom: 8 }}>LINES OF CODE</div>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ flex: 1, height: 46, borderRadius: 23, background: C.line, overflow: "hidden" }}>
                <div style={{ width: `${v}%`, height: "100%", borderRadius: 23, background: C.ink, color: "#fff", fontFamily: MONO, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 16 }}>{v}%</div>
              </div>
              <div style={{ padding: "6px 18px", borderRadius: 14, background: C.coral, color: "#fff", fontFamily: MONO, fontWeight: 500, fontSize: 32, opacity: v < 100 ? 1 : 0 }}>-{100 - v}%</div>
            </div>
          </div>
        )}
        {safe > 0.01 && (
          <div style={{ position: "absolute", top: 1060, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(safe) }}>
            <div style={{ padding: "10px 28px 14px", borderRadius: 16, border: `3px solid ${C.ok}`, color: C.ok, fontFamily: SANS, fontWeight: 700, fontSize: 36 }}>🛡 الأمان ما تأثر</div>
          </div>
        )}
      </Cam>
    );
  },
  P2: ({ f, l, d }) => {
    const ugly = pop(f, at("P2", "تطبيقك") - 4, 30, 200, 12);
    const sweep = ease(f, at("P2", "وتخليه") - 6, at("P2", "وتخليه") + 22);
    const pro = pop(f, at("P2", "مصمم") - 2, 30, 240, 11);
    const rollerX = interpolate(sweep, [0, 1], [-60, 620]);
    return (
      <Cam l={l} d={d}>
        <Title f={f} k={2} />
        <div style={{ position: "absolute", top: 420, left: 270, width: 540, height: 640 }}>
          <div style={{ position: "absolute", inset: 0, scale: String(ugly), clipPath: `inset(0 0 0 ${sweep * 100}%)` }}>
            <div style={{ width: "100%", height: "100%", borderRadius: 26, background: "linear-gradient(160deg,#B54BE0,#FF6FB1 50%,#FFD24A)", padding: 34, boxShadow: "0 24px 60px rgba(0,0,0,0.2)", rotate: "-2deg" }}>
              <div style={{ fontFamily: "Impact, sans-serif", fontSize: 76, color: "#FFF34A", textShadow: "4px 4px 0 #6B21A8", direction: "ltr" }}>MY APP!!!</div>
              <div style={{ fontFamily: "cursive", fontSize: 30, color: "#fff", direction: "ltr" }}>the BEST app EVER</div>
              {["#FF3B3B", "#22C55E", "#F59E0B"].map((c, i) => (
                <div key={c} style={{ position: "absolute", left: 60 + i * 110, top: 260 + i * 30, padding: "10px 22px", borderRadius: 999, background: c, color: "#fff", fontFamily: "cursive", fontSize: 26, rotate: `${-10 + i * 12}deg` }}>
                  CLICK!
                </div>
              ))}
              <div style={{ position: "absolute", left: 40, right: 40, bottom: 60, height: 50, borderRadius: 25, background: "rgba(255,255,255,0.5)" }} />
            </div>
          </div>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - sweep) * 100}% 0 0)` }}>
            <Card style={{ width: "100%", height: "100%", padding: 34, direction: "ltr", boxSizing: "border-box" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.ink }}>Dashboard</div>
                <div style={{ width: 34, height: 34, borderRadius: 17, background: C.coral }} />
              </div>
              <div style={{ fontFamily: SANS, fontSize: 22, color: C.muted, marginBottom: 26 }}>Good morning</div>
              <div style={{ display: "flex", gap: 18, marginBottom: 30 }}>
                {[
                  ["2,480", C.ink],
                  ["96%", C.coral],
                ].map(([v, c]) => (
                  <div key={v} style={{ flex: 1, padding: 20, borderRadius: 16, border: `1px solid ${C.line}` }}>
                    <div style={{ fontFamily: SANS, fontSize: 18, color: C.muted }}>metric</div>
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: c }}>{v}</div>
                  </div>
                ))}
              </div>
              <Bars n={4} w={460} />
              <div style={{ marginTop: 40, height: 64, borderRadius: 16, background: C.coral, color: "#fff", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 26 }}>Get started</div>
            </Card>
          </div>
          {sweep > 0 && sweep < 1 && (
            <div style={{ position: "absolute", left: rollerX - 40, top: -40, width: 70, height: 720, rotate: "4deg" }}>
              <div style={{ width: 70, height: 720, borderRadius: 35, background: C.coral, boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }} />
            </div>
          )}
        </div>
        {pro > 0.01 && (
          <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(pro) }}>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 52, color: C.coral }}>كأن مصمم سوّاه ✦</div>
          </div>
        )}
      </Cam>
    );
  },
  P3: ({ f, l, d }) => {
    const repo = pop(f, at("P3", "قوقل") - 4, 30, 220, 12);
    const plan = pop(f, at("P3", "الخطه") - 4, 30, 200, 13);
    const fish = pop(f, at("P3", "ومراجعين") - 4, 30, 220, 12);
    const marks = ease(f, at("P3", "يفحصونها") - 2, at("P3", "يفحصونها") + 20);
    const lock = pop(f, at("P3", "سطر") - 4, 30, 220, 12);
    const net = pop(f, at("P3", "تنمسك") - 4, 30, 240, 11);
    return (
      <Cam l={l} d={d}>
        <Title f={f} k={3} />
        {repo > 0.01 && f < at("P3", "الخطه") + 4 && (
          <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(repo) }}>
            <Card style={{ padding: "18px 30px", display: "flex", alignItems: "center", gap: 16, direction: "ltr" }}>
              <div style={{ fontSize: 34 }}>▢</div>
              <div style={{ fontFamily: MONO, fontSize: 32, color: C.ink }}>github.com/google/elephant-goldfish-model</div>
            </Card>
          </div>
        )}
        {f >= at("P3", "الخطه") - 4 && (
          <>
            <div style={{ position: "absolute", top: 420, left: 300, scale: String(plan), rotate: "-2deg" }}>
              <Card style={{ width: 480, padding: "30px 36px 40px", direction: "ltr" }}>
                <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: 34, color: C.ink, marginBottom: 24 }}>PLAN</div>
                <div style={{ position: "relative" }}>
                  <Bars n={6} w={400} />
                  {[1, 4].map((r) => (
                    <div key={r} style={{ position: "absolute", left: -16, top: r * 24 - 12, width: 400 * marks, height: 34, borderRadius: "50%", border: `4px solid ${C.coral}` }} />
                  ))}
                </div>
                <div style={{ position: "absolute", top: 24, right: 26, padding: "4px 14px", border: `3px solid ${C.coral}`, borderRadius: 8, color: C.coral, fontFamily: MONO, fontSize: 22, rotate: "-8deg", opacity: plan }}>STEP 1</div>
              </Card>
            </div>
            <div style={{ position: "absolute", top: 860, left: 110, scale: String(plan), rotate: `${Math.sin(f / 10) * 3}deg` }}>
              <svg width="260" height="230" viewBox="0 0 130 115">
                <ellipse cx="65" cy="62" rx="38" ry="32" fill="#B9B3AB" stroke={C.ink} strokeWidth="3" />
                <ellipse cx="28" cy="52" rx="20" ry="25" fill="#D7CFC5" stroke={C.ink} strokeWidth="3" />
                <ellipse cx="102" cy="52" rx="20" ry="25" fill="#D7CFC5" stroke={C.ink} strokeWidth="3" />
                <path d="M65 75 C65 92 58 100 50 104" fill="none" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
                <path d="M65 75 C65 92 58 100 50 104" fill="none" stroke="#B9B3AB" strokeWidth="4" strokeLinecap="round" />
                <circle cx="52" cy="58" r="4" fill={C.ink} />
                <circle cx="78" cy="58" r="4" fill={C.ink} />
                <rect x="42" y="88" width="12" height="20" rx="5" fill="#B9B3AB" stroke={C.ink} strokeWidth="3" />
                <rect x="76" y="88" width="12" height="20" rx="5" fill="#B9B3AB" stroke={C.ink} strokeWidth="3" />
              </svg>
            </div>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", top: 440 + i * 170, left: 830, width: 120, height: 120, borderRadius: 60, background: "rgba(150,200,240,0.35)", border: "3px solid #9CC9EA", display: "grid", placeItems: "center", scale: String(pop(f, at("P3", "ومراجعين") - 4 + i * 4, 30, 220, 12)) }}>
                <div style={{ width: 46, height: 26, borderRadius: "50%", background: "#F59E0B", position: "relative" }}>
                  <div style={{ position: "absolute", right: -14, top: 4, width: 0, height: 0, borderTop: "9px solid transparent", borderBottom: "9px solid transparent", borderLeft: "16px solid #F59E0B" }} />
                </div>
              </div>
            ))}
            {fish > 0.01 && <div style={{ position: "absolute", top: 395, left: 860, fontFamily: SERIF, fontStyle: "italic", fontSize: 30, color: C.coral, opacity: fish }}>جدد</div>}
            {lock > 0.01 && (
              <div style={{ position: "absolute", top: 1000, left: 420, scale: String(lock) }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 26px", borderRadius: 18, background: C.ink, color: "#EDEAE0", fontFamily: MONO, fontSize: 28, direction: "ltr" }}>
                  code: waiting <span style={{ fontSize: 34 }}>🔒</span>
                </div>
              </div>
            )}
            {net > 0.01 && (
              <div style={{ position: "absolute", top: 700, left: 640, scale: String(net), rotate: "-20deg" }}>
                <svg width="170" height="170" viewBox="0 0 40 40">
                  <circle cx="16" cy="16" r="12" fill="none" stroke={C.ink} strokeWidth="2" />
                  <path d="M8 8l16 16M24 8L8 24M4 16h24M16 4v24" stroke={C.ink} strokeWidth="1" opacity=".5" />
                  <path d="M25 25l12 12" stroke="#8B5A2B" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </>
        )}
      </Cam>
    );
  },
  P4: ({ f, l, d }) => {
    const robot = pop(f, start("P4") + 6, 30, 200, 13);
    const reach = ease(f, at("P4", "يقرا") - 4, at("P4", "يقرا") + 16);
    const sites: [string, string][] = [
      ["ريديت", "Reddit"],
      ["وإكس", "X"],
      ["وانستقرام", "Instagram"],
      ["لينكد", "LinkedIn"],
    ];
    const fee = pop(f, at("P4", "رسوم") - 4, 30, 220, 11);
    const spare = pop(f, at("P4", "احتياطي") - 6, 30, 220, 12);
    const tip = { x: 300 + reach * 380, y: 1000 - reach * 380 };
    return (
      <Cam l={l} d={d}>
        <Title f={f} k={4} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <line x1={300} y1={1000} x2={tip.x} y2={tip.y} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
          {[0.25, 0.5, 0.75].map((t) => (
            <circle key={t} cx={300 + (tip.x - 300) * t} cy={1000 + (tip.y - 1000) * t} r={9} fill={C.coral} />
          ))}
          <circle cx={tip.x} cy={tip.y} r={22} fill={C.coral} stroke={C.ink} strokeWidth={4} />
        </svg>
        <div style={{ position: "absolute", left: 300 - 90, top: 980, width: 180, height: 140, borderRadius: 40, background: C.card, border: `5px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, scale: String(robot) }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ width: 30, height: 42, borderRadius: 15, background: C.ink }} />
          ))}
          <div style={{ position: "absolute", top: -34, left: 82, width: 8, height: 34, background: C.ink }} />
          <div style={{ position: "absolute", top: -50, left: 74, width: 24, height: 24, borderRadius: 12, background: C.coral }} />
        </div>
        {f < at("P4", "ريديت") - 4 && reach > 0.5 && (
          <div style={{ position: "absolute", top: 470, left: 560, opacity: reach }}>
            <Card style={{ width: 400, padding: 24, direction: "ltr" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 14, border: `2px solid ${C.line}`, fontFamily: SANS, fontSize: 26, color: C.ink, marginBottom: 20 }}>🔍 anything…</div>
              <Bars n={4} w={340} red={[3]} />
            </Card>
          </div>
        )}
        {sites.map(([cue, n], i) => {
          const p = pop(f, at("P4", cue) - 4, 30, 240, 12);
          return (
            <div key={n} style={{ position: "absolute", left: 560 + (i % 2) * 230, top: 440 + Math.floor(i / 2) * 140, scale: String(p), opacity: Math.min(1, p * 1.5) }}>
              <Card style={{ padding: "18px 26px", fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.ink, direction: "ltr", minWidth: 150, textAlign: "center" }}>{n}</Card>
            </div>
          );
        })}
        {fee > 0.01 && (
          <div style={{ position: "absolute", top: 760, left: 600, scale: String(fee), rotate: "-4deg" }}>
            <Card style={{ padding: "18px 28px", textAlign: "center", border: `2px dashed ${C.line}` }}>
              <div style={{ fontFamily: MONO, fontSize: 20, color: C.muted, letterSpacing: 4 }}>RECEIPT</div>
              <div style={{ fontFamily: SANS, fontSize: 30, color: C.ink }}>رسوم API</div>
              <div style={{ marginTop: 8, padding: "2px 20px 6px", border: `4px solid ${C.coral}`, borderRadius: 10, color: C.coral, fontFamily: SANS, fontWeight: 700, fontSize: 52, rotate: "-8deg" }}>صفر</div>
            </Card>
          </div>
        )}
        {spare > 0.01 && (
          <div style={{ position: "absolute", top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(spare) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: 18, background: C.coral, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 36, rotate: "-2deg" }}>👤 حساب احتياطي، مو حسابك الأساسي</div>
          </div>
        )}
      </Cam>
    );
  },
  P5: ({ f, l, d }) => {
    const off = pop(f, at("P5", "رسميه") - 4, 30, 240, 11);
    const tree = pop(f, at("P5", "تفحص") - 4, 30, 200, 13);
    const scan = interpolate(f, [at("P5", "تفحص"), at("P5", "كامل") + 10], [0, 1], clamp);
    const recs: [string, string][] = [
      ["الهوكس", "hooks"],
      ["والمهارات", "skills"],
      ["والوكلاء", "sub-agents"],
      ["وسيرفرات", "MCP servers"],
    ];
    return (
      <Cam l={l} d={d}>
        <Title f={f} k={5} />
        {off > 0.01 && (
          <div style={{ position: "absolute", top: 300, right: 90, width: 130, height: 130, borderRadius: 65, background: C.coral, color: "#fff", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, rotate: `${-12 + f * 0.4}deg`, scale: String(off), border: "4px dashed #fff", boxShadow: "0 0 0 6px " + C.coral }}>
            رسمي
          </div>
        )}
        <div style={{ position: "absolute", top: 470, left: 110, scale: String(tree) }}>
          <Card style={{ width: 380, padding: "24px 28px", direction: "ltr", position: "relative", overflow: "hidden" }}>
            <div style={{ fontFamily: MONO, fontSize: 26, color: C.ink, marginBottom: 14 }}>my-project</div>
            {["src", "  app.ts", "  api.ts", "tests", "package.json", "README.md"].map((r, i) => (
              <div key={r} style={{ fontFamily: MONO, fontSize: 22, color: i === 4 ? C.coral : C.ink2, padding: "6px 0", whiteSpace: "pre" }}>
                ▢ {r}
              </div>
            ))}
            {scan > 0 && scan < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 5, background: C.coral, boxShadow: `0 0 20px ${C.coral}` }} />}
            <div style={{ marginTop: 14, display: "inline-block", padding: "4px 14px", borderRadius: 999, background: C.ink, color: "#fff", fontFamily: MONO, fontSize: 18 }}>read-only scan</div>
          </Card>
        </div>
        <div style={{ position: "absolute", top: 470, left: 540, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18, width: 430 }}>
          {recs.map(([cue, n], i) => {
            const p = pop(f, at("P5", cue) - 4, 30, 240, 12);
            return (
              <div key={n} style={{ scale: String(p), opacity: Math.min(1, p * 1.5) }}>
                <Card style={{ padding: "26px 10px", textAlign: "center", position: "relative" }}>
                  <div style={{ fontSize: 46 }}>{["🪝", "⚡", "🤖", "🗄"][i]}</div>
                  <div style={{ fontFamily: MONO, fontSize: 24, color: C.ink, marginTop: 8 }}>{n}</div>
                  <div style={{ position: "absolute", top: -10, right: -10, width: 36, height: 36, borderRadius: 18, background: C.ok, color: "#fff", display: "grid", placeItems: "center", fontSize: 22 }}>✓</div>
                </Card>
              </div>
            );
          })}
        </div>
        {f >= at("P5", "وتقترح") - 4 && <div style={{ position: "absolute", top: 420, left: 560, fontFamily: MONO, fontSize: 24, color: C.coral, letterSpacing: 3, opacity: ease(f, at("P5", "وتقترح") - 4, at("P5", "وتقترح") + 6) }}>RECOMMENDED</div>}
      </Cam>
    );
  },
  P6: ({ f, l, d }) => {
    const endAt = at("P6", "وتابع") - 4;
    if (f < endAt) {
      const box = pop(f, at("P6", "التعليق") - 6, 30, 200, 13);
      return (
        <Cam l={l} d={d}>
          <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, direction: "ltr" }}>
            {[1, 2, 3, 4, 5].map((k) => (
              <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <Badge k={k} size={130} p={pop(f, start("P6") + 2 + k * 3, 30, 240, 12)} />
                <div style={{ fontSize: 34, opacity: pop(f, start("P6") + 10 + k * 3, 30, 240, 12) }}>🔗</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", top: 560, left: 160, right: 160, scale: String(box) }}>
            <Card style={{ padding: "28px 32px" }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.ink, marginBottom: 18 }}>
                التعليقات
              </div>
              <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 16, padding: "16px 18px", borderRadius: 16, background: C.coralSoft }}>
                <div style={{ width: 56, height: 56, borderRadius: 28, background: "#fff", overflow: "hidden", display: "grid", placeItems: "center" }}>
                  <Img src={staticFile("brand/avatar-light.png")} style={{ width: 56, height: 56 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.ink }}>dabbirha2 · 📌 مثبّت</div>
                  <div style={{ fontFamily: SANS, fontSize: 26, color: C.ink2 }}>روابط الإضافات الخمس 👇</div>
                </div>
              </div>
            </Card>
          </div>
        </Cam>
      );
    }
    const e = f - endAt;
    const logo = pop(e, 2, 30, 150, 12);
    return (
      <AbsoluteFill>
        {Array.from({ length: 20 }).map((_, k) => {
          const a = random(`c${k}`) * Math.PI * 2;
          const v = 6 + random(`v${k}`) * 12;
          const dd = v * e * Math.exp(-e / 36);
          return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 700 + Math.sin(a) * dd - 6 + e, width: 12, height: 12, borderRadius: 3, background: k % 2 ? C.coral : C.ink, opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <Img src={staticFile("brand/logo-badge-round.png")} style={{ width: 460, height: 460, scale: String(logo), filter: "drop-shadow(0 24px 50px rgba(60,40,20,0.25))" }} />
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: C.coral, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo) }}>
            + تابع دبّرها
          </div>
        </div>
      </AbsoluteFill>
    );
  },
};

// ------------------------------------------------------------ cover + main
const Cover: React.FC = () => (
  <AbsoluteFill>
    <Paper f={0} />
    <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 380, color: C.coral, lineHeight: 1 }}>5</div>
      <div style={{ display: "inline-block", marginTop: 20, padding: "10px 40px 16px", borderRadius: 999, background: C.ink, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 64, direction: "ltr" }}>Claude Code</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, color: C.ink, marginTop: 20 }}>إضافات لازم تجربها</div>
      <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 80, color: C.coral }}>وكلها ببلاش</div>
    </div>
    <div style={{ position: "absolute", top: 1220, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22, direction: "ltr" }}>
      {[1, 2, 3, 4, 5].map((k) => (
        <Badge key={k} k={k} size={150} />
      ))}
    </div>
  </AbsoluteFill>
);

export const Plugins5: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = plugins5Timeline.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = plugins5Timeline.scenes[Math.max(0, idx)];
  const Comp = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const swipe = idx > 0 ? interpolate(l, [0, 9], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: SANS, color: C.ink }}>
      <Paper f={f} />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: "1.1", transformOrigin: "50% 25%", translate: `0px ${swipe * 120 + 40}px`, filter: swipe > 0.03 ? `blur(${swipe * 8}px)` : undefined }}>
        <Comp f={f} l={l} d={d} />
      </AbsoluteFill>
      <Captions f={f} />

      <Voices timeline={plugins5Timeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={plugins5Timeline} src="audio/plugins5/music/calm.mp3" />
      {plugins5Timeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.4} />
      ))}
      {plugins5Timeline.scenes.slice(1, 6).map((s) => (
        <Sfx key={`t${s.id}`} name="type" at={s.from + 8} gain={0.5} />
      ))}
      <Sfx name="pop" at={start("P0") + 2} />
      <Sfx name="sparkle" at={at("P0", "تخلي") - 6} />
      <Sfx name="ding" at={at("P0", "ببلاش") - 2} />
      <Sfx name="swish" at={at("P1", "اقل") - 2} />
      <Sfx name="tick" at={at("P1", "نص") - 4} />
      <Sfx name="check" at={at("P1", "الامان") - 2} />
      <Sfx name="swish" at={at("P2", "وتخليه") - 6} />
      <Sfx name="sparkle" at={at("P2", "مصمم") - 2} />
      <Sfx name="pop" at={at("P3", "الخطه") - 4} />
      <Sfx name="check" at={at("P3", "يفحصونها")} />
      <Sfx name="thud" at={at("P3", "سطر") - 4} gain={0.6} />
      <Sfx name="swish" at={at("P4", "يقرا") - 4} />
      {["ريديت", "وإكس", "وانستقرام", "لينكد"].map((w) => (
        <Sfx key={w} name="pop" at={at("P4", w) - 4} gain={0.6} />
      ))}
      <Sfx name="impact" at={at("P4", "رسوم") - 4} gain={0.6} />
      <Sfx name="ding" at={at("P5", "رسميه") - 4} />
      {["الهوكس", "والمهارات", "والوكلاء", "وسيرفرات"].map((w) => (
        <Sfx key={w} name="check" at={at("P5", w) - 4} gain={0.6} />
      ))}
      <Sfx name="riser" at={at("P6", "وتابع") - 16} />
      <Sfx name="pop" at={at("P6", "وتابع")} />
    </AbsoluteFill>
  );
};
export const Plugins5Thumb: React.FC = () => <Cover />;
