import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp, SANS } from "./kit";

/** «كلود يكتب… وWan يصوّر. والثنين مجانيين» — Apple-style motion explainer.
 * The free workflow we actually used: Claude writes the shot prompts → paste into Qwen (Wan 2.2, free) → stitch.
 * Honest note: automatic Claude↔Wan links (MCP) exist only through paid APIs. Shots: owner's Wan 2.2 clips. */

const DUR = [120, 120, 180, 180, 120, 165, 165, 120];
const START = DUR.reduce<number[]>((a, d, i) => [...a, i === 0 ? 0 : a[i - 1] + DUR[i - 1]], []);
export const CW_FRAMES = DUR.reduce((a, b) => a + b, 0);
const HAS_VO = false; // flip on once audio/claudewan/vo/01..08.mp3 exist

const WHITE = "#FBFBFD", BLACK = "#000", INK = "#1D1D1F", GRAY = "#86868B";
const GRAD = "linear-gradient(90deg, #FF9F0A, #FF375F, #BF5AF2)";
const CLAUDE = "#D97757";
const ease = (x: number) => 1 - Math.pow(1 - x, 4);
const easeIO = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
const k = (f: number, a: number, b: number, fn = ease) => fn(interpolate(f, [a, b], [0, 1], clamp));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const vid = (n: string) => staticFile(`cinemaad/${n}.mp4`);

const Fade: React.FC<{ text: string; at: number; stagger?: number; style: React.CSSProperties; dir?: "rtl" | "ltr" }> = ({ text, at, stagger = 3, style, dir = "rtl" }) => {
  const f = useCurrentFrame();
  return (
    <div dir={dir} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", ...style }}>
      {text.split(" ").map((w, i) => {
        const t = k(f, at + i * stagger, at + i * stagger + 16);
        return <span key={i} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * 22}px)`, filter: `blur(${(1 - t) * 8}px)`, direction: /^[A-Za-z0-9.]+$/.test(w) ? "ltr" : undefined }}>{w}</span>;
      })}
    </div>
  );
};

const Eyebrow: React.FC<{ text: string; at?: number; top?: number }> = ({ text, at = 0, top = 210 }) => {
  const f = useCurrentFrame();
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 38, backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent", opacity: k(f, at, at + 14) }}>
      {text}
    </div>
  );
};

const Typer: React.FC<{ text: string; at: number; rate: number }> = ({ text, at, rate }) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((f - at) * rate)));
  return <>{text.slice(0, n)}{n > 0 && n < text.length && <span style={{ opacity: Math.floor(f / 5) % 2 ? 1 : 0.2 }}>▍</span>}</>;
};

/* 1 — hook: two pills linked */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const a = k(f, 2, 22), b = k(f, 8, 28), line = k(f, 22, 44, easeIO);
  const dot = (f * 0.025) % 1;
  const Pill: React.FC<{ label: string; color: string; p: number; x: number }> = ({ label, color, p, x }) => (
    <div style={{ position: "absolute", top: 560, left: x, width: 380, height: 380, borderRadius: 96, background: "#fff", boxShadow: "0 30px 80px rgba(0,0,0,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 18, opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})` }}>
      <div style={{ width: 120, height: 120, borderRadius: 60, background: color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 62, color: "#fff" }}>{label === "Claude" ? "✍️" : "🎬"}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 60, color: INK, direction: "ltr" }}>{label}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Pill label="Claude" color={CLAUDE} p={a} x={70} />
      <Pill label="Wan 2.2" color="#5E5CE6" p={b} x={630} />
      <div style={{ position: "absolute", top: 748, left: 450, width: 180 * line, height: 6, borderRadius: 3, background: GRAD }} />
      {line > 0.99 && <div style={{ position: "absolute", top: 739, left: 450 + 170 * dot, width: 24, height: 24, borderRadius: 12, background: "#FF375F", boxShadow: "0 0 20px #FF375F" }} />}
      <Fade text="كلود يكتب. Wan يصوّر." at={30} style={{ position: "absolute", top: 1060, left: 60, right: 60, fontFamily: SANS, fontWeight: 700, fontSize: 92, color: INK, lineHeight: 1.2 }} />
      <div dir="rtl" style={{ position: "absolute", top: 1300, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 84, backgroundImage: GRAD, WebkitBackgroundClip: "text", color: "transparent", opacity: k(f, 56, 72), transform: `scale(${0.9 + 0.1 * k(f, 56, 72)})` }}>
        والثنين مجانيين.
      </div>
    </AbsoluteFill>
  );
};

