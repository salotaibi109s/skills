import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/gdp2-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** GDP vs GNP v2 — "economics newspaper" style: cream paper, ink cards with hard shadows, marker highlights, ink stamps.
 * Voice: Abdulrahman. Original wording/design. */
export const gdp2Timeline = data as TimelineData;
const TL = gdp2Timeline;
const { Sfx, SceneVoice, at, start, end } = makeStory(TL, "audio/gdp2");
const T = TL.durationInFrames;

const P = { paper: "#F2EDE2", card: "#FFFDF8", ink: "#141414", ink2: "#4A4740", muted: "#8C877C", rule: "#D9D2C3", red: "#D7372F", navy: "#1E3A8A", green: "#1F7A4D", mustard: "#E0A526", marker: "#FFE066" };
const ACC: Record<string, string> = { H: P.red, S1: P.navy, S2: P.green, S3: P.navy, S4: P.green, S5: P.red, S6: P.navy, S7: P.red, S8: P.red };
const smooth = (x: number) => x * x * (3 - 2 * x);
const Emoji: React.FC<{ e: string; size: number; style?: React.CSSProperties }> = ({ e, size, style }) => (
  <span style={{ fontFamily: "Noto Color Emoji, sans-serif", fontSize: size, lineHeight: 1, display: "inline-block", ...style }}>{e}</span>
);

// ------------------------------------------------------------ paper chrome
const GRAIN = Array.from({ length: 260 }).map((_, i) => [random(`gx${i}`) * 1080, random(`gy${i}`) * 1920, 1 + random(`gs${i}`) * 2] as const);
const Paper: React.FC = () => (
  <AbsoluteFill style={{ background: P.paper }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
      {GRAIN.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#B9AF9A" opacity={0.35} />
      ))}
      {[270, 540, 810].map((x) => (
        <line key={x} x1={x} y1={300} x2={x} y2={1480} stroke={P.rule} strokeWidth={1.5} />
      ))}
    </svg>
  </AbsoluteFill>
);

const Masthead: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <div style={{ position: "absolute", top: 60, left: 50, right: 50 }}>
    <div style={{ height: 5, background: P.ink }} />
    <div dir="rtl" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0 10px" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: P.ink, letterSpacing: "-0.01em" }}>دبّرها <span style={{ color: acc }}>الاقتصادية</span></div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 24, color: P.ink2, direction: "ltr" }}>GDP · GNI</div>
    </div>
    <div style={{ height: 2, background: P.ink }} />
    <div style={{ marginTop: 4, height: 6, background: P.rule, direction: "ltr" }}>
      <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc }} />
    </div>
  </div>
);

/** newspaper card with hard offset shadow */
const Card: React.FC<{ x: number; y: number; w: number; h?: number; p: number; rot?: number; from?: "left" | "right" | "top"; children: React.ReactNode; pad?: string }> = ({ x, y, w, h, p, rot = 0, from = "top", children, pad = "28px 34px" }) => {
  const k = Math.min(1, p);
  const dx = from === "left" ? -700 : from === "right" ? 700 : 0;
  const dy = from === "top" ? -160 : 0;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, width: w, height: h, background: P.card, border: `3px solid ${P.ink}`, borderRadius: 18, boxShadow: `10px 10px 0 ${P.ink}`, padding: pad, opacity: Math.min(1, p * 1.6), translate: `${(1 - k) * dx}px ${(1 - k) * dy}px`, rotate: `${rot * k + (1 - k) * rot * 4}deg` }}>
      {children}
    </div>
  );
};

/** marker highlight sweeping behind a word */
const Mark: React.FC<{ f: number; t: number; c?: string; children: React.ReactNode }> = ({ f, t, c = P.marker, children }) => {
  const k = smooth(interpolate(f, [t, t + 12], [0, 1], clamp));
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 6px" }}>
      <span style={{ position: "absolute", right: 0, bottom: "8%", height: "46%", width: `${k * 100}%`, background: c, borderRadius: 6, zIndex: 0 }} />
      <span style={{ position: "relative", zIndex: 1 }}>{children}</span>
    </span>
  );
};

