import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import data from "../data/toonweek-lines.json";
import { clamp, SANS } from "./kit";

// 3D dialogue short: Blender render (public/toon3d/all.mp4, 24 fps) cut on the dialogue,
// with speaker pills, word-by-word captions, floating UI cards, whip transitions and SFX.
type Line = (typeof data.lines)[number];
const ORANGE = "#D97757";
const CREAM = "#FAFAF8";
const INK = "#141413";
const BFPS = 24;
// Blender frame ranges of each shot in all.mp4
const CLIPS: Record<string, [number, number]> = {
  intro: [1, 34], botPanel: [35, 80], guyShock: [81, 120], guyTalk: [121, 180], botHappy: [181, 228],
  guyRemember: [229, 276], guyShades: [277, 336], twoShot: [337, 384], botTalk: [385, 444],
};
const SFX = (id: string) => staticFile(`audio/toonweek/sfx/${id}.mp3`);
const sp = (f: number, at: number, fps: number, s = 200, d = 14) => spring({ frame: f - at, fps, config: { stiffness: s, damping: d, mass: 0.7 } });

const Shot: React.FC<{ line: Line; len: number }> = ({ line, len }) => {
  const { fps } = useVideoConfig();
  const f = useCurrentFrame();
  const [a, b] = CLIPS[line.clip];
  const clipSec = (b - a) / BFPS;
  const rate = Math.min(1, Math.max(0.55, clipSec / (len / fps)));
  // whip-in: slide + horizontal blur for the first 5 frames, slow push for the rest
  const w = interpolate(f, [0, 5], [1, 0], clamp);
  const dir = line.who === "me" ? -1 : 1;
  const push = interpolate(f, [0, len], [1.02, 1.09], clamp);
  return (
    <AbsoluteFill style={{ transform: `translateX(${dir * w * 260}px) scale(${push})`, filter: `blur(${w * 14}px)` }}>
      <OffthreadVideo muted src={staticFile("toon3d/all.mp4")} startFrom={Math.round(((a - 1) / BFPS) * fps)} playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const card: React.CSSProperties = { position: "absolute", background: "rgba(20,20,19,0.86)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 34, boxShadow: "0 30px 80px rgba(0,0,0,0.45)", color: CREAM, fontFamily: SANS, fontWeight: 700 };

const Overlay: React.FC<{ kind: string | null; len: number }> = ({ kind, len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!kind) return null;
  const p = sp(f, 3, fps);
  const float = Math.sin(f / 9) * 8;
  if (kind === "stamp") {
    const s = sp(f, 6, fps, 320, 11);
    return (
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div dir="rtl" style={{ ...card, position: "relative", padding: "26px 54px", background: CREAM, color: INK, transform: `rotate(-7deg) scale(${interpolate(s, [0, 1], [2.4, 1])})`, opacity: s, border: `8px solid ${ORANGE}`, fontSize: 86 }}>
          انحلّت <span style={{ color: ORANGE }}>✓</span>
        </div>
        <Sequence from={6}><Audio src={SFX("impact")} volume={0.55} /></Sequence>
      </div>
    );
  }
  if (kind === "question") {
    return (
      <div style={{ position: "absolute", top: 300, right: 230, fontFamily: SANS, fontWeight: 700, fontSize: 200, color: ORANGE, transform: `scale(${p}) rotate(${-12 + float}deg)`, textShadow: "0 10px 40px rgba(0,0,0,0.5)" }}>
        ؟<Audio src={SFX("boing")} volume={0.4} />
      </div>
    );
  }
  if (kind === "postcard") {
    return (
      <AbsoluteFill style={{ background: `rgba(10,12,30,${0.55 * p})` }}>
        <div style={{ position: "absolute", top: 330, left: 130, width: 820, transform: `translateY(${(1 - p) * 500 + float}px) rotate(${-4 + (1 - p) * 10}deg)` }}>
          <div style={{ background: CREAM, borderRadius: 26, padding: 26, boxShadow: "0 40px 90px rgba(0,0,0,0.5)" }}>
            <div style={{ height: 520, borderRadius: 16, background: "linear-gradient(#ff9a5a 0%, #ffc27a 45%, #3fb2c4 46%, #1d7f9a 75%, #f1d59a 76%, #e8c27f 100%)", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 300, top: 120, width: 200, height: 200, borderRadius: 100, background: "#ffe08a" }} />
            </div>
            <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: INK, padding: "20px 10px 4px" }}>تحيّاتي من البحر 🌊</div>
          </div>
          <div dir="rtl" style={{ ...card, position: "relative", marginTop: -40, marginRight: -40, marginLeft: 260, padding: "20px 30px", fontSize: 42, transform: `scale(${sp(f, 14, fps)})`, transformOrigin: "right top" }}>
            <div style={{ fontSize: 28, color: ORANGE, marginBottom: 6 }}>أنا</div>
            ما عندي وقت للمحتوى هالأسبوع 😮‍💨
          </div>
        </div>
        <Audio src={SFX("swish")} volume={0.5} />
        <Sequence from={14}><Audio src={SFX("pop")} volume={0.45} /></Sequence>
      </AbsoluteFill>
    );
  }
  if (kind === "bubble") {
    return (
      <div style={{ position: "absolute", top: 210, left: 120, transform: `scale(${p}) translateY(${float}px)`, transformOrigin: "80% 100%" }}>
        <div style={{ width: 460, height: 330, borderRadius: 160, background: CREAM, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 60px rgba(0,0,0,0.4)", fontSize: 150 }}>🏖️🍦</div>
        {[0, 1].map((i) => <div key={i} style={{ position: "absolute", left: 380 + i * 50, top: 330 + i * 60, width: 60 - i * 22, height: 60 - i * 22, borderRadius: 40, background: CREAM }} />)}
        <Audio src={SFX("sparkle")} volume={0.4} />
      </div>
    );
  }
  if (kind === "grid") {
    const colors = [ORANGE, "#2f6f73", "#E7B04B", "#7C6BD6", "#4FA3D9", "#E46F8E"];
    return (
      <div style={{ ...card, top: 250, left: 110, width: 860, padding: 34, transform: `scale(${p})` }}>
        <div dir="rtl" style={{ fontSize: 58, marginBottom: 24 }}><span style={{ color: ORANGE }}>١٤</span> فيديو · هالأسبوع</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 14 }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const t = sp(f, 6 + i * 2, fps, 260, 13);
            return <div key={i} style={{ aspectRatio: "9/16", borderRadius: 14, background: `linear-gradient(160deg, ${colors[i % 6]}, ${INK})`, transform: `scale(${t})` }} />;
          })}
        </div>
        {Array.from({ length: 7 }).map((_, i) => <Sequence key={i} from={6 + i * 4}><Audio src={SFX("tick")} volume={0.35} /></Sequence>)}
      </div>
    );
  }
  if (kind === "checklist") {
    const items = ["سكربت", "صوت", "كابشن", "تنتظر موافقتك"];
    return (
      <div dir="rtl" style={{ ...card, top: 300, right: 90, width: 560, padding: "34px 40px", transform: `scale(${p})`, transformOrigin: "right top" }}>
        {items.map((t, i) => {
          const at = 6 + i * Math.max(5, Math.floor((len - 14) / 4));
          const s = sp(f, at, fps, 300, 14);
          const last = i === items.length - 1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 48, margin: "12px 0", opacity: interpolate(f, [at - 2, at + 2], [0.25, 1], clamp) }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: last ? "transparent" : ORANGE, border: last ? `4px solid ${ORANGE}` : "none", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, fontSize: 34 }}>{last ? "⏳" : "✓"}</div>
              <span style={{ color: last ? ORANGE : CREAM }}>{t}</span>
              <Sequence from={at}><Audio src={SFX(last ? "ding" : "check")} volume={0.4} /></Sequence>
            </div>
          );
        })}
      </div>
    );
  }
  if (kind === "calendar") {
    const days = ["سبت", "أحد", "إثن", "ثلا", "أرب", "خمي", "جمع"];
    return (
      <div dir="rtl" style={{ ...card, top: 260, left: 90, right: 90, padding: 34, transform: `scale(${p})` }}>
        <div style={{ fontSize: 50, marginBottom: 20 }}>هالأسبوع <span style={{ background: ORANGE, color: INK, borderRadius: 20, padding: "2px 18px", fontSize: 38 }}>٢ / يوم</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12, textAlign: "center" }}>
          {days.map((d, i) => (
            <div key={d}>
              <div style={{ fontSize: 28, color: "rgba(250,250,248,0.6)", marginBottom: 10 }}>{d}</div>
              {[0, 1].map((k) => {
                const s = sp(f, 6 + (i * 2 + k) * 1.4, fps, 280, 13);
                return <div key={k} style={{ height: 70, borderRadius: 12, marginBottom: 10, background: k ? "#2f6f73" : ORANGE, transform: `scale(${s})` }} />;
              })}
            </div>
          ))}
        </div>
        {Array.from({ length: 7 }).map((_, i) => <Sequence key={i} from={6 + i * 3}><Audio src={SFX("tick")} volume={0.3} /></Sequence>)}
      </div>
    );
  }
  if (kind === "publish") {
    const press = Math.max(len - 14, 10);
    const down = interpolate(f, [press, press + 3, press + 7], [1, 0.86, 1], clamp);
    const done = f >= press + 3;
    return (
      <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${p * down})` }}>
        <div dir="rtl" style={{ ...card, position: "relative", padding: "30px 80px", fontSize: 72, background: done ? "#1E8E5A" : ORANGE, color: CREAM }}>{done ? "تم النشر ✓" : "نشر"}</div>
        <Sequence from={press + 3}><Audio src={SFX("enter")} volume={0.5} /></Sequence>
      </div>
    );
  }
  return null;
};

const Caption: React.FC<{ line: Line; len: number }> = ({ line, len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = line.text.split(" ");
  const per = Math.max(3, (len - 6) / words.length);
  const me = line.who === "me";
  const pill = sp(f, 0, fps, 260, 16);
  return (
    <div style={{ position: "absolute", bottom: 330, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div dir="rtl" style={{ transform: `scale(${pill})`, background: me ? CREAM : ORANGE, color: INK, fontFamily: SANS, fontWeight: 700, fontSize: 30, padding: "4px 22px 8px", borderRadius: 30 }}>{me ? "أنا" : "كلود"}</div>
      <div dir="rtl" style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.24em", fontFamily: SANS, fontWeight: 700, fontSize: 76, lineHeight: 1.25, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,0.8), 0 0 2px rgba(0,0,0,0.9)" }}>
        {words.map((w, i) => {
          const t = 2 + i * per;
          const s = sp(f, t, fps, 320, 15);
          const isKey = w.replace(/[؟!.،…]/g, "").includes(line.key) || line.key.includes(w.replace(/[؟!.،…]/g, ""));
          return <span key={i} style={{ opacity: interpolate(f, [t, t + 2], [0, 1], clamp), transform: `translateY(${(1 - s) * 30}px) scale(${0.8 + 0.2 * s})`, display: "inline-block", color: isKey ? ORANGE : "#fff" }}>{w}</span>;
        })}
      </div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = sp(f, 0, fps);
  return (
    <AbsoluteFill style={{ background: `rgba(10,12,30,${0.7 * Math.min(1, f / 6)})`, alignItems: "center", justifyContent: "center", gap: 50 }}>
      <Img src={staticFile("brand/logo-white.png")} style={{ height: 230, transform: `scale(${p})` }} />
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 70, color: CREAM, transform: `scale(${sp(f, 8, fps)})` }}>احفظ الفيديو <span style={{ color: ORANGE }}>🔖</span></div>
      <Audio src={SFX("sparkle")} volume={0.45} />
    </AbsoluteFill>
  );
};

export const ToonWeek: React.FC = () => {
  const lines = data.lines;
  const ends = lines.map((l, i) => (i + 1 < lines.length ? lines[i + 1].from : l.from + l.dur + 10));
  const endFrom = lines[lines.length - 1].from + lines[lines.length - 1].dur + 8;
  return (
    <AbsoluteFill style={{ background: "#0b0d22" }}>
      {lines.map((l, i) => {
        const start = i === 0 ? 0 : l.from;
        const len = (i + 1 < lines.length ? ends[i] : endFrom + 90) - start;
        return (
          <Sequence key={l.id} from={start} durationInFrames={len}>
            <Shot line={l} len={len} />
            <Overlay kind={l.overlay} len={len} />
            <Caption line={l} len={len} />
            {i > 0 && <Audio src={SFX("whoosh")} volume={0.3} />}
            {l.audio && <Sequence from={l.from - start}><Audio src={staticFile(`audio/toonweek/vo/${l.id}.mp3`)} /></Sequence>}
          </Sequence>
        );
      })}
      <Sequence from={endFrom}><EndCard /></Sequence>
      <Audio src={staticFile("audio/toonweek/music/calm.mp3")} volume={0.12} />
    </AbsoluteFill>
  );
};

export const TOONWEEK_FRAMES = data.total;
