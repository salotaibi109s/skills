import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "../data/toonweek2-lines.json";
import { clamp, SANS } from "./kit";

// 3D dialogue film (Blender: blender/toon_film.py -> public/toon3d/film2.mp4), with word-synced captions,
// floating UI cards, SFX on every cut and action. All timings come from src/data/toonweek2-lines.json (seconds).
type Line = (typeof data.lines)[number];
const ORANGE = "#D97757";
const CREAM = "#FAFAF8";
const INK = "#141413";
const FPS = 30;
const fr = (s: number) => Math.round(s * FPS);
const SFX = (id: string) => staticFile(`audio/toonweek2/sfx/${id}.mp3`);
const sp = (f: number, at: number, fps: number, s = 200, d = 14) => spring({ frame: f - at, fps, config: { stiffness: s, damping: d, mass: 0.7 } });
const LN = Object.fromEntries(data.lines.map((l) => [l.id, l])) as Record<string, Line>;
const W = (id: string, k: number) => LN[id].words[k].s;
const end = (id: string) => LN[id].from + LN[id].dur;

// camera cuts in the Blender film (same list as toon_film.py) -> whoosh + flash
const CUTS = [2.3, ...data.lines.slice(1).map((l) => l.from - 0.12), LN.L12.from + 3.2, end("L16") - 1.2];
// action hits
const HITS: [number, string, number][] = [
  [0.5, "thud", 0.6], [LN.L2.from - 0.3, "boing", 0.45], [LN.L3.from + 0.05, "impact", 0.5], [LN.L3.from + 0.2, "swish", 0.4],
  [LN.L9.from - 0.1, "riser", 0.55], [LN.L11.from + 0.05, "impact", 0.5], [LN.L12.from, "glitch", 0.3],
  [W("L16", 4), "sparkle", 0.5], [LN.L17.from + 0.2, "swish", 0.4],
];