/** ink stamp */
const Stamp: React.FC<{ f: number; t: number; text: string; c: string; x: number; y: number; rot?: number; size?: number }> = ({ f, t, text, c, x, y, rot = -10, size = 64 }) => {
  const s = spring({ frame: f - t, fps: 30, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  if (f < t) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, padding: "8px 30px 16px", border: `7px double ${c}`, borderRadius: 18, color: c, fontFamily: SANS, fontWeight: 700, fontSize: size, rotate: `${rot}deg`, scale: String(2.2 - 1.2 * Math.min(1, s)), opacity: Math.min(1, s * 2) * 0.92, mixBlendMode: "multiply", whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

const Kicker: React.FC<{ f: number; t: number; text: string; acc: string; top?: number }> = ({ f, t, text, acc, top = 270 }) => {
  const p = pop(f, t);
  return (
    <div dir="rtl" style={{ position: "absolute", top, right: 50, display: "flex", alignItems: "center", gap: 14, opacity: p, translate: `${(1 - p) * 40}px 0px` }}>
      <div style={{ width: 16, height: 16, background: acc }} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: acc }}>{text}</div>
    </div>
  );
};

// ------------------------------------------------------------ captions on an ink band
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
const Captions: React.FC<{ f: number }> = ({ f }) => {
  let idx = -1;
  CHUNKS.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = CHUNKS[idx];
  if (f > chunk[chunk.length - 1].end + 24) return null;
  return (
    <div style={{ position: "absolute", top: 1560, left: 50, right: 50, minHeight: 150, background: P.ink, borderRadius: 22, display: "flex", alignItems: "center", justifyContent: "center", padding: "18px 26px" }}>
      <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 4, fontFamily: SANS, fontWeight: 700, fontSize: 54, lineHeight: 1.4 }}>
        {chunk.map((w, i) => {
          const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
          const on = f >= w.start - 3;
          const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
          return (
            <span key={`${idx}-${i}`} style={{ display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 24}px`, color: active ? P.ink : P.paper, background: active ? P.marker : "transparent", borderRadius: 10, padding: "0 8px", unicodeBidi: "isolate" }}>
              {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:؟?…]$/, "")}
            </span>
          );
        })}
      </div>
    </div>
  );
};

type SP = { f: number; l: number; acc: string };

const Chip: React.FC<{ e: string; t: string; c: string; p?: number; strike?: boolean }> = ({ e, t, c, p = 1, strike }) => (
  <div dir="rtl" style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 24px 14px", borderRadius: 40, border: `3px solid ${P.ink}`, background: c, boxShadow: `5px 5px 0 ${P.ink}`, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: P.ink, opacity: Math.min(1, p * 1.5), scale: String(0.7 + 0.3 * Math.min(1, p)), textDecoration: strike ? "line-through" : undefined }}>
    <Emoji e={e} size={38} /> {t}
  </div>
);

const IconTile: React.FC<{ e: string; x: number; y: number; p: number; size?: number; bg?: string }> = ({ e, x, y, p, size = 150, bg = P.card }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: 26, border: `3px solid ${P.ink}`, background: bg, boxShadow: `6px 6px 0 ${P.ink}`, display: "grid", placeItems: "center", scale: String(Math.min(1.08, p)), opacity: Math.min(1, p * 1.5) }}>
    <Emoji e={e} size={size * 0.55} />
  </div>
);

const Coin: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; size?: number }> = ({ x1, y1, x2, y2, t, size = 52 }) => {
  if (t <= 0 || t >= 1) return null;
  const e = smooth(t);
  return (
    <div style={{ position: "absolute", left: x1 + (x2 - x1) * e - size / 2, top: y1 + (y2 - y1) * e - Math.sin(e * Math.PI) * 110 - size / 2, width: size, height: size, borderRadius: size / 2, background: P.mustard, border: `3px solid ${P.ink}`, display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: size * 0.5, color: P.ink, rotate: `${t * 540}deg` }}>
      $
    </div>
  );
};

// ------------------------------------------------------------ scenes
const Hook: React.FC<SP> = ({ f, l, acc }) => {
  const head = pop(f, start("H") + 2, 30, 170, 13);
  const a = pop(f, at("H", "الرياض") - 6);
  const b = pop(f, at("H", "تطلع") - 6);
  const flow = interpolate(f, [at("H", "تطلع") - 4, at("H", "تطلع") + 46], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("H") + 2} text="سؤال اقتصادي" acc={acc} />
      <Card x={60} y={340} w={960} p={head} rot={-1}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, lineHeight: 1.25, color: P.ink }}>
          شركة أجنبية في الرياض… <Mark f={f} t={at("H", "تنحسب") - 4}>أرباحها لمين؟</Mark>
        </div>
      </Card>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 300 820 Q 540 640 780 820" fill="none" stroke={P.ink} strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-l * 2} opacity={b} />
      </svg>
      <IconTile e="🏢" x={260} y={860} p={a} size={190} />
      <div dir="rtl" style={{ position: "absolute", left: 160, top: 980, width: 200, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 34, color: P.ink, opacity: a }}>📍 الرياض</div>
      <IconTile e="🌍" x={820} y={860} p={b} size={190} />
      <div dir="rtl" style={{ position: "absolute", left: 720, top: 980, width: 200, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 34, color: P.ink, opacity: b }}>بلدها</div>
      {[0, 0.2, 0.4].map((o, i) => (
        <Coin key={i} x1={300} y1={840} x2={780} y2={840} t={(flow * 1.6 - o) % 1.2} />
      ))}
      <Stamp f={f} t={at("H", "إيه") - 3} text="إيه ✓" c={P.green} x={600} y={1120} rot={-8} size={80} />
      <Stamp f={f} t={at("H", "لأ") - 3} text="لأ ✗" c={P.red} x={160} y={1180} rot={9} size={80} />
    </AbsoluteFill>
  );
};

const S1: React.FC<SP> = ({ f, l, acc }) => {
  const card = pop(f, start("S1") + 4, 30, 170, 13);
  const draw = interpolate(f, [at("S1", "داخل") - 8, at("S1", "داخل") + 24], [1, 0], clamp);
  const icons = [
    { e: "🏭", x: 330, y: 1010 },
    { e: "🛒", x: 540, y: 960 },
    { e: "🚚", x: 750, y: 1010 },
    { e: "🏗️", x: 540, y: 1150 },
  ];
  const cal = pop(f, at("S1", "سنة") - 4);
  const ppl = pop(f, at("S1", "جنسية") - 6);
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S1") + 2} text="المصطلح الأول" acc={acc} />
      <Card x={60} y={340} w={960} p={card} rot={1} from="right">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: acc }}>الناتج المحلي</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: P.ink2 }}>GDP</div>
        </div>
        <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 600, fontSize: 42, lineHeight: 1.5, color: P.ink }}>
          قيمة كل شي ينتج <Mark f={f} t={at("S1", "داخل") - 2}>داخل حدود الدولة</Mark> في سنة
        </div>
      </Card>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={190} y={860} width={700} height={400} rx={30} fill="none" stroke={acc} strokeWidth={6} strokeDasharray="2200" strokeDashoffset={2200 * draw} />
      </svg>
      <div style={{ position: "absolute", left: 210, top: 870, opacity: 1 - draw }}><Emoji e="🇸🇦" size={56} /></div>
      {icons.map((it, i) => (
        <IconTile key={i} e={it.e} x={it.x} y={it.y} p={pop(f, at("S1", "ينتج") - 8 + i * 5, 30, 220, 11)} size={120} />
      ))}
      <div style={{ position: "absolute", right: 120, top: 1160, opacity: cal, scale: String(cal) }}><Chip e="📅" t="سنة" c={P.marker} /></div>
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 1320, display: "flex", justifyContent: "center", gap: 24 }}>
        <Chip e="🧑" t="مواطن ✓" c="#DDF2E5" p={ppl} />
        <Chip e="🧑‍💼" t="أجنبي ✓" c="#DDF2E5" p={pop(f, at("S1", "جنسية") + 2)} />
      </div>
      {l < 0 && null}
    </AbsoluteFill>
  );
};

const S2: React.FC<SP> = ({ f, l, acc }) => {
  const card = pop(f, start("S2") + 4, 30, 170, 13);
  const rename = smooth(interpolate(f, [at("S2", "واسمه") - 4, at("S2", "الإجمالي") + 6], [0, 1], clamp));
  const home = pop(f, at("S2", "المقيمين") - 6, 30, 180, 12);
  const srcs = [
    { e: "🏗️", x: 200, y: 1000 },
    { e: "📈", x: 880, y: 1000 },
    { e: "🏦", x: 540, y: 1330 },
  ];
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S2") + 2} text="المصطلح الثاني" acc={acc} />
      <Card x={60} y={340} w={960} p={card} rot={-1} from="left">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: acc }}>الناتج القومي</div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, color: P.ink2, direction: "ltr" }}>
            <span style={{ textDecoration: rename > 0.3 ? "line-through" : undefined, textDecorationThickness: 5, opacity: 1 - rename * 0.5 }}>GNP</span>
            <span style={{ color: acc, opacity: rename, marginLeft: 14 }}>→ GNI</span>
          </div>
        </div>
        <div style={{ marginTop: 14, fontFamily: SANS, fontWeight: 600, fontSize: 42, lineHeight: 1.5, color: P.ink }}>
          <span style={{ opacity: rename }}>اسمه اليوم: الدخل القومي الإجمالي. </span>
          يحسب <Mark f={f} t={at("S2", "المقيمين") - 2}>دخل المقيمين</Mark> وين ما كان
        </div>
      </Card>
      <IconTile e="🏠" x={540} y={1060} p={home} size={210} bg={P.marker} />
      {srcs.map((s, i) => {
        const t0 = at("S2", "مصدره") - 14 + i * 6;
        const p = pop(f, t0);
        return (
          <React.Fragment key={i}>
            <IconTile e={s.e} x={s.x} y={s.y} p={p} size={120} />
            <Coin x1={s.x} y1={s.y} x2={540} y2={1060} t={interpolate(f, [t0 + 6, t0 + 36], [0, 1], clamp)} size={44} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 130, top: 1250, opacity: pop(f, at("S2", "مصدره") - 14) }}><Emoji e="🌍" size={70} /></div>
      {l < 0 && null}
    </AbsoluteFill>
  );
};

const S3: React.FC<SP> = ({ f, acc }) => {
  const card = pop(f, start("S3") + 4, 30, 170, 13);
  const cities = pop(f, at("S3", "سعودي") - 6);
  const travel = smooth(interpolate(f, [at("S3", "دبي") - 6, at("S3", "دبي") + 24], [0, 1], clamp));
  const months = Math.floor(12 * smooth(interpolate(f, [at("S3", "سنة") - 10, at("S3", "سنة") + 20], [0, 1], clamp)));
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S3") + 2} text="القاعدة الذهبية" acc={acc} />
      <Card x={60} y={340} w={960} p={card} rot={1}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 62, lineHeight: 1.3, color: P.ink, textAlign: "center" }}>
          العبرة <Mark f={f} t={at("S3", "والعبرة") + 6}>بالإقامة</Mark>… مو بالجنسية
        </div>
      </Card>
      <div dir="rtl" style={{ position: "absolute", left: 90, right: 90, top: 760, display: "flex", justifyContent: "space-between", opacity: cities }}>
        <Chip e="🇸🇦" t="الرياض" c={P.card} />
        <Chip e="🇦🇪" t="دبي" c={P.card} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={820} y1={900} x2={260} y2={900} stroke={P.ink} strokeWidth={4} strokeDasharray="12 12" opacity={cities} />
      </svg>
      <div style={{ position: "absolute", left: 820 - 560 * travel - 50, top: 850, opacity: cities }}><Emoji e="🧑‍💼" size={100} /></div>
      <div style={{ position: "absolute", left: 340, top: 1010, width: 400, height: 220, borderRadius: 22, border: `3px solid ${P.ink}`, background: P.card, boxShadow: `6px 6px 0 ${P.ink}`, overflow: "hidden", opacity: pop(f, at("S3", "سنة") - 10) }}>
        <div style={{ height: 60, background: P.red, borderBottom: `3px solid ${P.ink}` }} />
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 70, color: P.ink, lineHeight: "150px", direction: "rtl" }}>{months}+ شهر</div>
      </div>
      <Stamp f={f} t={at("S3", "للإمارات") - 4} text="ينحسب للإمارات" c={P.navy} x={200} y={1300} rot={-6} size={60} />
    </AbsoluteFill>
  );
};

const S4: React.FC<SP> = ({ f, acc }) => {
  const rows = [
    { k: "الناتج المحلي", v: "500", c: P.ink, t: at("S4", "المحلي") - 4, e: "🏭" },
    { k: "أرباح ورواتب من برّا", v: "+ 40", c: P.green, t: at("S4", "زائد") - 4, e: "📥" },
    { k: "اللي يطلع لبرّا", v: "− 25", c: P.red, t: at("S4", "ناقص") - 4, e: "📤" },
  ];
  const total = pop(f, at("S4", "ناقص") + 24, 30, 200, 11);
  const rip = interpolate(f, [start("S4") + 2, start("S4") + 30], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S4") + 2} text="المعادلة" acc={acc} />
      <div dir="rtl" style={{ position: "absolute", left: 150, right: 150, top: 340, height: 960 * smooth(rip), overflow: "hidden", background: P.card, border: `3px solid ${P.ink}`, borderRadius: "18px 18px 0 0", boxShadow: `10px 10px 0 ${P.ink}`, padding: "34px 40px" }}>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 46, color: P.ink }}>🧾 فاتورة الدولة</div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, color: P.muted, marginTop: 4 }}>مثال افتراضي · بالمليار</div>
        <div style={{ borderTop: `3px dashed ${P.ink}`, margin: "26px 0" }} />
        {rows.map((r, i) => {
          const p = pop(f, r.t);
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "22px 0", opacity: p, translate: `${(1 - p) * 60}px 0px` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: P.ink }}>
                <Emoji e={r.e} size={44} /> {r.k}
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 50, color: r.c, direction: "ltr" }}>{r.v}</div>
            </div>
          );
        })}
        <div style={{ borderTop: `3px dashed ${P.ink}`, margin: "26px 0" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: total, scale: String(0.9 + 0.1 * Math.min(1, total)) }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: acc }}>
            <Mark f={f} t={at("S4", "ناقص") + 28}>= الناتج القومي</Mark>
          </div>
          <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 64, color: P.ink, direction: "ltr" }}>515</div>
        </div>
      </div>
      <svg width={1080} height={40} style={{ position: "absolute", left: 0, top: 340 + 960 * smooth(rip) - 2 }}>
        <path d={`M150 0 ${Array.from({ length: 26 }).map((_, i) => `L${150 + (i + 0.5) * 30} 22 L${150 + (i + 1) * 30} 0`).join(" ")}`} fill={P.card} stroke={P.ink} strokeWidth={3} />
      </svg>
    </AbsoluteFill>
  );
};

const S5: React.FC<SP> = ({ f, acc }) => {
  const clips = [
    { e: "🇯🇵", n: "اليابان", t: at("S5", "اليابان") - 6, gdp: 0.66, gni: 0.9, tag: "القومي أكبر", why: "استثمارات ضخمة برّا", rot: -2, y: 330 },
    { e: "🇮🇪", n: "أيرلندا", t: at("S5", "وأيرلندا") - 6, gdp: 0.95, gni: 0.58, tag: "المحلي أكبر", why: "أرباح الشركات العالمية تطلع", rot: 2, y: 800 },
  ];
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S5") + 2} text="مثالين من العالم" acc={acc} />
      {clips.map((c, i) => {
        const p = pop(f, c.t, 30, 170, 13);
        const g = smooth(interpolate(f, [c.t + 8, c.t + 40], [0, 1], clamp));
        return (
          <Card key={c.n} x={70} y={c.y} w={940} p={p} rot={c.rot} from={i ? "left" : "right"}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <Emoji e={c.e} size={70} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: P.ink }}>{c.n}</div>
              <div style={{ marginRight: "auto", padding: "4px 18px 10px", borderRadius: 12, background: P.marker, border: `2px solid ${P.ink}`, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: P.ink, opacity: g }}>{c.tag}</div>
            </div>
            {[{ k: "المحلي", v: c.gdp, col: P.navy }, { k: "القومي", v: c.gni, col: P.green }].map((b) => (
              <div key={b.k} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 20 }}>
                <div style={{ width: 110, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: P.ink2 }}>{b.k}</div>
                <div style={{ flex: 1, height: 38, borderRadius: 8, border: `2.5px solid ${P.ink}`, background: P.paper, overflow: "hidden" }}>
                  <div style={{ width: `${b.v * g * 100}%`, height: "100%", background: b.col }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: 16, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: P.ink2, opacity: g }}>{c.why}</div>
          </Card>
        );
      })}
      <Stamp f={f} t={at("S5", "مؤشر") - 4} text="GNI*" c={P.red} x={720} y={1190} rot={-12} size={66} />
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, color: P.ink2, opacity: pop(f, at("S5", "مؤشر") + 6) }}>مؤشر أيرلندي خاص يصحّح الرقم · الأعمدة توضيحية</div>
    </AbsoluteFill>
  );
};

const S6: React.FC<SP> = ({ f, acc }) => {
  const card = pop(f, at("S6", "البنك") - 6, 30, 170, 13);
  const tiers = ["منخفض", "أدنى من المتوسط", "أعلى من المتوسط", "مرتفع"];
  const per = pop(f, at("S6", "نصيب") - 6, 30, 200, 11);
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S6") + 2} text="ليش يهمك؟" acc={acc} />
      <Card x={60} y={340} w={960} p={card} rot={-1}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Emoji e="🏛️" size={80} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, lineHeight: 1.3, color: P.ink }}>
            البنك الدولي يصنّف الدول حسب <Mark f={f} t={at("S6", "نصيب") - 2}>الدخل القومي للفرد</Mark>
          </div>
        </div>
      </Card>
      <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, direction: "ltr", opacity: per, scale: String(0.8 + 0.2 * Math.min(1, per)) }}>
        <Chip e="💰" t="الدخل القومي" c={P.card} />
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 70, color: P.ink }}>÷</div>
        <Chip e="👤" t="السكان" c={P.card} />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 140, right: 140, top: 880, display: "flex", flexDirection: "column-reverse", gap: 18 }}>
        {tiers.map((t, i) => {
          const p = pop(f, at("S6", "يصنّف") - 6 + i * 6, 30, 220, 12);
          return (
            <div key={t} style={{ marginRight: i * 50, padding: "14px 26px 18px", borderRadius: 14, border: `3px solid ${P.ink}`, background: [P.card, "#FFF3C4", "#DDE7FF", "#DDF2E5"][i], boxShadow: `5px 5px 0 ${P.ink}`, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: P.ink, opacity: Math.min(1, p * 1.5), translate: `${(1 - Math.min(1, p)) * 80}px 0px` }}>
              {["🪙", "💵", "💶", "💎"][i]} دخل {t}
            </div>
          );
        })}
      </div>
      <Stamp f={f} t={at("S6", "المحلي") - 2} text="مو المحلي" c={P.red} x={560} y={1360} rot={8} size={52} />
    </AbsoluteFill>
  );
};

const S7: React.FC<SP> = ({ f, acc }) => {
  const card = pop(f, at("S7", "حوالات") - 6, 30, 180, 12);
  const send = interpolate(f, [at("S7", "لأهلها") - 4, at("S7", "لأهلها") + 30], [0, 1], clamp);
  const pills = pop(f, at("S7", "تحويل") - 4);
  return (
    <AbsoluteFill>
      <Kicker f={f} t={start("S7") + 2} text="المفاجأة 🤯" acc={acc} />
      <Card x={140} y={360} w={800} p={card} rot={-2}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Emoji e="💸" size={64} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 50, color: P.ink }}>حوالة لأهلي</div>
          <div style={{ marginRight: "auto", fontFamily: MONO, fontWeight: 700, fontSize: 30, color: P.muted, direction: "ltr" }}>#TRX-2026</div>
        </div>
        <div style={{ marginTop: 26, height: 22, borderRadius: 11, border: `3px solid ${P.ink}`, background: P.paper, overflow: "hidden", direction: "ltr" }}>
          <div style={{ width: `${send * 100}%`, height: "100%", background: P.mustard }} />
        </div>
        <div style={{ marginTop: 18, fontFamily: SANS, fontWeight: 600, fontSize: 34, color: P.ink2 }}>{send >= 1 ? "تم التحويل ✓" : "جاري التحويل…"}</div>
      </Card>
      <Stamp f={f} t={at("S7", "تنقص") - 4} text="ما تنطرح" c={P.red} x={330} y={700} rot={-10} size={84} />
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", gap: 26 }}>
        <Chip e="🔁" t="تحويل ✓" c="#DDF2E5" p={pills} />
        <Chip e="🏭" t="دخل إنتاج" c="#F5D7D5" p={pop(f, at("S7", "تحويل") + 4)} strike />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 120, right: 120, top: 1140, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 46, lineHeight: 1.4, color: P.ink, opacity: pop(f, at("S7", "الإنتاج") - 4) }}>
        الدخل القومي يحسب <Mark f={f} t={at("S7", "الإنتاج") - 2}>دخل الإنتاج</Mark> بس
      </div>
    </AbsoluteFill>
  );
};

const S8: React.FC<SP> = ({ f, l }) => {
  const logo = pop(f, start("S8") + 10, 30, 160, 12);
  const save = pop(f, start("S8") + 2);
  return (
    <AbsoluteFill>
      {Array.from({ length: 14 }).map((_, i) => {
        const y = ((l * (4 + random(`oy${i}`) * 5) + random(`oo${i}`) * 900) % 900) + 320;
        return <div key={i} style={{ position: "absolute", left: random(`ox${i}`) * 1000, top: 1440 - y, opacity: 0.5 }}><Emoji e={["🪙", "📊", "🌍", "🧾"][i % 4]} size={44} /></div>;
      })}
      <Card x={190} y={420} w={700} p={save} rot={-2}>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 72, color: P.ink }}>🔖 احفظها</div>
        <div style={{ textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 36, color: P.ink2, marginTop: 8 }}>المحلي = داخل الحدود · القومي = المقيمين</div>
      </Card>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", opacity: Math.min(1, logo * 1.4), scale: String(0.8 + 0.2 * logo) }}>
        <Img src={staticFile("brand/logo-color.png")} style={{ width: 520 }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SP>> = { H: Hook, S1, S2, S3, S4, S5, S6, S7, S8 };

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Paper />
    <Masthead f={0} acc={P.red} />
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 360, background: P.card, border: `3px solid ${P.ink}`, borderRadius: 18, boxShadow: `12px 12px 0 ${P.ink}`, padding: "40px 40px 50px", rotate: "-1.5deg" }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 96, lineHeight: 1.2, color: P.ink }}>شركة أجنبية في الرياض…</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 110, lineHeight: 1.2, color: P.red }}>أرباحها لمين؟</div>
      <div style={{ marginTop: 20, display: "flex", gap: 30 }}>
        <Emoji e="🏢" size={110} />
        <Emoji e="💰" size={110} />
        <Emoji e="🌍" size={110} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 60, color: P.ink, direction: "ltr" }}>GDP vs GNP</div>
  </AbsoluteFill>
);

export const GdpPaper: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const idx = TL.scenes.findIndex((s, k, arr) => f >= s.from && (k === arr.length - 1 || f < arr[k + 1].from));
  const sc = TL.scenes[Math.max(0, idx)];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const acc = ACC[sc.id];
  // page-turn transition: new page slides in from the left with a shadow edge
  const slide = idx > 0 ? 1 - smooth(interpolate(l, [0, 12], [0, 1], clamp)) : 0;
  const outK = smooth(interpolate(f, [end(sc.id) - 8, end(sc.id)], [0, 1], clamp));
  return (
    <AbsoluteFill style={{ background: P.paper, fontFamily: SANS, color: P.ink, overflow: "hidden" }}>
      <Paper />
      <AbsoluteFill style={{ translate: `${-slide * 1080}px 0px`, opacity: 1 - outK * 0.6, boxShadow: slide > 0 ? "30px 0 60px rgba(0,0,0,0.25)" : undefined, background: slide > 0 ? P.paper : undefined }}>
        {slide > 0 && <Paper />}
        <C f={f} l={l} acc={acc} />
      </AbsoluteFill>
      <Masthead f={f} acc={acc} />
      <Captions f={f} />

      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <MusicBed timeline={TL} src="audio/gdp2/music/calm.mp3" />
      {TL.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="swish" at={s.from} gain={0.45} />
      ))}
      <Sfx name="thud" at={start("H") + 4} gain={0.6} />
      <Sfx name="whoosh" at={at("H", "تطلع") - 4} gain={0.5} />
      <Sfx name="thud" at={at("H", "إيه") - 3} />
      <Sfx name="thud" at={at("H", "لأ") - 3} />
      <Sfx name="pop" at={at("S1", "ينتج") - 8} gain={0.6} />
      <Sfx name="pop" at={at("S1", "ينتج") + 2} gain={0.6} />
      <Sfx name="check" at={at("S1", "جنسية") - 6} />
      <Sfx name="type" at={at("S2", "واسمه") - 4} gain={0.5} />
      <Sfx name="sparkle" at={at("S2", "مصدره") - 10} gain={0.6} />
      <Sfx name="whoosh" at={at("S3", "دبي") - 6} gain={0.5} />
      <Sfx name="tick" at={at("S3", "سنة") - 8} gain={0.5} />
      <Sfx name="thud" at={at("S3", "للإمارات") - 4} />
      <Sfx name="type" at={start("S4") + 2} gain={0.4} />
      <Sfx name="tick" at={at("S4", "المحلي") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S4", "زائد") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S4", "ناقص") - 4} gain={0.6} />
      <Sfx name="ding" at={at("S4", "ناقص") + 24} gain={0.6} />
      <Sfx name="impact" at={at("S5", "اليابان") - 6} gain={0.5} />
      <Sfx name="impact" at={at("S5", "وأيرلندا") - 6} gain={0.5} />
      <Sfx name="thud" at={at("S5", "مؤشر") - 4} />
      <Sfx name="level" at={at("S6", "يصنّف") - 6} gain={0.5} />
      <Sfx name="thud" at={at("S6", "المحلي") - 2} gain={0.8} />
      <Sfx name="enter" at={at("S7", "لأهلها") - 4} gain={0.5} />
      <Sfx name="thud" at={at("S7", "تنقص") - 4} />
      <Sfx name="pop" at={start("S8") + 10} />
    </AbsoluteFill>
  );
};
export const GdpPaperThumb: React.FC = () => <Cover />;
