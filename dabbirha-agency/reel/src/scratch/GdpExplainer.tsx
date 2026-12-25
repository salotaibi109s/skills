import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/gdp-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** GDP vs GNP — HUMAIN-style dark data explainer. Voice: Nasser. Original wording/design (idea from an owner-sent infographic). */
export const gdpTimeline = data as TimelineData;
const TL = gdpTimeline;
const { Sfx, SceneVoice, at, start, end } = makeStory(TL, "audio/gdp");
const T = TL.durationInFrames;

const D = { bg: "#080A0F", ink: "#F4F5F7", ink2: "#9BA3AE", muted: "#5D6570", line: "#1E2430", gold: "#F2C14E", teal: "#2DD4BF", violet: "#A78BFA", green: "#4ADE80", red: "#F87171", blue: "#60A5FA" };
const ACC: Record<string, string> = { H: D.gold, S1: D.teal, S2: D.violet, S3: D.green, S4: D.blue, S5: D.gold, S6: D.gold };
const smooth = (x: number) => x * x * (3 - 2 * x);
const Emoji: React.FC<{ e: string; size: number; style?: React.CSSProperties }> = ({ e, size, style }) => (
  <span style={{ fontFamily: "Noto Color Emoji, sans-serif", fontSize: size, lineHeight: 1, display: "inline-block", ...style }}>{e}</span>
);

// ------------------------------------------------------------ chrome (same language as HumainLaunch)
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "72px 72px", backgroundPosition: `0px ${(f * 0.6) % 72}px`, maskImage: "radial-gradient(circle at 50% 40%, black 0%, transparent 70%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 80) * 260 - 700, top: 620 + Math.cos(f / 95) * 140 - 700, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${acc}30 0%, ${acc}00 60%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

const Header: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <>
    <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 3, background: "rgba(255,255,255,0.1)", direction: "ltr", borderRadius: 2 }}>
      <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, boxShadow: `0 0 14px ${acc}` }} />
    </div>
    <div style={{ position: "absolute", top: 100, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", direction: "ltr" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, color: D.ink, letterSpacing: "0.06em" }}>GDP <span style={{ color: D.muted }}>vs</span> GNP</div>
      <div style={{ fontFamily: MONO, fontSize: 22, color: D.muted }}>DABBIRHA · ECONOMICS</div>
    </div>
  </>
);

const Label: React.FC<{ f: number; t: number; main: React.ReactNode; sub?: React.ReactNode; top?: number; acc: string }> = ({ f, t, main, sub, top = 1190, acc }) => {
  const p = pop(f, t, 30, 200, 14);
  const q = pop(f, t + 6, 30, 200, 14);
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
      <div style={{ fontSize: 68, lineHeight: 1.2, color: D.ink, opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 40}px`, filter: p < 0.95 ? `blur(${(1 - p) * 10}px)` : undefined }}>{main}</div>
      {sub && <div style={{ marginTop: 14, fontSize: 40, color: acc, opacity: Math.min(1, q * 1.4), translate: `0px ${(1 - q) * 30}px` }}>{sub}</div>}
    </div>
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
    <div dir="rtl" style={{ position: "absolute", top: 1590, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.4 }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 12, stiffness: 300, mass: 0.5 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 30}px`, color: active ? acc : D.ink, textShadow: active ? `0 0 30px ${acc}99` : "0 4px 20px rgba(0,0,0,0.7)", unicodeBidi: "isolate" }}>
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

type SP = { f: number; l: number; d: number; acc: string };

/** glowing round icon badge */
const Badge: React.FC<{ e: string; size: number; c: string; x: number; y: number; p: number; label?: string }> = ({ e, size, c, x, y, p, label }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: `radial-gradient(circle at 35% 30%, ${c}44, ${c}10)`, border: `2.5px solid ${c}`, boxShadow: `0 0 50px ${c}55`, display: "grid", placeItems: "center", scale: String(p), opacity: Math.min(1, p * 1.4) }}>
    <Emoji e={e} size={size * 0.5} />
    {label && <div dir="rtl" style={{ position: "absolute", top: size + 12, left: -80, right: -80, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 34, color: D.ink }}>{label}</div>}
  </div>
);