/* 2 — the hard part: «البرومت.» with video inside the letters */
const Prompt: React.FC = () => {
  const f = useCurrentFrame();
  const p = k(f, 0, 18);
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <AbsoluteFill style={{ opacity: p }}>
        <OffthreadVideo src={vid("01_horse")} muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.2)" }} />
        <AbsoluteFill style={{ inset: -6, background: BLACK, mixBlendMode: "multiply", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 290, color: "#fff", letterSpacing: -6, transform: `scale(${0.94 + 0.08 * k(f, 0, DUR[1])})` }}>البرومت.</div>
        </AbsoluteFill>
      </AbsoluteFill>
      <Fade text="أصعب شي في فيديو الذكاء الاصطناعي" at={24} style={{ position: "absolute", top: 1240, left: 80, right: 80, fontFamily: SANS, fontWeight: 600, fontSize: 52, color: "#A1A1A6" }} />
    </AbsoluteFill>
  );
};

/* phone frame */
const Phone: React.FC<{ children: React.ReactNode; p: number; title: string; dot: string }> = ({ children, p, title, dot }) => (
  <div style={{ position: "absolute", top: 380, left: 150, width: 780, height: 1240, borderRadius: 90, background: "#fff", border: "14px solid #1D1D1F", boxShadow: "0 50px 120px rgba(0,0,0,0.22)", overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 120}px)` }}>
    <div style={{ height: 120, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, borderBottom: "1px solid #E5E5EA" }}>
      <div style={{ width: 22, height: 22, borderRadius: 11, background: dot }} />
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: INK, direction: "ltr" }}>{title}</div>
    </div>
    <div style={{ padding: 34 }}>{children}</div>
  </div>
);

/* 3 — Claude writes the shots */
const ClaudeChat: React.FC = () => {
  const f = useCurrentFrame();
  const p = k(f, 0, 20);
  const ask = "اكتب لي ٨ لقطات لإعلان قهوة… بنفس الستايل";
  const shots = [
    "Shot 1 — Extreme macro shot of Arabic coffee poured from a brass dallah, steam rising",
    "Shot 2 — Slow push-in on a falcon perched on a leather glove, golden hour",
    "Shot 3 — Epic slow-motion shot of an Arabian horse across golden dunes",
  ];
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Eyebrow text="١. خلّ كلود يكتب اللقطات" />
      <Phone p={p} title="Claude" dot={CLAUDE}>
        <div dir="rtl" style={{ marginRight: 0, marginLeft: 120, padding: "22px 28px 28px", borderRadius: 34, background: "#F2F2F7", fontFamily: SANS, fontWeight: 600, fontSize: 34, lineHeight: 1.4, color: INK, minHeight: 60 }}>
          <Typer text={ask} at={18} rate={1.4} />
        </div>
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 22, direction: "ltr" }}>
          {shots.map((s, i) => {
            const at = 58 + i * 26;
            return (
              <div key={i} style={{ fontFamily: SANS, fontWeight: 500, fontSize: 29, lineHeight: 1.45, color: "#3A3A3C", opacity: k(f, at - 2, at + 4) }}>
                <span style={{ color: CLAUDE, fontWeight: 700 }}>{s.slice(0, 6)}</span>
                <Typer text={s.slice(6)} at={at} rate={3.6} />
              </div>
            );
          })}
        </div>
      </Phone>
    </AbsoluteFill>
  );
};

/* 4 — paste into Qwen, generate */
const QwenGen: React.FC = () => {
  const f = useCurrentFrame();
  const p = k(f, 0, 20);
  const paste = k(f, 22, 30);
  const press = f >= 46 && f < 52 ? 0.92 : 1;
  const prog = k(f, 50, 92, easeIO);
  const reveal = k(f, 92, 112, easeIO);
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Eyebrow text="٢. الصقها في Qwen… واختار فيديو" />
      <Phone p={p} title="Qwen" dot="#5E5CE6">
        <div style={{ borderRadius: 30, border: "2px solid #E5E5EA", padding: "22px 26px", direction: "ltr", fontFamily: SANS, fontWeight: 500, fontSize: 29, lineHeight: 1.45, color: INK, background: paste > 0 && paste < 1 ? "rgba(94,92,230,0.08)" : "#fff", opacity: Math.max(0.3, paste) }}>
          {paste > 0 ? "Extreme macro shot of Arabic coffee poured from a brass dallah, steam rising" : "Describe your video…"}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22, direction: "ltr" }}>
          <div style={{ padding: "10px 24px", borderRadius: 20, background: "#F2F2F7", fontFamily: SANS, fontWeight: 600, fontSize: 26, color: INK }}>🎬 Video</div>
          <div style={{ padding: "12px 34px 16px", borderRadius: 26, background: "#5E5CE6", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 30, transform: `scale(${press})` }}>Generate</div>
        </div>
        <div style={{ marginTop: 34, height: 560, borderRadius: 36, overflow: "hidden", background: "#F2F2F7", position: "relative" }}>
          <div style={{ position: "absolute", left: 40, right: 40, top: 270, height: 10, borderRadius: 5, background: "#E5E5EA", opacity: 1 - reveal }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 5, background: GRAD }} />
          </div>
          <AbsoluteFill style={{ opacity: reveal, transform: `scale(${1.1 - 0.1 * reveal})` }}>
            <OffthreadVideo src={vid("03_coffee")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </AbsoluteFill>
        </div>
      </Phone>
    </AbsoluteFill>
  );
};

/* 5 — repeat for every shot */
const Grid: React.FC = () => {
  const f = useCurrentFrame();
  const files = ["01_horse", "02_riyadh", "03_coffee", "04_rain", "06_falcon", "07_car"];
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Eyebrow text="٣. كرّرها لكل لقطة… وركّبها" />
      {files.map((n, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        const p = k(f, 6 + i * 5, 26 + i * 5);
        return (
          <div key={n} style={{ position: "absolute", left: 80 + col * 470, top: 360 + row * 400, width: 450, height: 370, borderRadius: 34, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,0.15)", opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.92 + 0.08 * p})` }}>
            <OffthreadVideo src={vid(n)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", bottom: 16, left: 18, padding: "6px 14px 8px", borderRadius: 12, background: "rgba(0,0,0,0.5)", fontFamily: SANS, fontWeight: 600, fontSize: 22, color: "#fff", direction: "ltr" }}>Shot {i + 1}</div>
          </div>
        );
      })}
      <Fade text="٦ لقطات = إعلان كامل" at={50} style={{ position: "absolute", top: 1600, left: 60, right: 60, fontFamily: SANS, fontWeight: 700, fontSize: 66, color: INK }} />
    </AbsoluteFill>
  );
};