const card: React.CSSProperties = { position: "absolute", background: "rgba(20,20,19,0.86)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 34, boxShadow: "0 30px 80px rgba(0,0,0,0.45)", color: CREAM, fontFamily: SANS, fontWeight: 700 };

const Overlay: React.FC<{ kind: string; len: number }> = ({ kind, len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(f, 3, fps);
  const out = interpolate(f, [len - 6, len], [1, 0], clamp);
  const float = Math.sin(f / 9) * 8;
  if (kind === "postcard") {
    // card lands when he hears "رسالتك", the quote bubble on the quoted words
    const t0 = fr(W("L4", 1) - LN.L4.from);
    const t1 = fr(W("L4", 2) - LN.L4.from);
    const pc = sp(f, t0, fps);
    return (
      <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: "absolute", top: 260, left: 120, width: 840, transform: `translateY(${(1 - pc) * 700 + float}px) rotate(${-4 + (1 - pc) * 14}deg)` }}>
          <div style={{ background: CREAM, borderRadius: 26, padding: 24, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
            <div style={{ height: 470, borderRadius: 16, background: "linear-gradient(#ff9a5a 0%, #ffc27a 45%, #3fb2c4 46%, #1d7f9a 75%, #f1d59a 76%, #e8c27f 100%)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 310, top: 110, width: 190, height: 190, borderRadius: 100, background: "#ffe08a" }} />
            </div>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 42, color: INK, padding: "18px 10px 2px" }}>تحيّاتي من البحر 🌊</div>
          </div>
          <div dir="rtl" style={{ ...card, position: "relative", marginTop: -30, marginLeft: 220, padding: "20px 30px", fontSize: 44, transform: `scale(${sp(f, t1, fps)})`, transformOrigin: "right top" }}>
            <div style={{ fontSize: 28, color: ORANGE, marginBottom: 6 }}>أنا · من البحر</div>
            ما عندي وقت للمحتوى هالأسبوع 😮‍💨
          </div>
        </div>
        <Sequence from={t0}><Audio src={SFX("swish")} volume={0.5} /></Sequence>
        <Sequence from={t1}><Audio src={SFX("pop")} volume={0.45} /></Sequence>
      </AbsoluteFill>
    );
  }
  if (kind === "comments") {
    const qs = ["كيف أبدأ قناتي من الصفر؟", "كم فيديو أنزّل بالأسبوع؟", "كيف أبدأ قناتي من الصفر؟", "وش أصوّر أول فيديو؟", "كيف أبدأ قناتي من الصفر؟", "كيف أبدأ قناتي من الصفر؟"];
    const t0 = fr(W("L6", 3) - LN.L6.from);
    const hl = fr(W("L6", 6) - LN.L6.from);
    return (
      <AbsoluteFill style={{ opacity: out }}>
        {qs.map((q, i) => {
          const at = t0 + i * 5;
          const s = sp(f, at, fps, 240, 14);
          const same = q === qs[0];
          const lit = same && f >= hl;
          const x = [90, 380, 140, 430, 70, 330][i];
          const y = [220, 330, 470, 600, 740, 860][i];
          return (
            <div key={i} dir="rtl" style={{ ...card, top: y + Math.sin((f + i * 13) / 10) * 8, left: x, padding: "16px 24px", fontSize: 34, transform: `scale(${s * (lit ? 1.08 : 1)})`, background: lit ? ORANGE : card.background, color: lit ? INK : CREAM, display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: ["#2f6f73", "#7C6BD6", "#E7B04B", "#4FA3D9", "#E46F8E", "#5fcf7a"][i] }} />
              {q}
              <Sequence from={at}><Audio src={SFX("pop")} volume={0.28} /></Sequence>
            </div>
          );
        })}
        <Sequence from={hl}><Audio src={SFX("ding")} volume={0.4} /></Sequence>
      </AbsoluteFill>
    );
  }
  if (kind === "grid") {
    const colors = [ORANGE, "#2f6f73", "#E7B04B", "#7C6BD6", "#4FA3D9", "#E46F8E"];
    const tq = 0;
    const tg = fr(W("L8", 6) - LN.L8.from);
    return (
      <AbsoluteFill style={{ opacity: out }}>
        <div dir="rtl" style={{ ...card, top: 200, left: 120, right: 120, padding: "18px 30px", fontSize: 44, background: ORANGE, color: INK, textAlign: "center", transform: `scale(${sp(f, tq + 3, fps)})` }}>«كيف أبدأ قناتي من الصفر؟»</div>
        <div style={{ ...card, top: 360, left: 110, width: 860, padding: 30, transform: `scale(${sp(f, tg - 4, fps)})` }}>
          <div dir="rtl" style={{ fontSize: 54, marginBottom: 20 }}><span style={{ color: ORANGE }}>١٤</span> فكرة · لهالأسبوع</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12 }}>
            {Array.from({ length: 14 }).map((_, i) => {
              const t = sp(f, tg + i * 2, fps, 260, 13);
              return <div key={i} style={{ aspectRatio: "9/16", borderRadius: 12, background: `linear-gradient(160deg, ${colors[i % 6]}, ${INK})`, transform: `scale(${t})` }} />;
            })}
          </div>
        </div>
        <Sequence from={3}><Audio src={SFX("pop")} volume={0.4} /></Sequence>
        {Array.from({ length: 7 }).map((_, i) => <Sequence key={i} from={tg + i * 4}><Audio src={SFX("tick")} volume={0.32} /></Sequence>)}
      </AbsoluteFill>
    );
  }
  if (kind === "checklist") {
    const items = [["سكربت", 3], ["صوت", 4], ["كابشن", 5], ["غلاف", 6]] as const;
    return (
      <div dir="rtl" style={{ ...card, top: 260, right: 80, width: 520, padding: "30px 38px", transform: `scale(${p})`, transformOrigin: "right top", opacity: out }}>
        <div style={{ fontSize: 34, color: ORANGE, marginBottom: 10 }}>كل فكرة فيها:</div>
        {items.map(([t, k], i) => {
          const at = fr(W("L10", k) - LN.L10.from);
          const s = sp(f, at, fps, 300, 14);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 50, margin: "10px 0", opacity: interpolate(f, [at - 2, at + 2], [0.25, 1], clamp) }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, fontSize: 34, color: INK }}>✓</div>
              <span>{t}</span>
              <Sequence from={at}><Audio src={SFX("check")} volume={0.4} /></Sequence>
            </div>
          );
        })}
      </div>
    );
  }
  if (kind === "calendar") {
    const days = ["سبت", "أحد", "إثن", "ثلا", "أرب", "خمي", "جمع"];
    const t0 = fr(W("L12", 6) - LN.L12.from);
    const lockAt = fr(W("L12", 12) - LN.L12.from);
    return (
      <div dir="rtl" style={{ ...card, top: 230, left: 80, right: 80, padding: 32, transform: `scale(${sp(f, t0, fps)})`, opacity: out }}>
        <div style={{ fontSize: 48, marginBottom: 18 }}>الجدول <span style={{ background: ORANGE, color: INK, borderRadius: 20, padding: "2px 18px", fontSize: 36 }}>٢ / يوم</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12, textAlign: "center" }}>
          {days.map((d, i) => (
            <div key={d}>
              <div style={{ fontSize: 28, color: "rgba(250,250,248,0.6)", marginBottom: 10 }}>{d}</div>
              {[0, 1].map((k) => {
                const s = sp(f, t0 + 4 + (i * 2 + k) * 1.4, fps, 280, 13);
                const lock = sp(f, lockAt + i * 2, fps, 300, 12);
                return (
                  <div key={k} style={{ height: 70, borderRadius: 12, marginBottom: 10, background: k ? "#2f6f73" : ORANGE, transform: `scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 }}>
                    <span style={{ transform: `scale(${lock})` }}>🔒</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 36, color: ORANGE, opacity: interpolate(f, [lockAt, lockAt + 8], [0, 1], clamp) }}>تنتظر موافقتك</div>
        {Array.from({ length: 7 }).map((_, i) => <Sequence key={i} from={t0 + 4 + i * 3}><Audio src={SFX("tick")} volume={0.3} /></Sequence>)}
        <Sequence from={lockAt}><Audio src={SFX("level")} volume={0.35} /></Sequence>
      </div>
    );
  }
  if (kind === "publish") {
    const press = fr(W("L14", 8) - LN.L14.from);
    const down = interpolate(f, [press, press + 3, press + 7], [1, 0.86, 1], clamp);
    const done = f >= press + 3;
    const items = [["تراجع", 2], ["تعدّل", 3]] as const;
    return (
      <div style={{ position: "absolute", top: 300, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: out }}>
        {items.map(([t, k]) => {
          const at = fr(W("L14", k) - LN.L14.from);
          return <div key={t} dir="rtl" style={{ ...card, position: "relative", padding: "14px 40px", fontSize: 50, transform: `scale(${sp(f, at, fps)})` }}>{t} ✓<Sequence from={at}><Audio src={SFX("check")} volume={0.35} /></Sequence></div>;
        })}
        <div dir="rtl" style={{ ...card, position: "relative", padding: "26px 80px", fontSize: 72, background: done ? "#1E8E5A" : ORANGE, color: CREAM, transform: `scale(${sp(f, press - 8, fps) * down})` }}>{done ? "تم النشر ✓" : "نشر"}</div>
        <Sequence from={press + 3}><Audio src={SFX("enter")} volume={0.5} /></Sequence>
      </div>
    );
  }
  return null;
};

const Caption: React.FC<{ line: Line }> = ({ line }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = line.text.split(" ").filter(Boolean);
  // map displayed words to spoken word times (same count, or spread evenly when the text differs)
  const times = shown.map((_, i) => {
    const k = Math.min(line.words.length - 1, Math.floor((i * line.words.length) / shown.length));
    return fr(line.words[k].s - line.from);
  });
  const me = line.who === "me";
  const pill = sp(f, 0, fps, 260, 16);
  return (
    <div style={{ position: "absolute", bottom: 300, left: 50, right: 50, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div dir="rtl" style={{ transform: `scale(${pill})`, background: me ? CREAM : ORANGE, color: INK, fontFamily: SANS, fontWeight: 700, fontSize: 30, padding: "4px 22px 8px", borderRadius: 30 }}>{me ? "أنا" : "كلود"}</div>
      <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.24em", fontFamily: SANS, fontWeight: 700, fontSize: 70, lineHeight: 1.25, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)" }}>
        {shown.map((w, i) => {
          const t = times[i];
          const s = sp(f, t, fps, 320, 15);
          const clean = w.replace(/[؟!.،…:«»]/g, "");
          const isKey = clean.length > 0 && (clean.includes(line.key) || line.key.includes(clean));
          const active = f >= t && (i + 1 >= times.length || f < times[i + 1] + 4);
          return (
            <span key={i} style={{ opacity: interpolate(f, [t - 1, t + 2], [0, 1], clamp), transform: `translateY(${(1 - s) * 30}px) scale(${(0.8 + 0.2 * s) * (active ? 1.06 : 1)})`, display: "inline-block", color: isKey ? ORANGE : "#fff" }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff", opacity: interpolate(f, [0, 3], [0.22, 0], clamp) }} />;
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `rgba(10,12,30,${0.72 * Math.min(1, f / 8)})`, alignItems: "center", justifyContent: "center", gap: 50 }}>
      <Img src={staticFile("brand/logo-white.png")} style={{ height: 230, transform: `scale(${sp(f, 0, fps)})` }} />
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, color: CREAM, transform: `scale(${sp(f, 8, fps)})` }}>احفظ الفيديو <span style={{ color: ORANGE }}>🔖</span></div>
      <Audio src={SFX("sparkle")} volume={0.45} />
    </AbsoluteFill>
  );
};

export const ToonWeek2: React.FC = () => {
  const endCardAt = fr(end("L17") + 0.9);
  return (
    <AbsoluteFill style={{ background: "#0b0d22" }}>
      <OffthreadVideo muted src={staticFile("toon3d/film2.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      {CUTS.map((t) => (
        <Sequence key={`c${t}`} from={fr(t)} durationInFrames={8}>
          <Flash />
          <Audio src={SFX("whoosh")} volume={0.28} />
        </Sequence>
      ))}
      {HITS.map(([t, id, v]) => (
        <Sequence key={`h${t}${id}`} from={fr(t)} durationInFrames={90}><Audio src={SFX(id)} volume={v} /></Sequence>
      ))}
      {data.lines.map((l) => {
        const len = fr(l.dur + 0.22);
        return (
          <React.Fragment key={l.id}>
            <Sequence from={fr(l.from)} durationInFrames={fr(l.dur + 0.3)}><Audio src={staticFile(`audio/toonweek2/vo/${l.id}.mp3`)} /></Sequence>
            {l.overlay && <Sequence from={fr(l.from)} durationInFrames={len}><Overlay kind={l.overlay} len={len} /></Sequence>}
            {fr(l.from) < endCardAt && <Sequence from={fr(l.from)} durationInFrames={len}><Caption line={l} /></Sequence>}
          </React.Fragment>
        );
      })}
      <Sequence from={endCardAt}><EndCard /></Sequence>
      <Audio src={staticFile("audio/toonweek2/music/calm.mp3")} volume={0.1} />
    </AbsoluteFill>
  );
};

export const TOONWEEK2_FRAMES = fr(data.total);
