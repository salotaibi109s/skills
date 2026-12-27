import React from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import timeline from "../data/ie01-timeline.json";

/**
 * «الهروب المستحيل» الحلقة ١: animatic + the series caption template (caption-style.md).
 * Shot pictures go in public/ie01/shots/<n>.jpg (or .mp4 later); until they exist a dark placeholder shows.
 */
const FPS = 30;
export const ie01Duration = Math.round(timeline.duration * FPS);
const F = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const FONT = "IENoto";
const useFont = () => {
  const [h] = React.useState(() => delayRender("font"));
  React.useEffect(() => {
    const f = new FontFace(FONT, `url(${staticFile("fonts/NotoSansArabic_700Bold.ttf")})`, { weight: "700" });
    f.load().then((ff) => {
      document.fonts.add(ff);
      continueRender(h);
    });
  }, [h]);
};

// ---------- series constants (caption-style.md) ----------
export const IE = {
  saud: { color: "#FFFFFF", hot: "#F2A900" },
  nar: { color: "#E6ECF5", hot: "#FFFFFF" },
  sada: { color: "#7FE7FF" },
  red: "#FF3B3B",
  outline: "#0B1626",
};
const textShadow = `0 0 3px ${IE.outline}, 0 0 3px ${IE.outline}, 0 6px 18px rgba(0,0,0,0.65)`;

// ---------- shots ----------
type Shot = { n: number; a: number; b: number; label: string; tone: string };
export const SHOTS: Shot[] = [
  { n: 1, a: 0, b: 3.2, label: "عيون سعود تنفتح", tone: "#05080f" },
  { n: 2, a: 3.2, b: 5.9, label: "الغرفة من فوق", tone: "#0b1a2e" },
  { n: 3, a: 5.9, b: 14.3, label: "شاشة صدى", tone: "#0d1f36" },
  { n: 4, a: 14.3, b: 18.3, label: "يركض للوحة", tone: "#0b1a2e" },
  { n: 5, a: 18.3, b: 22.6, label: "اليد على الأزرار", tone: "#2a0d12" },
  { n: 6, a: 22.6, b: 28.7, label: "يضرب اللوحة", tone: "#2a0d12" },
  { n: 7, a: 28.7, b: 31.5, label: "العدّاد", tone: "#200608" },
  { n: 8, a: 31.5, b: 37.0, label: "يجلس، والخيط يرفرف", tone: "#0b1a2e" },
  { n: 9, a: 37.0, b: 43.0, label: "تجميد: دليلين", tone: "#0b1a2e" },
  { n: 10, a: 43.0, b: 48.4, label: "يلاحظ الخيط", tone: "#0d2236" },
  { n: 11, a: 48.4, b: 54.6, label: "الخدش", tone: "#0d2236" },
  { n: 12, a: 54.6, b: 58.4, label: "الباب هنا!", tone: "#0f2a40" },
  { n: 13, a: 58.4, b: 65.6, label: "يضغط… طق", tone: "#1c1020" },
  { n: 14, a: 65.6, b: 70.4, label: "الضوء على وجهه", tone: "#2a3644" },
  { n: 15, a: 70.4, b: 74.6, label: "المصعد", tone: "#0a1626" },
  { n: 16, a: 74.6, b: 79.4, label: "أحسنت يا سعود", tone: "#0a1626" },
];

