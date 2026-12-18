import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/humain-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { MONO } from "../yt/base";
import { clamp, makeStory, MusicBed, pop, SANS, Voices } from "./kit";

/** HUMAIN explainer — dark, data-driven, voice: Abdulrahman. Script by the owner (facts checked 2026-12-18). */
export const humainTimeline = data as TimelineData;
const TL = humainTimeline;
const { Sfx, SceneVoice, at, start, end } = makeStory(TL, "audio/humain");
const T = TL.durationInFrames;

const D = { bg: "#07090A", ink: "#F3F5F2", ink2: "#9AA3A0", muted: "#5E6764", line: "#1F2624", green: "#3DDC97", teal: "#2DD4BF", gold: "#E8C26A", blue: "#5AA9FF", violet: "#A78BFA", red: "#F87171" };
const ACC: Record<string, string> = { H: D.green, S1: D.green, S2: D.teal, S3: D.violet, S4: D.gold, S5: D.blue, S6: D.green, S7: D.green };

/** Logo files in public/humain/logos — null shows a text wordmark instead. */
const LOGO: Record<string, string | null> = { humain: null, pif: null, aramco: null, xai: null, pasqal: null, leap: null };
const NAME: Record<string, string> = { humain: "HUMAIN", pif: "PIF", aramco: "aramco", xai: "xAI", pasqal: "PASQAL", leap: "LEAP" };
const Logo: React.FC<{ id: string; h?: number; color?: string }> = ({ id, h = 64, color = D.ink }) =>
  LOGO[id] ? (
    <Img src={staticFile(`humain/logos/${LOGO[id]}`)} style={{ height: h, objectFit: "contain" }} />
  ) : (
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: h * 0.72, color, letterSpacing: "0.04em", direction: "ltr", lineHeight: 1 }}>{NAME[id]}</div>
  );

const smooth = (x: number) => x * x * (3 - 2 * x);
const arN = (s: string) => s.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);