/** coin travelling along a line */
const Coin: React.FC<{ x1: number; y1: number; x2: number; y2: number; t: number; c?: string; size?: number }> = ({ x1, y1, x2, y2, t, c = D.gold, size = 54 }) => {
  if (t <= 0 || t >= 1) return null;
  const e = smooth(t);
  const x = x1 + (x2 - x1) * e;
  const y = y1 + (y2 - y1) * e - Math.sin(e * Math.PI) * 120;
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: size / 2, background: `radial-gradient(circle at 35% 30%, #FFE9A8, ${c})`, border: "3px solid #B8860B", boxShadow: `0 0 24px ${c}aa`, display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: size * 0.5, color: "#7A5300", rotate: `${t * 720}deg` }}>
      $
    </div>
  );
};

// ------------------------------------------------------------ H: a foreign company in Riyadh — whose profit?
const Hook: React.FC<SP> = ({ f, l, acc }) => {
  const bld = pop(f, start("H") + 4, 30, 170, 12);
  const pin = pop(f, at("H", "الرياض") - 4);
  const globe = pop(f, at("H", "تطلع") - 6);
  const q = pop(f, at("H", "تنحسب") - 4, 30, 220, 10);
  const yes = pop(f, at("H", "إيه") - 3, 30, 260, 11);
  const no = pop(f, at("H", "ولا", 1) - 3, 30, 260, 11);
  const flowT = interpolate(f, [at("H", "تطلع") - 6, at("H", "تطلع") + 40], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M 330 560 Q 540 330 760 560" fill="none" stroke={acc} strokeWidth={4} strokeDasharray="14 14" strokeDashoffset={-l * 2} opacity={globe * 0.7} />
      </svg>
      <Badge e="🏢" size={240} c={D.teal} x={300} y={640} p={bld} label="شركة أجنبية" />
      <div style={{ position: "absolute", left: 200, top: 420, opacity: pin, translate: `0px ${(1 - pin) * -40}px` }}>
        <div dir="rtl" style={{ padding: "8px 22px 12px", borderRadius: 30, background: "#fff", color: D.bg, fontFamily: SANS, fontWeight: 700, fontSize: 34, display: "flex", gap: 10, alignItems: "center" }}>
          <Emoji e="📍" size={34} /> الرياض
        </div>
      </div>
      <Badge e="🌍" size={240} c={D.blue} x={790} y={640} p={globe} label="بلدها" />
      {[0, 0.18, 0.36].map((o, i) => (
        <Coin key={i} x1={330} y1={600} x2={760} y2={600} t={(flowT * 1.6 - o) % 1.2} />
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", gap: 50, direction: "rtl" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 120, color: D.green, scale: String(yes), opacity: Math.min(1, yes * 1.5), textShadow: `0 0 50px ${D.green}88` }}>إيه</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 120, color: D.muted, opacity: Math.min(1, yes * 1.5) * (1 - no) }}>…</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 120, color: D.red, scale: String(no), opacity: Math.min(1, no * 1.5), textShadow: `0 0 50px ${D.red}88` }}>ولا</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 200, color: acc, opacity: q * (1 - yes), scale: String(0.6 + 0.4 * q), textShadow: `0 0 80px ${acc}aa` }}>؟</div>
      <Label f={f} t={at("H", "تنحسب") - 4} acc={acc} top={1130} main={<>أرباحها تنحسب <span style={{ color: acc }}>لمين؟</span></>} sub="للسعودية… ولا لبلدها؟" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S1: GDP — everything produced inside the border
const BORDER = "M 230 330 L 520 300 L 760 360 L 880 520 L 860 760 L 700 900 L 470 930 L 300 840 L 200 640 Z";
const S1: React.FC<SP> = ({ f, l, acc }) => {
  const draw = interpolate(l, [4, 40], [1, 0], clamp);
  const items = [
    { e: "🏭", x: 400, y: 520, t: at("S1", "ينتج") - 8 },
    { e: "🛒", x: 640, y: 480, t: at("S1", "ينتج") - 2 },
    { e: "🚚", x: 700, y: 700, t: at("S1", "داخل") - 4 },
    { e: "🛠️", x: 420, y: 760, t: at("S1", "داخل") + 2 },
  ];
  const ppl = pop(f, at("S1", "جنسية") - 6);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={BORDER} fill={`${acc}10`} stroke={acc} strokeWidth={5} strokeDasharray="2600" strokeDashoffset={2600 * draw} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: 455, top: 600, opacity: 1 - draw }}><Emoji e="🇸🇦" size={84} /></div>
      {items.map((it, i) => {
        const p = pop(f, it.t, 30, 220, 11);
        return <Badge key={i} e={it.e} size={130} c={acc} x={it.x} y={it.y} p={p} />;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 970, display: "flex", justifyContent: "center", gap: 30, direction: "rtl", opacity: ppl, translate: `0px ${(1 - ppl) * 30}px` }}>
        {[{ e: "🧑", t: "مواطن" }, { e: "🧑‍💼", t: "أجنبي" }].map((p) => (
          <div key={p.t} dir="rtl" style={{ padding: "12px 30px 16px", borderRadius: 26, border: `2px solid ${acc}`, background: `${acc}18`, display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: D.ink }}>
            <Emoji e={p.e} size={44} /> {p.t} <span style={{ color: D.green }}>✓</span>
          </div>
        ))}
      </div>
      <Label f={f} t={start("S1") + 6} acc={acc} top={1110} main={<>الناتج <span style={{ color: acc }}>المحلي</span></>} sub="كل شي ينتج داخل الحدود" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S2: GNP — income of residents, wherever earned
const S2: React.FC<SP> = ({ f, l, acc }) => {
  const home = pop(f, start("S2") + 6, 30, 170, 12);
  const outs = [
    { e: "🏗️", x: 230, y: 380, t: at("S2", "وين") - 10 },
    { e: "📈", x: 850, y: 400, t: at("S2", "وين") - 4 },
    { e: "🏦", x: 860, y: 860, t: at("S2", "شغلهم") - 6 },
  ];
  return (
    <AbsoluteFill>
      <Badge e="🏠" size={260} c={acc} x={540} y={640} p={home} label="المقيمين" />
      {outs.map((o, i) => {
        const p = pop(f, o.t, 30, 200, 12);
        const lt = interpolate(f, [o.t + 6, o.t + 40], [0, 1], clamp);
        return (
          <React.Fragment key={i}>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <line x1={o.x} y1={o.y} x2={540} y2={640} stroke={acc} strokeWidth={3} strokeDasharray="10 12" strokeDashoffset={l * 2} opacity={p * 0.6} />
            </svg>
            <Badge e={o.e} size={140} c={D.blue} x={o.x} y={o.y} p={p} />
            <Coin x1={o.x} y1={o.y} x2={540} y2={640} t={lt} size={46} />
          </React.Fragment>
        );
      })}
      <div style={{ position: "absolute", left: 120, top: 860 }}><Emoji e="🌍" size={70} style={{ opacity: pop(f, at("S2", "وين") - 10) }} /></div>
      <Label f={f} t={start("S2") + 6} acc={acc} top={1110} main={<>الناتج <span style={{ color: acc }}>القومي</span></>} sub="دخل المقيمين… وين ما كان شغلهم" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S3: the equation, chip by chip, plus a worked example
const S3: React.FC<SP> = ({ f, acc }) => {
  const chips = [
    { t: "القومي", c: D.violet, at: at("S3", "القومي") - 4 },
    { t: "=", c: D.muted, at: at("S3", "يساوي") - 4 },
    { t: "المحلي", c: D.teal, at: at("S3", "المحلي") - 4 },
    { t: "+ من برّا", c: D.green, at: at("S3", "زائد") - 4 },
    { t: "− لبرّا", c: D.red, at: at("S3", "ناقص") - 4 },
  ];
  const ex = pop(f, at("S3", "ناقص") + 22);
  return (
    <AbsoluteFill>
      <div dir="rtl" style={{ position: "absolute", left: 30, right: 30, top: 460, display: "flex", flexWrap: "nowrap", justifyContent: "center", gap: 12 }}>
        {chips.map((c, i) => {
          const p = spring({ frame: f - c.at, fps: 30, config: { damping: 11, stiffness: 240, mass: 0.6 } });
          return (
            <div key={i} style={{ padding: c.t === "=" ? "14px 12px 20px" : "14px 20px 20px", borderRadius: 22, border: `2.5px solid ${c.c}`, background: `${c.c}1f`, fontFamily: SANS, fontWeight: 700, fontSize: 44, whiteSpace: "nowrap", color: c.t === "=" ? D.ink : c.c, opacity: Math.min(1, p * 1.5), translate: `0px ${(1 - p) * 80}px`, scale: String(0.7 + 0.3 * Math.min(1, p)), boxShadow: `0 0 40px ${c.c}33` }}>
              {c.t}
            </div>
          );
        })}
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 120, right: 120, top: 780, padding: "26px 30px 32px", borderRadius: 30, background: "rgba(255,255,255,0.05)", border: `1.5px solid ${D.line}`, opacity: ex, translate: `0px ${(1 - ex) * 40}px`, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: D.ink2, marginBottom: 10 }}>مثال افتراضي (بالمليار)</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 58, color: D.ink, direction: "ltr" }}>
          <span style={{ color: D.teal }}>500</span> <span style={{ color: D.green }}>+ 40</span> <span style={{ color: D.red }}>− 25</span> = <span style={{ color: D.violet }}>515</span>
        </div>
      </div>
      <Label f={f} t={start("S3") + 4} acc={acc} top={1110} main="المعادلة" sub="محلي + اللي يجيك − اللي يطلع" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S4: Japan vs Ireland — relative bars, no figures
const S4: React.FC<SP> = ({ f, acc }) => {
  const cards = [
    { e: "🇯🇵", n: "اليابان", t: at("S4", "اليابان") - 6, gdp: 0.68, gni: 0.92, win: "القومي أكبر", wc: D.violet, why: "استثمارات ضخمة برّا" },
    { e: "🇮🇪", n: "أيرلندا", t: at("S4", "وأيرلندا") - 6, gdp: 0.95, gni: 0.62, win: "المحلي أكبر", wc: D.teal, why: "أرباح الشركات العالمية تطلع" },
  ];
  return (
    <AbsoluteFill>
      {cards.map((c, i) => {
        const p = spring({ frame: f - c.t, fps: 30, config: { damping: 13, stiffness: 170, mass: 0.7 } });
        const g = smooth(interpolate(f, [c.t + 8, c.t + 40], [0, 1], clamp));
        return (
          <div key={c.n} dir="rtl" style={{ position: "absolute", left: 80, right: 80, top: 260 + i * 420, height: 380, borderRadius: 34, background: "linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))", border: `1.5px solid ${c.wc}66`, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 50px ${c.wc}22`, padding: "30px 44px", opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * (i ? 500 : -500)}px 0px` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Emoji e={c.e} size={72} />
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: D.ink }}>{c.n}</div>
              <div style={{ marginRight: "auto", padding: "6px 20px 10px", borderRadius: 18, background: `${c.wc}26`, color: c.wc, fontFamily: SANS, fontWeight: 700, fontSize: 32, opacity: g }}>{c.win}</div>
            </div>
            {[{ k: "المحلي", v: c.gdp, col: D.teal }, { k: "القومي", v: c.gni, col: D.violet }].map((b) => (
              <div key={b.k} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 26 }}>
                <div style={{ width: 120, fontFamily: SANS, fontWeight: 700, fontSize: 32, color: D.ink2 }}>{b.k}</div>
                <div style={{ flex: 1, height: 40, borderRadius: 20, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div style={{ width: `${b.v * g * 100}%`, height: "100%", borderRadius: 20, background: b.col, boxShadow: `0 0 20px ${b.col}` }} />
                </div>
              </div>
            ))}
            <div style={{ marginTop: 20, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: D.ink2, opacity: g }}>{c.why}</div>
          </div>
        );
      })}
      <div dir="rtl" style={{ position: "absolute", left: 0, right: 0, top: 1120, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: D.muted }}>الأعمدة توضيحية، مو أرقام فعلية</div>
      {acc && null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S5: the surprise — remittances are not subtracted
const S5: React.FC<SP> = ({ f, l, acc }) => {
  const card = pop(f, at("S5", "حوالات") - 6, 30, 180, 12);
  const send = interpolate(f, [at("S5", "لأهلها") - 4, at("S5", "لأهلها") + 30], [0, 1], clamp);
  const stamp = spring({ frame: f - (at("S5", "تنقص") - 4), fps: 30, config: { damping: 9, stiffness: 260, mass: 0.6 } });
  const note = pop(f, at("S5", "تحويل") - 4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", opacity: pop(f, start("S5") + 2) }}>
        <Emoji e="🤯" size={110} />
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 150, right: 150, top: 430, height: 300, borderRadius: 34, background: "linear-gradient(150deg, #1B2233, #101521)", border: `2px solid ${acc}66`, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 60px ${acc}22`, padding: "30px 40px", scale: String(card), opacity: Math.min(1, card * 1.4) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Emoji e="💸" size={60} />
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: D.ink }}>حوالة لأهلي</div>
        </div>
        <div style={{ marginTop: 26, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.08)", direction: "ltr" }}>
          <div style={{ width: `${send * 100}%`, height: "100%", borderRadius: 7, background: acc, boxShadow: `0 0 16px ${acc}` }} />
        </div>
        <div style={{ marginTop: 22, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: D.ink2 }}>{send >= 1 ? "تم التحويل ✓" : "جاري التحويل…"}</div>
      </div>
      <div style={{ position: "absolute", left: 540 - 170, top: 640, width: 340, height: 140, borderRadius: 24, border: `6px solid ${D.red}`, color: D.red, display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 54, rotate: `${-12 + (1 - Math.min(1, stamp)) * 20}deg`, scale: String(2.4 - 1.4 * Math.min(1, stamp)), opacity: Math.min(1, stamp * 2), background: "rgba(8,10,15,0.85)" }}>
        ما تنطرح
      </div>
      <div dir="rtl" style={{ position: "absolute", left: 110, right: 110, top: 860, display: "flex", justifyContent: "center", gap: 24, opacity: note, translate: `0px ${(1 - note) * 30}px` }}>
        {[{ e: "🔁", t: "تحويل", c: acc }, { e: "🏭", t: "دخل إنتاج", c: D.muted }].map((x, i) => (
          <div key={i} style={{ padding: "12px 28px 16px", borderRadius: 24, border: `2px solid ${x.c}`, background: `${x.c}1a`, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 700, fontSize: 38, color: i ? D.muted : D.ink, textDecoration: i ? "line-through" : undefined }}>
            <Emoji e={x.e} size={40} /> {x.t}
          </div>
        ))}
      </div>
      <Label f={f} t={start("S5") + 4} acc={acc} top={1110} main={<>حوالات العمالة <span style={{ color: acc }}>ما تنقصه</span></>} sub="لأنها تحويل، مو دخل من الإنتاج" />
      {l < 0 && null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ S6: outro
const S6: React.FC<SP> = ({ f, l, acc }) => {
  const logo = pop(f, start("S6") + 10, 30, 160, 12);
  const save = pop(f, start("S6") + 2);
  return (
    <AbsoluteFill>
      {Array.from({ length: 18 }).map((_, i) => {
        const y = ((l * (5 + random(`oy${i}`) * 6) + random(`oo${i}`) * 900) % 900) + 300;
        return <div key={i} style={{ position: "absolute", left: random(`ox${i}`) * 1000, top: 1400 - y, opacity: 0.35 }}><Emoji e={["💰", "📊", "🌍"][i % 3]} size={40} /></div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", scale: String(save), opacity: save }}><Emoji e="🔖" size={130} /></div>
      <Label f={f} t={start("S6") + 2} acc={acc} top={620} main="احفظها" sub="عشان ترجع لها" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 900, display: "flex", justifyContent: "center", opacity: Math.min(1, logo * 1.4), scale: String(0.8 + 0.2 * logo) }}>
        <Img src={staticFile("brand/logo-white.png")} style={{ width: 460 }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SP>> = { H: Hook, S1, S2, S3, S4, S5, S6 };

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={0} acc={D.gold} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", gap: 40 }}>
      <Emoji e="🏢" size={170} />
      <Emoji e="💰" size={170} />
      <Emoji e="🌍" size={170} />
    </div>
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 620, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 88, lineHeight: 1.25 }}>شركة أجنبية في الرياض</div>
      <div style={{ fontSize: 88, lineHeight: 1.25, color: D.gold }}>أرباحها لمين؟</div>
      <div style={{ marginTop: 24, fontSize: 46, color: D.ink2, fontFamily: MONO, direction: "ltr" }}>GDP vs GNP</div>
    </div>
  </AbsoluteFill>
);

export const GdpExplainer: React.FC = () => {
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
  const cut = idx > 0 ? interpolate(l, [0, 9], [1, 0], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0;
  const flash = idx > 0 ? interpolate(l, [0, 6], [0.2, 0], clamp) : 0;
  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: SANS, color: D.ink }}>
      <Backdrop f={f} acc={mix < 1 ? prevAcc : acc} />
      {mix < 1 && (
        <AbsoluteFill style={{ opacity: mix }}>
          <Backdrop f={f} acc={acc} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 4], [0, 1], clamp), scale: String(1 + cut * 0.12), filter: cut > 0.03 ? `blur(${cut * 14}px)` : undefined }}>
        <C f={f} l={l} d={d} acc={acc} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <Header f={f} acc={acc} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, height: 430, background: "linear-gradient(180deg, rgba(8,10,15,0) 0%, rgba(8,10,15,0.9) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <MusicBed timeline={TL} src="audio/gdp/music/calm.mp3" />
      {TL.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="pop" at={start("H") + 4} />
      <Sfx name="swish" at={at("H", "تطلع") - 6} gain={0.6} />
      <Sfx name="ding" at={at("H", "إيه") - 3} gain={0.6} />
      <Sfx name="glitch" at={at("H", "ولا", 1) - 3} gain={0.5} />
      <Sfx name="riser" at={start("S1") + 4} gain={0.4} />
      <Sfx name="pop" at={at("S1", "ينتج") - 8} gain={0.6} />
      <Sfx name="pop" at={at("S1", "داخل") - 4} gain={0.6} />
      <Sfx name="check" at={at("S1", "جنسية") - 6} />
      <Sfx name="sparkle" at={at("S2", "وين") - 6} gain={0.6} />
      <Sfx name="tick" at={at("S3", "القومي") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S3", "المحلي") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S3", "زائد") - 4} gain={0.6} />
      <Sfx name="tick" at={at("S3", "ناقص") - 4} gain={0.6} />
      <Sfx name="level" at={at("S3", "ناقص") + 22} gain={0.5} />
      <Sfx name="impact" at={at("S4", "اليابان") - 6} gain={0.6} />
      <Sfx name="impact" at={at("S4", "وأيرلندا") - 6} gain={0.6} />
      <Sfx name="enter" at={at("S5", "لأهلها") - 4} gain={0.5} />
      <Sfx name="thud" at={at("S5", "تنقص") - 4} />
      <Sfx name="pop" at={start("S6") + 10} />
    </AbsoluteFill>
  );
};
export const GdpExplainerThumb: React.FC = () => <Cover />;