/* 6 — the secret: one fixed style suffix */
const Secret: React.FC = () => {
  const f = useCurrentFrame();
  const subj = ["Arabic coffee poured from a brass dallah", "A falcon perched on a leather glove", "An Arabian horse across golden dunes"];
  const glue = k(f, 50, 74, easeIO);
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <Eyebrow text="السر" top={260} />
      <Fade text="اطلب من كلود ستايل ثابت لكل اللقطات" at={8} style={{ position: "absolute", top: 340, left: 70, right: 70, fontFamily: SANS, fontWeight: 700, fontSize: 70, lineHeight: 1.25, color: "#F5F5F7" }} />
      <div style={{ position: "absolute", top: 720, left: 70, right: 70, display: "flex", flexDirection: "column", gap: 34, direction: "ltr" }}>
        {subj.map((s, i) => {
          const p = k(f, 24 + i * 6, 40 + i * 6);
          return (
            <div key={i} style={{ padding: "24px 30px", borderRadius: 28, background: "#1C1C1E", fontFamily: SANS, fontWeight: 500, fontSize: 30, lineHeight: 1.45, color: "#E5E5EA", opacity: p, transform: `translateX(${(1 - p) * -60}px)` }}>
              {s}
              <span style={{ display: "inline-block", marginLeft: 12, padding: "2px 14px 6px", borderRadius: 12, background: "rgba(255,159,10,0.16)", color: "#FF9F0A", fontWeight: 600, opacity: glue, transform: `translateX(${(1 - glue) * 220}px)` }}>
                , cinematic, 35mm lens, warm grading
              </span>
            </div>
          );
        })}
      </div>
      <Fade text="نفس العدسة. نفس الإضاءة. إعلان واحد." at={84} style={{ position: "absolute", top: 1420, left: 70, right: 70, fontFamily: SANS, fontWeight: 700, fontSize: 54, color: "#A1A1A6" }} />
    </AbsoluteFill>
  );
};