const ShotLayer: React.FC<{ s: Shot; hasPics: boolean }> = ({ s, hasPics }) => {
  const f = useCurrentFrame();
  const len = F(s.b - s.a);
  const z = interpolate(f, [0, len], [1, 1.06]);
  const inA = interpolate(f, [0, 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: inA }}>
      {hasPics ? (
        <Img src={staticFile(`ie01/shots/${s.n}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
      ) : (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 50% 45%, ${s.tone} 0%, #03060c 75%)`,
            transform: `scale(${z})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 900,
              width: "100%",
              textAlign: "center",
              fontFamily: FONT,
              fontSize: 40,
              color: "rgba(127,231,255,0.28)",
              direction: "rtl",
            }}
          >
            {`لقطة ${s.n} · ${s.label}`}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- captions ----------
type W = { w: string; s: number; e: number };
type Line = { id: string; who: string; start: number; text: string; words: W[] };
const LINES = timeline.lines as Line[];

/** Split a line into chunks of ≤5 words, breaking after punctuation when possible. */
const chunk = (words: W[]) => {
  const out: W[][] = [];
  let cur: W[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const brk = /[،.؟!…]$/.test(w.w);
    if (cur.length >= 5 || (brk && cur.length >= 2) || i === words.length - 1) {
      out.push(cur);
      cur = [];
    }
  });
  return out;
};

const SaudWord: React.FC<{ w: W; f: number; fps: number; whisper: boolean }> = ({ w, f, fps, whisper }) => {
  const t = F(w.s);
  const p = spring({ frame: f - t, fps, config: { damping: 12, stiffness: 220, mass: 0.6 } });
  const active = f >= t && f < F(w.e) + 4;
  return (
    <span
      style={{
        display: "inline-block",
        margin: "0 10px",
        opacity: f < t ? 0 : whisper ? 0.7 : 1,
        transform: `translateY(${(1 - p) * 34}px) scale(${active ? 1.1 : 1})`,
        color: active ? IE.saud.hot : IE.saud.color,
        transition: "none",
      }}
    >
      {w.w}
    </span>
  );
};

const NarWord: React.FC<{ w: W; f: number }> = ({ w, f }) => {
  const t = F(w.s);
  const k = interpolate(f, [t - 2, t + 8], [0, 1], clamp);
  const active = f >= t && f < F(w.e) + 4;
  return (
    <span
      style={{
        display: "inline-block",
        margin: "0 10px",
        opacity: k,
        filter: `blur(${(1 - k) * 8}px)`,
        color: active ? IE.nar.hot : IE.nar.color,
      }}
    >
      {w.w}
    </span>
  );
};

/** صدى: machine typing, letter by letter, synced across the chunk's spoken time. */
const SadaChunk: React.FC<{ words: W[]; f: number }> = ({ words, f }) => {
  const text = words.map((w) => w.w).join(" ");
  const a = F(words[0].s);
  const b = Math.max(a + 6, F(words[words.length - 1].e) - 2);
  const n = Math.round(interpolate(f, [a, b], [0, text.length], clamp));
  const glitch = f - a < 2 ? (random(f) - 0.5) * 18 : 0;
  const cursorOn = Math.floor(f / 8) % 2 === 0;
  const pulse = 1 + 0.12 * Math.sin(f / 3);
  return (
    <span style={{ color: IE.sada.color, textShadow: `0 0 14px rgba(127,231,255,0.55), ${textShadow}`, transform: `translateX(${glitch}px)`, display: "inline-block" }}>
      <span
        style={{
          display: "inline-block",
          width: 26,
          height: 26,
          borderRadius: 13,
          border: `4px solid ${IE.sada.color}`,
          marginLeft: 18,
          transform: `scale(${pulse})`,
          boxShadow: `0 0 16px ${IE.sada.color}`,
          verticalAlign: "middle",
        }}
      />
      {text.slice(0, n)}
      <span style={{ opacity: cursorOn ? 1 : 0 }}>▍</span>
    </span>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // flatten chunks with their show window
  const items = LINES.flatMap((l) => chunk(l.words).map((c) => ({ l, c })));
  const idx = items.findIndex((it, i) => {
    const a = F(it.c[0].s) - 2;
    const next = items[i + 1];
    const b = next ? Math.min(F(next.c[0].s) - 2, F(it.c[it.c.length - 1].e) + F(1.2)) : F(it.c[it.c.length - 1].e) + F(1.2);
    return f >= a && f < b;
  });
  if (idx < 0) return null;
  const { l, c } = items[idx];
  const next = items[idx + 1];
  const end = next ? Math.min(F(next.c[0].s) - 2, F(c[c.length - 1].e) + F(1.2)) : F(c[c.length - 1].e) + F(1.2);
  const out = interpolate(f, [end - 6, end], [1, 0], clamp);
  const up = interpolate(f, [end - 6, end], [0, -20], clamp);
  const whisper = l.id === "14";
  const high = ["09", "11"].includes(l.id); // face low in frame → captions up
  return (
    <div
      style={{
        position: "absolute",
        top: high ? 470 : 1320,
        width: "100%",
        padding: "0 70px",
        boxSizing: "border-box",
        textAlign: "center",
        direction: "rtl",
        fontFamily: FONT,
        fontSize: whisper ? 56 : 64,
        lineHeight: 1.45,
        textShadow,
        opacity: out,
        transform: `translateY(${up}px)`,
      }}
    >
      {l.who === "sada" ? (
        <SadaChunk words={c} f={f} />
      ) : (
        c.map((w, i) => (l.who === "saud" ? <SaudWord key={i} w={w} f={f} fps={fps} whisper={whisper} /> : <NarWord key={i} w={w} f={f} />))
      )}
    </div>
  );
};

// ---------- counter ----------
/** [time, value] keyframes; between keys it counts down in real time; jumps happen on cuts. */
const CK: [number, number][] = [
  [14.3, 60],
  [28.7, 44],
  [31.5, 41],
  [37.0, 35.5],
  [43.0, 31],
  [48.4, 24],
  [54.6, 16],
  [58.4, 9],
];
const counterAt = (t: number) => {
  let k = CK[0];
  for (const c of CK) if (t >= c[0]) k = c;
  if (t >= 37.0 && t < 43.0) return 35;
  const v = k[1] - (t - k[0]);
  return Math.max(2, Math.ceil(v));
};
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (n: number) => String(n).padStart(2, "0").replace(/\d/g, (d) => AR[Number(d)]);

const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < 14.3 || t > 70.4) return null;
  const v = counterAt(t);
  const stopped = t >= 65.4;
  const intoSec = t % 1;
  const beat = stopped ? 1 : 1 + 0.08 * Math.max(0, 1 - intoSec * 5);
  const shake = !stopped && v <= 5 ? (random(f) - 0.5) * 10 : 0;
  const blink = stopped ? (Math.floor((t - 65.4) * 4) % 2 === 0 || t > 66.4 ? 1 : 0.15) : 1;
  const appear = spring({ frame: f - F(14.3), fps, config: { damping: 11, stiffness: 200 } });
  const fade = interpolate(t, [69.6, 70.4], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        top: 200,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: blink * fade,
        transform: `translateX(${shake}px) scale(${appear * beat})`,
      }}
    >
      <div
        style={{
          fontFamily: FONT,
          fontSize: 120,
          color: IE.red,
          padding: "0 46px",
          border: `4px solid rgba(255,59,59,0.7)`,
          borderRadius: 22,
          background: "rgba(20,4,6,0.55)",
          textShadow: `0 0 26px rgba(255,59,59,0.7)`,
          lineHeight: 1.25,
        }}
      >
        {ar(v)}
      </div>
    </div>
  );
};

// ---------- specials ----------
const Freeze: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dim = interpolate(f, [0, 8, F(5.4), F(6)], [0, 0.55, 0.55, 0], clamp);
  const words = ["وقّف", "الفيديو…", "دليلين!"];
  const ring = (x: number, y: number, d: number) => {
    const p = ((f - F(d)) / fps) % 1.2;
    const on = f >= F(d);
    return (
      <div
        style={{
          position: "absolute",
          left: x - 90,
          top: y - 90,
          width: 180,
          height: 180,
          borderRadius: 90,
          border: `5px solid rgba(242,169,0,${on ? 0.9 - p * 0.6 : 0})`,
          transform: `scale(${0.7 + p * 0.5})`,
          boxShadow: on ? "0 0 22px rgba(242,169,0,0.6)" : "none",
        }}
      />
    );
  };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(3,6,12,${dim})` }} />
      {ring(760, 1200, 0.9)}
      {ring(905, 1250, 1.5)}
      <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", direction: "rtl", fontFamily: FONT, fontSize: 96, color: IE.saud.hot, textShadow }}>
        {words.map((w, i) => {
          const p = spring({ frame: f - 6 - i * 9, fps, config: { damping: 10, stiffness: 210 } });
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 14px", opacity: interpolate(f, [F(5.4), F(6)], [1, 0], clamp) * Math.min(1, p * 1.5), transform: `scale(${p})` }}>
              {w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const FloorFlip: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flip = interpolate(f, [F(0.4), F(0.9)], [0, 180], clamp);
  const num = flip < 90 ? "١٠" : "٩";
  const name = interpolate(f, [F(1.0), F(1.6)], [0, 1], clamp);
  const out = interpolate(f, [F(3.6), F(4.2)], [1, 0], clamp);
  const appear = spring({ frame: f, fps, config: { damping: 14 } });
  return (
    <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: FONT, opacity: out * appear, direction: "rtl" }}>
      <div style={{ fontSize: 34, color: "rgba(127,231,255,0.8)", letterSpacing: 6 }}>الطابق</div>
      <div
        style={{
          fontSize: 190,
          color: "#FFFFFF",
          textShadow: `0 0 30px rgba(127,231,255,0.6), ${textShadow}`,
          transform: `perspective(600px) rotateX(${flip < 90 ? flip : flip - 180}deg)`,
          lineHeight: 1.1,
        }}
      >
        {num}
      </div>
      <div style={{ fontSize: 54, color: IE.sada.color, letterSpacing: 26 * name, opacity: name, textShadow }}>نواة</div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const t1 = "الحلقة ٢";
  const t2 = "الأبواب الثلاثة";
  const n1 = Math.round(interpolate(f, [4, 14], [0, t1.length], clamp));
  const n2 = Math.round(interpolate(f, [16, 40], [0, t2.length], clamp));
  return (
    <AbsoluteFill style={{ background: "#000", justifyContent: "center", alignItems: "center", direction: "rtl", fontFamily: FONT }}>
      <div style={{ fontSize: 44, color: IE.sada.color, textShadow: "0 0 14px rgba(127,231,255,0.5)" }}>{t1.slice(0, n1)}</div>
      <div style={{ fontSize: 104, color: "#FFFFFF", marginTop: 10 }}>
        {t2.slice(0, n2)}
        <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: IE.sada.color }}>▍</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
const SFX: [number, string, number][] = [
  [0.0, "boom", 0.9],
  [5.7, "pulse", 0.5],
  [11.7, "pulse", 0.5],
  [14.3, "start", 0.5],
  ...[14.5, 14.85, 15.2, 15.55, 15.9].map((t) => [t, "step", 0.45] as [number, string, number]),
  ...[19.2, 19.55, 19.9].map((t) => [t, "click", 0.35] as [number, string, number]),
  [20.3, "buzz", 0.4],
  [21.0, "click", 0.35],
  [21.4, "buzz", 0.4],
  ...[23.3, 23.6, 23.9, 24.2].map((t) => [t, "click", 0.35] as [number, string, number]),
  [24.6, "buzz", 0.4],
  [26.2, "buzz", 0.4],
  [27.6, "thud", 0.6],
  [31.7, "thud", 0.5],
  [37.0, "freeze", 0.5],
  [37.9, "pulse", 0.35],
  [38.5, "pulse", 0.35],
  [43.0, "whoosh", 0.5],
  [43.2, "air", 0.55],
  [49.6, "scrape", 0.4],
  [54.6, "whoosh", 0.55],
  [58.8, "knock", 0.6],
  [60.1, "knock", 0.6],
  [62.6, "knock", 0.75],
  [65.4, "click", 1.0],
  [65.55, "slide", 0.6],
  [65.9, "success", 0.6],
  [70.5, "floor", 0.6],
  [70.4, "hum", 0.18],
  [74.8, "pulse", 0.5],
  [79.4, "pulse", 0.6],
];
const ticks = (): [number, string, number][] => {
  const out: [number, string, number][] = [];
  for (let t = 15; t < 65.4; t += 1) if (!(t >= 37 && t < 43)) out.push([t, "tick", t >= 60 ? 0.5 : 0.3]);
  for (let t = 60.9; t < 65.4; t += 1) out.push([t, "tick", 0.5]);
  return out;
};

const speaking = (t: number) => LINES.some((l) => t >= l.words[0].s - 0.1 && t <= l.words[l.words.length - 1].e + 0.2);

const Sound: React.FC = () => (
  <>
    <Audio src={staticFile("audio/ie01/sfx/music.wav")} volume={(fr) => (speaking(fr / FPS) ? 0.1 : 0.22)} />
    {LINES.map((l) => (
      <Sequence key={l.id} from={F(l.start)}>
        <Audio src={staticFile(`audio/ie01/${l.id}.wav`)} volume={1} />
      </Sequence>
    ))}
    {[...SFX, ...ticks()].map(([t, n, v], i) => (
      <Sequence key={i} from={F(t)}>
        <Audio src={staticFile(`audio/ie01/sfx/${n}.wav`)} volume={v} />
      </Sequence>
    ))}
  </>
);

// ---------- composition ----------
export const ImpossibleEscape01: React.FC<{ hasPics?: boolean }> = ({ hasPics = false }) => {
  useFont();
  return (
    <AbsoluteFill style={{ background: "#03060c" }}>
      {SHOTS.map((s) => (
        <Sequence key={s.n} from={F(s.a)} durationInFrames={F(s.b - s.a)}>
          <ShotLayer s={s} hasPics={hasPics} />
        </Sequence>
      ))}
      <Sequence from={F(37.0)} durationInFrames={F(6)}>
        <Freeze />
      </Sequence>
      <Sequence from={F(70.4)} durationInFrames={F(4.2)}>
        <FloorFlip />
      </Sequence>
      <Counter />
      <Captions />
      <Sequence from={F(79.4)}>
        <EndCard />
      </Sequence>
      <Sound />
    </AbsoluteFill>
  );
};