// rough, stylised outline of Saudi Arabia (0..1 box) — decorative, not a survey map
const KSA: [number, number][] = [
  [0.08, 0.22], [0.2, 0.08], [0.36, 0.06], [0.5, 0.16], [0.62, 0.2], [0.72, 0.3], [0.8, 0.36], [0.86, 0.46], [0.94, 0.52], [0.98, 0.62], [0.9, 0.72], [0.72, 0.78], [0.56, 0.86], [0.44, 0.96], [0.36, 0.9], [0.28, 0.78], [0.2, 0.6], [0.12, 0.44],
];
const inPoly = (x: number, y: number) => {
  let c = false;
  for (let i = 0, j = KSA.length - 1; i < KSA.length; j = i++) {
    const [xi, yi] = KSA[i];
    const [xj, yj] = KSA[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const MAP_PTS: [number, number][] = (() => {
  const out: [number, number][] = [];
  for (let k = 0; out.length < 220 && k < 4000; k++) {
    const x = random(`mx${k}`);
    const y = random(`my${k}`);
    if (inPoly(x, y)) out.push([x, y]);
  }
  return out;
})();

// ------------------------------------------------------------ chrome
const Backdrop: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <AbsoluteFill style={{ background: D.bg, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)", backgroundSize: "36px 36px", backgroundPosition: `0px ${(f * 0.5) % 36}px`, maskImage: "radial-gradient(circle at 50% 40%, black 0%, transparent 72%)" }} />
    <div style={{ position: "absolute", left: 540 + Math.sin(f / 80) * 260 - 700, top: 640 + Math.cos(f / 95) * 140 - 700, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${acc}33 0%, ${acc}00 60%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
  </AbsoluteFill>
);

const Header: React.FC<{ f: number; acc: string }> = ({ f, acc }) => (
  <>
    <div style={{ position: "absolute", top: 70, left: 60, right: 60, height: 3, background: "rgba(255,255,255,0.1)", direction: "ltr", borderRadius: 2 }}>
      <div style={{ width: `${(f / T) * 100}%`, height: "100%", background: acc, boxShadow: `0 0 14px ${acc}` }} />
    </div>
    <div style={{ position: "absolute", top: 100, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", direction: "ltr" }}>
      <Logo id="humain" h={44} color={D.ink} />
      <div style={{ fontFamily: MONO, fontSize: 22, color: D.muted }}>DABBIRHA · AI NEWS</div>
    </div>
  </>
);

const Label: React.FC<{ f: number; t: number; main: React.ReactNode; sub?: React.ReactNode; top?: number; acc: string }> = ({ f, t, main, sub, top = 1190, acc }) => {
  const p = pop(f, t, 30, 200, 14);
  const q = pop(f, t + 6, 30, 200, 14);
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700 }}>
      <div style={{ fontSize: 70, lineHeight: 1.2, color: D.ink, opacity: Math.min(1, p * 1.4), translate: `0px ${(1 - p) * 40}px`, filter: p < 0.95 ? `blur(${(1 - p) * 10}px)` : undefined }}>{main}</div>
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
    <div dir="rtl" style={{ position: "absolute", top: 1580, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 6, fontFamily: SANS, fontWeight: 700, fontSize: 58, lineHeight: 1.4 }}>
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

// ------------------------------------------------------------ 1. hook: the counter
const fmt = (n: number) => Math.floor(n).toLocaleString("en-US");
const Hook: React.FC<SP> = ({ f, l, acc }) => {
  const k = smooth(interpolate(l, [2, 60], [0, 1], clamp));
  const n = 2.7e12 * (1 - Math.pow(1 - k, 4));
  const collapse = interpolate(l, [70, 86], [0, 1], clamp);
  const s = pop(f, 2, 30, 180, 12);
  const shake = l > 58 && l < 70 ? Math.sin(l * 4) * 6 : 0;
  return (
    <AbsoluteFill style={{ translate: `${shake}px 0px` }}>
      {Array.from({ length: 40 }).map((_, i) => {
        const y = ((l * (6 + random(`hy${i}`) * 10) + random(`ho${i}`) * 1600) % 1600) + 200;
        return <div key={i} style={{ position: "absolute", left: random(`hx${i}`) * 1080, top: y, fontFamily: MONO, fontSize: 26, color: `${acc}55` }}>{Math.floor(random(`hd${i}${Math.floor(l / 3)}`) * 10)}</div>;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontFamily: MONO, fontWeight: 700, color: D.ink, direction: "ltr", scale: String(s) }}>
        <div style={{ fontSize: 92 - collapse * 30, opacity: 1 - collapse, letterSpacing: "-0.02em", textShadow: `0 0 40px ${acc}66` }}>{fmt(n)}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: -60, fontSize: 300, lineHeight: 1, color: acc, opacity: collapse, display: collapse > 0 ? "block" : "none", scale: String(0.6 + 0.4 * collapse), textShadow: `0 0 90px ${acc}aa` }}>2.7T</div>
      </div>
      <Label f={f} t={start("H") + 66} acc={acc} top={900} main={<>٢٫٧ <span style={{ color: acc }}>تريليون</span> مُعامل</>} sub="حجم النموذج الجاي من هيوماين" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 2. who: dots gather on the map
const MapDots: React.FC<SP> = ({ f, l, acc }) => {
  const g = smooth(interpolate(l, [4, 70], [0, 1], clamp));
  const W = 760;
  const H = 640;
  const x0 = 160;
  const y0 = 320;
  const outline = KSA.map(([x, y]) => `${x0 + x * W},${y0 + y * H}`).join(" ");
  const draw = interpolate(l, [40, 90], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <polygon points={outline} fill="none" stroke={acc} strokeWidth={3} strokeDasharray="3000" strokeDashoffset={3000 * draw} opacity={0.8} />
        {MAP_PTS.map(([x, y], i) => {
          const sx = random(`sx${i}`) * 1080;
          const sy = random(`sy${i}`) * 1500 + 200;
          const px = sx + (x0 + x * W - sx) * g;
          const py = sy + (y0 + y * H - sy) * g;
          const tw = 0.5 + 0.5 * Math.sin(f / 6 + i);
          return <circle key={i} cx={px} cy={py} r={i % 9 === 0 ? 6 : 3.5} fill={i % 9 === 0 ? acc : "#ffffff"} opacity={0.35 + 0.65 * g * tw} />;
        })}
        {g > 0.9 &&
          MAP_PTS.filter((_, i) => i % 9 === 0).slice(0, 14).map(([x, y], i, arr) => {
            const [nx, ny] = arr[(i + 3) % arr.length];
            return <line key={i} x1={x0 + x * W} y1={y0 + y * H} x2={x0 + nx * W} y2={y0 + ny * H} stroke={acc} strokeWidth={1.5} opacity={interpolate(l, [70, 90], [0, 0.5], clamp)} />;
          })}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", alignItems: "center", gap: 40, direction: "ltr", opacity: pop(f, at("S1", "صندوق") - 4) }}>
        <Logo id="humain" h={70} />
        <div style={{ width: 2, height: 70, background: D.line }} />
        <Logo id="pif" h={70} color={D.gold} />
      </div>
      <Label f={f} t={at("S1", "صندوق") - 2} acc={acc} top={1130} main="هيوماين" sub="صندوق الاستثمارات العامة" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 3. sovereign: stacked layers
const Layers: React.FC<SP> = ({ f, l, acc }) => {
  const names = ["الشرائح", "السحابة", "النموذج"];
  const cols = [D.blue, D.teal, acc];
  const lock = pop(f, at("S2", "تطلع") - 4, 30, 220, 11);
  const note = pop(f, at("S2", "تاكدت") - 6);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - 300, top: 330, width: 600, height: 560, perspective: 1600 }}>
        {names.map((n, i) => {
          const p = spring({ frame: l - 6 - i * 10, fps: 30, config: { damping: 13, stiffness: 140, mass: 0.8 } });
          return (
            <div key={n} style={{ position: "absolute", left: 0, right: 0, top: 360 - i * 150 - (1 - p) * 300, height: 170, borderRadius: 26, background: `linear-gradient(135deg, ${cols[i]}40, ${cols[i]}10)`, border: `2px solid ${cols[i]}`, transform: `rotateX(58deg) rotateZ(${-35 + Math.sin(f / 40) * 3}deg)`, opacity: Math.min(1, p * 1.5), boxShadow: `0 0 60px ${cols[i]}44`, display: "grid", placeItems: "center" }}>
              <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: D.ink, transform: "rotateZ(35deg) rotateX(-40deg)" }}>{n}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 540 - 90, top: 870, width: 180, height: 180, borderRadius: 90, border: `3px solid ${acc}`, display: "grid", placeItems: "center", scale: String(lock), opacity: Math.min(1, lock * 1.4), background: `${acc}18`, boxShadow: `0 0 70px ${acc}66` }}>
        <svg width={90} height={90} viewBox="0 0 24 24" fill="none" stroke={acc} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
          <path d="M9 12.5l2 2 4-4" />
        </svg>
      </div>
      <Label f={f} t={start("S2") + 8} acc={acc} top={1110} main={<>نموذج <span style={{ color: acc }}>سيادي</span></>} sub="مبني ومشغّل داخل المملكة" />
      <div dir="rtl" style={{ position: "absolute", left: 120, right: 120, top: 1350, padding: "10px 24px 16px", borderRadius: 16, border: `1.5px dashed ${D.muted}`, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, color: D.ink2, opacity: note }}>
        توفير التكلفة: رقم من الشركة، ما تأكد بشكل مستقل
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 4. humain-m3: letters become data
const LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
const Letters: React.FC<SP> = ({ f, l, acc }) => {
  const m = smooth(interpolate(f, [at("S3", "عربي") - 10, at("S3", "عربي") + 24], [0, 1], clamp));
  const tok = smooth(interpolate(f, [at("S3", "تريليون") - 8, at("S3", "تريليون") + 20], [0, 1], clamp));
  return (
    <AbsoluteFill>
      {Array.from({ length: 64 }).map((_, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        const gx = 220 + col * 90;
        const gy = 340 + row * 70;
        const fx = random(`lx${i}`) * 960 + 60;
        const fy = random(`ly${i}`) * 600 + 300 + Math.sin(f / 15 + i) * 10;
        const x = fx + (gx - fx) * m;
        const y = fy + (gy - fy) * m;
        const lit = random(`lt${i}`) < 0.3 + 0.7 * tok;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 60, height: 60, display: "grid", placeItems: "center" }}>
            <span style={{ position: "absolute", fontFamily: SANS, fontWeight: 700, fontSize: 52, color: D.ink, opacity: 1 - m }}>{LETTERS[i % LETTERS.length]}</span>
            <span style={{ position: "absolute", width: 22, height: 22, borderRadius: 6, background: lit ? acc : "rgba(255,255,255,0.18)", opacity: m, boxShadow: lit ? `0 0 16px ${acc}` : undefined }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 920, display: "flex", justifyContent: "center", gap: 24, alignItems: "center", opacity: pop(f, at("S3", "LEAP") - 4), direction: "ltr" }}>
        <div style={{ padding: "8px 26px", borderRadius: 14, border: `1.5px solid ${D.line}`, background: "rgba(255,255,255,0.04)" }}>
          <Logo id="leap" h={44} color={D.ink2} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 26, color: D.muted }}>· base: MiniMax-M3</div>
      </div>
      <Label f={f} t={at("S3", "humain") - 4} acc={acc} top={1040} main={<span style={{ fontFamily: MONO, direction: "ltr", display: "inline-block" }}>humain-m3</span>} sub={<>{arN("428")} مليار مُعامل · +{arN("1")} تريليون رمز عربي</>} />
      {l < 0 && null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 5. campuses vs Manhattan
const LAND = "M 0 0 L 300 20 L 330 240 L 160 300 L 20 250 Z";
const MANH = "M 60 0 L 120 30 L 150 220 L 170 520 L 120 900 L 60 880 L 40 560 L 20 240 Z";
const Campus: React.FC<SP> = ({ f, l, acc }) => {
  const draw = interpolate(f, [at("S4", "استلمت") - 6, at("S4", "استلمت") + 30], [1, 0], clamp);
  const mh = pop(f, at("S4", "مانهاتن") - 8);
  const seven = (i: number) => pop(f, at("S4", "لسبعه") + i * 4);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 22, direction: "rtl" }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ width: 92, height: 92, borderRadius: 20, border: `2px solid ${i === 0 ? acc : D.line}`, background: i === 0 ? `${acc}30` : "rgba(255,255,255,0.04)", display: "grid", placeItems: "center", fontFamily: MONO, fontWeight: 700, fontSize: 38, color: i === 0 ? acc : D.ink2, scale: String(seven(i)), opacity: seven(i) }}>
            {arN(String(i + 1))}
          </div>
        ))}
      </div>
      <svg width={1080} height={1000} style={{ position: "absolute", left: 0, top: 440 }}>
        <g transform="translate(130 120) scale(1.05)">
          <path d={LAND} fill={`${acc}${draw < 0.05 ? "30" : "00"}`} stroke={acc} strokeWidth={4} strokeDasharray="1400" strokeDashoffset={1400 * draw} />
          <text x={165} y={170} textAnchor="middle" fill={D.ink} fontFamily={SANS} fontWeight={700} fontSize={34} opacity={1 - draw}>المجمع الأول</text>
        </g>
        <g transform={`translate(${660 + (1 - mh) * 200} 80) scale(0.62)`} opacity={mh}>
          <path d={MANH} fill="rgba(255,255,255,0.06)" stroke={D.ink2} strokeWidth={4} />
          <path d={MANH} fill={`${acc}55`} style={{ clipPath: `inset(${(1 - 1 / 3 * mh) * 100}% 0 0 0)` }} />
          <text x={95} y={-30} textAnchor="middle" fill={D.ink2} fontFamily={SANS} fontWeight={700} fontSize={44}>مانهاتن</text>
        </g>
      </svg>
      <Label f={f} t={at("S4", "لسبعه") - 2} acc={acc} top={1180} main={<>{arN("7")} مجمعات</>} sub={<span style={{ opacity: mh }}>الأول بحجم ثلث مانهاتن تقريباً</span>} />
      {l < 0 && null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 6. partners
const Partners: React.FC<SP> = ({ f, acc }) => {
  const cards = [
    { id: "aramco", t: at("S5", "ارامكو") - 4, big: "٤٩٪", sub: "حصة في هيوماين", c: D.blue },
    { id: "xai", t: at("S5", "xAI") - 6, big: "$3B", sub: "استثمار هيوماين", c: D.ink },
    { id: "pasqal", t: at("S5", "Pasqal") - 6, big: "كمومي", sub: "مذكرة تفاهم", c: D.violet },
  ];
  return (
    <AbsoluteFill>
      {cards.map((c, i) => {
        const p = spring({ frame: f - c.t, fps: 30, config: { damping: 13, stiffness: 170, mass: 0.7 } });
        const ring = interpolate(f, [c.t, c.t + 30], [0, 0.49], clamp);
        return (
          <div key={c.id} style={{ position: "absolute", left: 90, right: 90, top: 290 + i * 290, height: 250, borderRadius: 30, background: "linear-gradient(160deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))", border: `1.5px solid ${c.c}66`, boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 50px ${c.c}22`, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 50px", direction: "ltr", opacity: Math.min(1, p * 1.5), translate: `${(1 - p) * (i % 2 ? 400 : -400)}px 0px`, rotate: `${(1 - p) * (i % 2 ? 6 : -6)}deg` }}>
            <Logo id={c.id} h={80} color={c.c} />
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              {c.id === "aramco" && (
                <svg width={110} height={110} viewBox="0 0 42 42">
                  <circle cx={21} cy={21} r={15.9} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={6} />
                  <circle cx={21} cy={21} r={15.9} fill="none" stroke={c.c} strokeWidth={6} strokeDasharray={`${ring * 100} 100`} transform="rotate(-90 21 21)" />
                </svg>
              )}
              {c.id === "pasqal" && (
                <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={c.c} strokeWidth={1.2}>
                  {[0, 60, 120].map((r) => (
                    <ellipse key={r} cx={12} cy={12} rx={10} ry={4} transform={`rotate(${r + f * 2} 12 12)`} />
                  ))}
                  <circle cx={12} cy={12} r={1.8} fill={c.c} />
                </svg>
              )}
              <div dir="rtl" style={{ textAlign: "right" }}>
                <div style={{ fontFamily: c.big.startsWith("$") ? MONO : SANS, fontWeight: 700, fontSize: 76, color: D.ink, lineHeight: 1.05, direction: c.big.startsWith("$") ? "ltr" : "rtl" }}>{c.big}</div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: D.ink2 }}>{c.sub}</div>
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 7. HUMAIN+ trainees
const Trainees: React.FC<SP> = ({ f, acc }) => {
  const N = 150;
  const t0 = at("S6", "ويستوعب") - 6;
  const filled = Math.floor(N * smooth(interpolate(f, [t0, t0 + 40], [0, 1], clamp)));
  const cnt = Math.round((filled / N) * 1500);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 110, right: 110, top: 320, display: "grid", gridTemplateColumns: "repeat(15, 1fr)", gap: 14, direction: "rtl" }}>
        {Array.from({ length: N }).map((_, i) => {
          const on = i < filled;
          return (
            <svg key={i} width={46} height={46} viewBox="0 0 24 24" style={{ scale: on ? "1" : "0.85" }}>
              <circle cx={12} cy={7.5} r={4} fill={on ? acc : "rgba(255,255,255,0.12)"} />
              <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8z" fill={on ? acc : "rgba(255,255,255,0.12)"} />
            </svg>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 120, color: acc, textShadow: `0 0 60px ${acc}88`, direction: "ltr" }}>~{cnt.toLocaleString("en-US")}</div>
      <Label f={f} t={start("S6") + 6} acc={acc} top={1070} main={<>هيوماين<span style={{ color: acc }}>+</span> · الرياض</>} sub="متدرب في السنة · يفتح بداية ٢٠٢٧" />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ 8. outro: 2.7T → ?
const Outro: React.FC<SP> = ({ f, l, acc }) => {
  const q = smooth(interpolate(l, [18, 40], [0, 1], clamp));
  const logo = pop(f, at("S7", "تابعنا") - 2, 30, 160, 12);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 360, textAlign: "center", fontFamily: MONO, fontWeight: 700, direction: "ltr" }}>
        <div style={{ position: "absolute", left: 0, right: 0, fontSize: 260, color: acc, opacity: 1 - q, filter: `blur(${q * 20}px)`, scale: String(1 + q * 0.3) }}>2.7T</div>
        <div style={{ position: "absolute", left: 0, right: 0, fontSize: 340, lineHeight: 1, color: D.ink, opacity: q, scale: String(0.5 + 0.5 * q), rotate: `${(1 - q) * -30}deg`, textShadow: `0 0 80px ${acc}aa` }}>?</div>
      </div>
      <Label f={f} t={start("S7") + 10} acc={acc} top={820} main="متى ينزل؟" sub="تابعنا، وأول ما يُعلن نعلمك" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", opacity: Math.min(1, logo * 1.4), scale: String(0.8 + 0.2 * logo) }}>
        <Img src={staticFile("brand/logo-white.png")} style={{ width: 420 }} />
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<SP>> = { H: Hook, S1: MapDots, S2: Layers, S3: Letters, S4: Campus, S5: Partners, S6: Trainees, S7: Outro };

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Backdrop f={0} acc={D.green} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 300, color: D.green, textShadow: `0 0 90px ${D.green}aa`, direction: "ltr" }}>2.7T</div>
    <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 780, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: D.ink }}>
      <div style={{ fontSize: 86, lineHeight: 1.25 }}>النموذج السعودي الجاي</div>
      <div style={{ fontSize: 60, lineHeight: 1.4, color: D.ink2 }}>وش تبني هيوماين؟</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1120, display: "flex", justifyContent: "center" }}>
      <Logo id="humain" h={70} />
    </div>
  </AbsoluteFill>
);

export const HumainLaunch: React.FC = () => {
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
      <div style={{ position: "absolute", left: 0, right: 0, top: 1480, height: 440, background: "linear-gradient(180deg, rgba(7,9,10,0) 0%, rgba(7,9,10,0.88) 30%)" }} />
      <Captions f={f} acc={acc} />

      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <MusicBed timeline={TL} src="audio/humain/music/calm.mp3" />
      {TL.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.45} />
      ))}
      <Sfx name="riser" at={start("H") + 2} gain={0.5} />
      <Sfx name="impact" at={start("H") + 70} />
      <Sfx name="sparkle" at={start("S1") + 60} gain={0.6} />
      <Sfx name="thud" at={start("S2") + 6} gain={0.6} />
      <Sfx name="thud" at={start("S2") + 16} gain={0.6} />
      <Sfx name="thud" at={start("S2") + 26} gain={0.6} />
      <Sfx name="check" at={at("S2", "تطلع") - 4} />
      <Sfx name="glitch" at={at("S3", "عربي") - 10} gain={0.5} />
      <Sfx name="level" at={at("S3", "تريليون") - 6} gain={0.6} />
      {Array.from({ length: 7 }).map((_, i) => (
        <Sfx key={i} name="tick" at={at("S4", "لسبعه") + i * 4} gain={0.5} />
      ))}
      <Sfx name="swish" at={at("S4", "مانهاتن") - 8} gain={0.6} />
      <Sfx name="impact" at={at("S5", "ارامكو") - 4} gain={0.6} />
      <Sfx name="impact" at={at("S5", "xAI") - 6} gain={0.6} />
      <Sfx name="impact" at={at("S5", "Pasqal") - 6} gain={0.6} />
      <Sfx name="riser" at={at("S6", "ويستوعب") - 10} gain={0.4} />
      <Sfx name="glitch" at={start("S7") + 18} gain={0.5} />
      <Sfx name="pop" at={at("S7", "تابعنا") - 2} />
    </AbsoluteFill>
  );
};
export const HumainLaunchThumb: React.FC = () => <Cover />;