/* 7 — honesty: free vs paid link */
const Honest: React.FC = () => {
  const f = useCurrentFrame();
  const Row: React.FC<{ icon: string; title: string; sub: string; at: number; good: boolean }> = ({ icon, title, sub, at, good }) => {
    const p = k(f, at, at + 18);
    return (
      <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 34, padding: "40px 44px", borderRadius: 44, background: "#fff", boxShadow: "0 24px 60px rgba(0,0,0,0.1)", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: good ? "#34C759" : "#FF9F0A", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60, color: "#fff", flexShrink: 0 }}>{icon}</div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 54, color: INK }}>{title}</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: GRAY, marginTop: 6 }}>{sub}</div>
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      <Eyebrow text="للأمانة" top={300} />
      <div style={{ position: "absolute", top: 520, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 44 }}>
        <Row icon="✓" title="نسخ ولصق" sub="كلود + Qwen · مجاني" at={10} good />
        <Row icon="$" title="ربط تلقائي (MCP)" sub="موجود، بس عن طريق خدمات مدفوعة" at={34} good={false} />
      </div>
      <Fade text="ابدأ بالمجاني. يكفيك." at={80} style={{ position: "absolute", top: 1300, left: 60, right: 60, fontFamily: SANS, fontWeight: 700, fontSize: 70, color: INK }} />
    </AbsoluteFill>
  );
};

/* 8 — outro */
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const logo = k(f, 4, 26), tag = k(f, 20, 40);
  return (
    <AbsoluteFill style={{ background: WHITE, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 44 }}>
      <Img src={staticFile("brand/logo-color.png")} style={{ width: 580, opacity: logo, transform: `translateY(${(1 - logo) * 30}px)` }} />
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: INK, opacity: tag }}>جرّب أول لقطة اليوم.</div>
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 600, fontSize: 36, color: GRAY, opacity: tag }}>احفظ الفيديو 🔖</div>
    </AbsoluteFill>
  );
};

const SCENES = [Hook, Prompt, ClaudeChat, QwenGen, Grid, Secret, Honest, Outro];

/** soft cross-dissolve wrapper */
const Scene: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const C = SCENES[i];
  const inK = i === 0 ? 1 : k(f, 0, 10);
  const out = i === SCENES.length - 1 ? 0 : k(f, DUR[i] - 10, DUR[i], easeIO);
  return (
    <AbsoluteFill style={{ opacity: inK * (1 - out), transform: `scale(${lerp(1.03, 1, inK) - out * 0.03})` }}>
      <C />
    </AbsoluteFill>
  );
};

export const ClaudeWan: React.FC = () => {
  const vol = (fr: number) => interpolate(fr, [0, 12, CW_FRAMES - 40, CW_FRAMES], [0, HAS_VO ? 0.2 : 0.5, HAS_VO ? 0.2 : 0.5, 0], clamp);
  return (
    <AbsoluteFill style={{ background: WHITE }}>
      {SCENES.map((_, i) => (
        <Sequence key={i} from={START[i]} durationInFrames={DUR[i]}>
          <Scene i={i} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/phoneyears/music/score.mp3")} volume={vol} />
      {START.slice(1).map((s, i) => (
        <Sequence key={`sw${i}`} from={s - 4} durationInFrames={30}>
          <Audio src={staticFile("audio/phoneyears/sfx/swish.mp3")} volume={0.2} />
        </Sequence>
      ))}
      <Sequence from={START[2] + 18} durationInFrames={40}><Audio src={staticFile("audio/phoneyears/sfx/type.mp3")} volume={0.16} /></Sequence>
      <Sequence from={START[3] + 46} durationInFrames={20}><Audio src={staticFile("audio/phoneyears/sfx/pop.mp3")} volume={0.25} /></Sequence>
      <Sequence from={START[3] + 92} durationInFrames={30}><Audio src={staticFile("audio/phoneyears/sfx/sparkle.mp3")} volume={0.22} /></Sequence>
      <Sequence from={START[7] + 4} durationInFrames={40}><Audio src={staticFile("audio/phoneyears/sfx/ding.mp3")} volume={0.25} /></Sequence>
      {HAS_VO &&
        START.map((s, i) => (
          <Sequence key={`v${i}`} from={s + 6} durationInFrames={DUR[i]}>
            <Audio src={staticFile(`audio/claudewan/vo/${String(i + 1).padStart(2, "0")}.mp3`)} />
          </Sequence>
        ))}
    </AbsoluteFill>
  );
};
