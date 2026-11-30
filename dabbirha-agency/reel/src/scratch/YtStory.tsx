import React from "react";
import { AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/ytstory-timeline.json";
import type { TimelineData, Word } from "../lib/timing";
import { Backdrop, Card, MONO, P, SANS } from "../yt/base";
import { clamp, ease, makeStory, MusicBed, pop, Voices } from "./kit";

/** «٥ إعدادات في الاستوديو… وحدة منها خرافة» — same dark/red look as «٧ أوامر تبني قناتك». Voice: Nasser. */
export const ytStoryTimeline = data as TimelineData;
const { Sfx, SceneVoice, at, start, end } = makeStory(ytStoryTimeline, "audio/ytstory");
const T = ytStoryTimeline.durationInFrames;

// ------------------------------------------------------------ icons (line, 24px grid)
const ICON: Record<string, string[]> = {
  play: ["M9 7.5l8 4.5-8 4.5z"],
  user: ["M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z", "M4 21a8 8 0 0 1 16 0"],
  eye: ["M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z", "M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z"],
  film: ["M4 5h16v14H4z", "M8 5v14", "M16 5v14", "M4 9h4", "M16 9h4", "M4 15h4", "M16 15h4"],
  kid: ["M12 10a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z", "M7 21v-5a5 5 0 0 1 10 0v5", "M10 6.5h.01", "M14 6.5h.01"],
  list: ["M9 6h11", "M9 12h11", "M9 18h11", "M4 6h.01", "M4 12h.01", "M4 18h.01"],
  end: ["M4 5h16v14H4z", "M7 9h5v6H7z", "M15 9.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5z"],
  info: ["M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z", "M12 11v6", "M12 7.5h.01"],
  robot: ["M6 8h12v10H6z", "M12 4v4", "M9.5 12.5h.01", "M14.5 12.5h.01", "M9.5 15.5h5", "M3.5 12v3", "M20.5 12v3"],
  comment: ["M4 5h16v11H9l-5 4z"],
  bell: ["M6 16V11a6 6 0 0 1 12 0v5l2 2H4z", "M10 20a2 2 0 0 0 4 0"],
  lock: ["M6 11h12v9H6z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  scale: ["M12 4v16", "M7 20h10", "M5 7h14", "M5 7l-3 6a3 3 0 0 0 6 0z", "M19 7l-3 6a3 3 0 0 0 6 0z"],
  check: ["M5 12.5l4.5 4.5L19 7.5"],
  x: ["M6 6l12 12", "M18 6L6 18"],
  mic: ["M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3z", "M6 11a6 6 0 0 0 12 0", "M12 17v3.5"],
  scene: ["M3 6h18v12H3z", "M3 15l5-4 4 3 4-5 5 5"],
  brush: ["M14 4l6 6-8 8H6v-6z", "M4 20l2-2"],
  gear: ["M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z", "M12 2v3", "M12 19v3", "M2 12h3", "M19 12h3", "M4.9 4.9l2.1 2.1", "M17 17l2.1 2.1", "M4.9 19.1l2.1-2.1", "M17 7l2.1-2.1"],
  arrow: ["M5 12h14", "M13 6l6 6-6 6"],
  doc: ["M6 3h9l4 4v14H6z", "M15 3v4h4", "M9 12h7", "M9 16h7"],
};
const Line: React.FC<{ n: string; size?: number; color?: string; w?: number }> = ({ n, size = 48, color = P.ink, w = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {ICON[n].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);
const Ring: React.FC<{ icon: string; label?: string; p: number; color?: string; size?: number; fill?: boolean }> = ({ icon, label, p, color = P.clay, size = 120, fill }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: Math.min(1, p * 1.4), scale: String(0.6 + 0.4 * p) }}>
    <div style={{ width: size, height: size, borderRadius: size / 2, border: `3px solid ${color}`, background: fill ? color : "rgba(255,0,51,0.06)", display: "grid", placeItems: "center", boxShadow: `0 0 30px ${color}33` }}>
      <Line n={icon} size={size * 0.46} color={fill ? "#fff" : color} />
    </div>
    {label && (
      <div dir="rtl" style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: P.ink, whiteSpace: "nowrap" }}>
        {label}
      </div>
    )}
  </div>
);
const Pill: React.FC<{ p: number; text: string; color?: string; style?: React.CSSProperties }> = ({ p, text, color = P.clay, style }) =>
  p > 0.01 ? (
    <div dir="rtl" style={{ display: "inline-block", padding: "8px 26px 14px", borderRadius: 999, background: color, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 36, scale: String(p), ...style }}>
      {text}
    </div>
  ) : null;
const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>{children}</div>;

/** 16:9 mock video tile with progress bar. */
const VideoMock: React.FC<{ w: number; prog: number; children?: React.ReactNode; hiFrom?: number }> = ({ w, prog, children, hiFrom }) => {
  const h = (w * 9) / 16;
  return (
    <Card style={{ width: w, padding: 0, overflow: "hidden" }}>
      <div style={{ position: "relative", height: h, background: `linear-gradient(135deg, ${P.paper2}, #3a1018)` }}>
        {children}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "rgba(255,255,255,0.2)", direction: "ltr" }}>
          <div style={{ width: `${prog * 100}%`, height: "100%", background: P.clay }} />
          {hiFrom !== undefined && <div style={{ position: "absolute", left: `${hiFrom * 100}%`, right: 0, top: -8, bottom: -2, border: `3px solid #FFD23F`, borderRadius: 4 }} />}
        </div>
      </div>
    </Card>
  );
};

// ------------------------------------------------------------ chapter bar + big timer + captions
const CHAPTERS: [string, string][] = [
  ["S01", "المقدمة"],
  ["S03", "الوعد"],
  ["S04", "١ · الجمهور"],
  ["S06", "٢ · قوائم التشغيل"],
  ["S08", "٣ · شاشة النهاية"],
  ["S09", "٤ · البطاقات"],
  ["S10", "٥ · الخرافة"],
  ["S12", "الختام"],
];
const mm = (f: number) => {
  const s = Math.floor(f / 30);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const ChapterBar: React.FC<{ f: number }> = ({ f }) => {
  const left = 60;
  const width = 960;
  const x = (fr: number) => left + (fr / T) * width;
  let title = CHAPTERS[0][1];
  CHAPTERS.forEach(([id, t]) => {
    if (f >= start(id)) title = t;
  });
  return (
    <>
      {CHAPTERS.map(([id], i) => {
        const a = x(start(id)) + (i ? 4 : 0);
        const bF = i < CHAPTERS.length - 1 ? start(CHAPTERS[i + 1][0]) : T;
        const b = x(bF) - 4;
        const fill = Math.max(0, Math.min(1, (f - start(id)) / Math.max(1, bF - start(id))));
        return (
          <div key={id} style={{ position: "absolute", left: a, top: 110, width: b - a, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
            <div style={{ width: `${fill * 100}%`, height: "100%", background: P.clay }} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: x(f) - 11, top: 103, width: 22, height: 22, borderRadius: 11, background: P.clay, boxShadow: "0 0 14px rgba(255,0,51,0.9)" }} />
      <div style={{ position: "absolute", left, top: 140, width, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: SANS, fontSize: 30, color: P.ink2 }}>
        <div dir="ltr" style={{ fontFamily: MONO }}>
          {mm(f)} / {mm(T)}
        </div>
        <div dir="rtl" style={{ fontWeight: 700, color: P.ink }}>
          {title}
        </div>
      </div>
    </>
  );
};

const Captions: React.FC<{ f: number; top: number }> = ({ f, top }) => {
  const all: Word[] = ytStoryTimeline.scenes.flatMap((s) => s.words.map((w) => ({ ...w, start: w.start + s.from, end: w.end + s.from })));
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of all) {
    cur.push(w);
    if (cur.length >= 4 || /[،,.؟?!…:]$/.test(w.raw ?? w.text)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  let idx = -1;
  chunks.forEach((c, i) => {
    if (f >= c[0].start - 3) idx = i;
  });
  if (idx < 0) return null;
  const chunk = chunks[idx];
  if (f > chunk[chunk.length - 1].end + 30) return null;
  const punch = spring({ frame: f - (chunk[0].start - 3), fps: 30, config: { damping: 12, stiffness: 320, mass: 0.5 } });
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", columnGap: "0.3em", rowGap: 8, fontFamily: SANS, fontWeight: 700, fontSize: 76, lineHeight: 1.45, scale: String(1.08 - 0.08 * punch) }}>
      {chunk.map((w, i) => {
        const s = spring({ frame: f - w.start + 3, fps: 30, config: { damping: 10, stiffness: 340, mass: 0.45 } });
        const on = f >= w.start - 3;
        const active = on && (i === chunk.length - 1 || f < chunk[i + 1].start);
        return (
          <span key={`${idx}-${i}`} style={{ position: "relative", display: "inline-block", opacity: on ? Math.min(1, s * 2) : 0, translate: `0px ${(1 - s) * 40}px`, scale: String((0.5 + 0.5 * s) * (active ? 1.08 : 1)), color: "#fff", unicodeBidi: "isolate", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
            {active && <span style={{ position: "absolute", left: "-6%", right: "-6%", top: "10%", bottom: "2%", borderRadius: 14, background: P.clay, zIndex: -1 }} />}
            {(w.raw ?? w.text).replace(/[«»]/g, "").replace(/[.،,]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ scenes (visual area ≈ 250–1100)
type SceneProps = { f: number; l: number; d: number };
const Zoom: React.FC<{ l: number; d: number; children: React.ReactNode; from?: number; to?: number }> = ({ l, d, children, from = 1.04, to = 1 }) => (
  <AbsoluteFill style={{ scale: String(interpolate(l, [0, d], [from, to], clamp)), transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>
);

const SCENES: Record<string, React.FC<SceneProps>> = {
  S01: ({ f, l, d }) => {
    const ch = pop(f, 2, 30, 170, 16);
    const stats: [string, string, number, string][] = [
      ["film", "فيديو", 30, "ثلاثين"],
      ["eye", "مشاهدة", 10000, "مشاهدة"],
      ["user", "مشترك", 12, "اثنعش"],
    ];
    return (
      <Zoom l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", left: 90, right: 90, top: 280, scale: String(0.9 + 0.1 * ch), opacity: Math.min(1, ch * 1.4) }}>
          <Card style={{ overflow: "hidden" }}>
            <div style={{ height: 130, background: `linear-gradient(135deg, ${P.paper2}, ${P.claySoft})` }} />
            <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 28px 24px" }}>
              <div style={{ width: 100, height: 100, borderRadius: 50, marginTop: -56, background: P.card, border: `4px solid ${P.card}`, display: "grid", placeItems: "center" }}>
                <Line n="user" size={56} color={P.muted} />
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>قناتك</div>
              <div style={{ marginRight: "auto", padding: "8px 24px 12px", borderRadius: 999, background: P.ink, color: P.paper, fontFamily: SANS, fontWeight: 700, fontSize: 28 }}>اشتراك</div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-around", padding: "10px 20px 34px" }}>
              {stats.map(([ic, lb, n, cue], i) => {
                const t = at("S01", cue) - 8;
                const v = Math.round(interpolate(f, [t, t + 22], [0, n], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }));
                const red = i === 2 && f >= t + 10;
                return (
                  <div key={lb} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: f >= t ? 1 : 0.25 }}>
                    <Line n={ic} size={54} color={red ? P.clay : P.ink2} />
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: red ? 72 : 60, color: red ? P.clay : P.ink }}>{v.toLocaleString("ar-EG")}</div>
                    <div style={{ fontFamily: SANS, fontSize: 30, color: P.ink2 }}>{lb}</div>
                  </div>
                );
              })}
            </div>
          </Card>
          <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
            <Pill p={pop(f, at("S01", "اثنعش") + 6, 30, 240, 11)} text="١٢ مشترك بس؟! 😶" />
          </div>
        </div>
        <div style={{ position: "absolute", top: 250, left: 100, fontFamily: SANS, fontSize: 26, color: P.muted, border: `1px solid ${P.border}`, borderRadius: 999, padding: "2px 14px 6px", opacity: ch }}>مثال</div>
      </Zoom>
    );
  },
  S02: ({ f, l, d }) => {
    const q = pop(f, at("S02", "الخلل") - 4, 30, 220, 10);
    const ring = ease(f, at("S02", "خمس") - 6, at("S02", "خمس") + 20);
    const icons = ["kid", "list", "end", "info", "robot"];
    return (
      <Zoom l={l} d={d}>
        {ring < 0.05 && (
          <Center top={420}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 320, color: P.clay, scale: String(q), textShadow: "0 0 60px rgba(255,0,51,0.5)" }}>؟</div>
          </Center>
        )}
        {ring > 0 &&
          icons.map((ic, i) => {
            const a = (i / icons.length) * Math.PI * 2 - Math.PI / 2;
            const p = ease(f, at("S02", "خمس") - 6 + i * 4, at("S02", "خمس") + 8 + i * 4);
            return (
              <div key={ic} style={{ position: "absolute", left: 540 + Math.cos(a) * 300 * p - 60, top: 660 + Math.sin(a) * 300 * p - 60 }}>
                <Ring icon={ic} p={p} />
              </div>
            );
          })}
        {ring > 0 && (
          <div style={{ position: "absolute", left: 540 - 95, top: 660 - 95, width: 190, height: 190, borderRadius: 95, background: P.ink, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", scale: String(ring) }}>
            <Line n="gear" size={64} color={P.paper} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: P.paper }}>الاستوديو</div>
          </div>
        )}
      </Zoom>
    );
  },
  S03: ({ f, l, d }) => {
    const views = pop(f, at("S03", "مليون") - 4, 30, 220, 11);
    const doc = pop(f, at("S03", "صفحات") - 2, 30, 220, 12);
    const myth = pop(f, at("S03", "خرافة") - 2, 30, 260, 9);
    return (
      <Zoom l={l} d={d}>
        <Center top={280}>
          <Pill p={views} text="▶ قرابة مليون مشاهدة" color={P.paper2} style={{ border: `2px solid ${P.border}` }} />
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 420, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = pop(f, start("S03") + 6 + i * 4, 30, 220, 12);
            const shake = myth > 0.05 ? Math.sin(f * 1.7 + i * 2) * 5 * Math.max(0, 1 - (f - at("S03", "خرافة")) / 20) : 0;
            return (
              <Card key={i} style={{ width: 170, height: 240, display: "grid", placeItems: "center", scale: String(p), rotate: `${(i - 2) * 3 + shake}deg`, border: `2px solid ${P.clay}` }}>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 110, color: P.clay }}>؟</div>
              </Card>
            );
          })}
        </div>
        <Center top={720}>
          <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 26px 14px", borderRadius: 20, border: `2px solid ${P.border}`, background: P.card, scale: String(doc), fontFamily: SANS, fontWeight: 600, fontSize: 34 }}>
            <Line n="doc" size={40} color={P.ink2} /> صفحات يوتيوب الرسمية <Line n="check" size={40} color={P.sage} />
          </div>
        </Center>
        <Center top={860}>
          <Pill p={myth} text="وحدة منها خرافة ❌" style={{ fontSize: 50, padding: "10px 40px 20px", rotate: "-3deg" }} />
        </Center>
      </Zoom>
    );
  },
  S04: ({ f, l, d }) => {
    const on = ease(f, at("S04", "مخصص") - 2, at("S04", "للأطفال") + 4);
    const rows: [string, string, string][] = [
      ["comment", "التعليقات", "التعليقات"],
      ["bell", "الجرس", "والجرس"],
      ["end", "شاشة النهاية", "وشاشة"],
    ];
    const lost = pop(f, at("S04", "يرجع") - 4, 30, 220, 11);
    return (
      <Zoom l={l} d={d}>
        <Center top={260}>
          <Ring icon="kid" label="الجمهور" p={pop(f, start("S04") + 2, 30, 220, 12)} size={110} />
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 470, left: 110, right: 110 }}>
          <Card style={{ padding: "26px 30px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: 18, borderBottom: `1px solid ${P.border}` }}>
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36 }}>مخصص للأطفال</div>
                <div dir="ltr" style={{ fontFamily: MONO, fontSize: 24, color: P.muted, textAlign: "right" }}>
                  Made for kids
                </div>
              </div>
              <div style={{ width: 120, height: 64, borderRadius: 32, background: on > 0.5 ? P.clay : P.border, position: "relative", direction: "ltr" }}>
                <div style={{ position: "absolute", top: 7, left: 7 + 56 * on, width: 50, height: 50, borderRadius: 25, background: "#fff" }} />
              </div>
            </div>
            {rows.map(([ic, lb, cue]) => {
              const t = at("S04", cue);
              const k = ease(f, t - 2, t + 8);
              return (
                <div key={lb} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 0", opacity: 0.4 + 0.6 * Math.min(1, ease(f, start("S04"), at("S04", "يقفل"))) }}>
                  <Line n={ic} size={46} color={k > 0.5 ? P.muted : P.ink} />
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, color: k > 0.5 ? P.muted : P.ink, textDecoration: k > 0.5 ? "line-through" : "none" }}>{lb}</div>
                  <div style={{ marginRight: "auto", scale: String(k) }}>
                    <Line n="lock" size={46} color={P.clay} />
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
        <Center top={930}>
          <Pill p={lost} text="المشاهد ما عنده طريق يرجع 🚪" color={P.paper2} style={{ border: `2px solid ${P.clay}` }} />
        </Center>
      </Zoom>
    );
  },
  S05: ({ f, l, d }) => {
    const sc = pop(f, start("S05") + 2, 30, 200, 11);
    const yes = pop(f, at("S05", "تختاره") - 2, 30, 240, 11);
    const law = pop(f, at("S05", "قانون") - 2, 30, 240, 10);
    return (
      <Zoom l={l} d={d}>
        <Center top={280}>
          <Ring icon="scale" p={sc} size={180} />
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 560, left: 90, right: 90, display: "flex", gap: 30 }}>
          <Card style={{ flex: 1, padding: 26, textAlign: "center", scale: String(yes) }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: P.ink2 }}>محتواك للأطفال؟</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: P.sage, marginTop: 8 }}>نعم ✓</div>
          </Card>
          <Card style={{ flex: 1, padding: 26, textAlign: "center", scale: String(yes) }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 32, color: P.ink2 }}>مو للأطفال؟</div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 56, color: P.clay, marginTop: 8 }}>لا ✗</div>
          </Card>
        </div>
        <Center top={860}>
          <Pill p={law} text="⚖️ قانون… مو تسويق" style={{ fontSize: 48, padding: "10px 40px 20px" }} />
        </Center>
      </Zoom>
    );
  },
  S06: ({ f, l, d }) => {
    const prog = interpolate(f, [at("S06", "خلص") - 6, at("S06", "خلص") + 14], [0.4, 1], clamp);
    const away = ease(f, at("S06", "يقترح") - 4, at("S06", "ثانية") + 6);
    return (
      <Zoom l={l} d={d}>
        <Center top={260}>
          <Ring icon="list" label="قوائم التشغيل" p={pop(f, start("S06") + 2, 30, 220, 12)} size={110} />
        </Center>
        <Center top={500}>
          <VideoMock w={620} prog={prog}>
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
              <div style={{ width: 120, height: 84, borderRadius: 22, background: P.clay, display: "grid", placeItems: "center" }}>
                <Line n="play" size={56} color="#fff" />
              </div>
            </div>
            {prog >= 1 && <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 54 }}>ووش بعده؟</div>}
          </VideoMock>
        </Center>
        <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: away, direction: "rtl" }}>
          <Line n="arrow" size={70} color={P.clay} />
          <Card style={{ padding: "16px 26px", display: "flex", alignItems: "center", gap: 14 }}>
            <Line n="user" size={44} color={P.muted} />
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: P.ink2 }}>قناة ثانية 😬</div>
          </Card>
        </div>
      </Zoom>
    );
  },
  S07: ({ f, l, d }) => {
    const titles = ["⭐ ابدأ من هنا", "▶ سلسلة ١", "▶ سلسلة ٢"];
    return (
      <Zoom l={l} d={d}>
        <div dir="rtl" style={{ position: "absolute", top: 300, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 22 }}>
          {titles.map((t, i) => {
            const p = pop(f, (i === 0 ? at("S07", "ابدأ") : at("S07", "سلاسل")) - 2 + (i === 0 ? 0 : i * 6), 30, 220, 12);
            return (
              <Card key={t} style={{ display: "flex", alignItems: "center", gap: 22, padding: 18, scale: String(p), border: i === 0 ? `2px solid ${P.clay}` : undefined }}>
                <div style={{ width: 200, height: 112, borderRadius: 12, background: i === 0 ? `linear-gradient(135deg, ${P.clay}, #7a0016)` : P.paper2, position: "relative" }}>
                  <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 70, background: "rgba(0,0,0,0.55)", display: "grid", placeItems: "center" }}>
                    <Line n="list" size={34} color="#fff" />
                  </div>
                </div>
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: i === 0 ? "#fff" : P.ink }}>{t}</div>
              </Card>
            );
          })}
        </div>
      </Zoom>
    );
  },
  S08: ({ f, l, d }) => {
    const hi = ease(f, at("S08", "آخر") - 2, at("S08", "ثانية") + 4);
    const sub = pop(f, at("S08", "زر") - 2, 30, 220, 12);
    const x = pop(f, at("S08", "بس") - 1, 30, 260, 10);
    const pl = pop(f, at("S08", "قائمة") - 2, 30, 220, 11);
    return (
      <Zoom l={l} d={d}>
        <Center top={260}>
          <Ring icon="end" label="شاشة النهاية" p={pop(f, start("S08") + 2, 30, 220, 12)} size={110} />
        </Center>
        <Center top={500}>
          <VideoMock w={900} prog={interpolate(hi, [0, 1], [0.55, 0.97])} hiFrom={hi > 0.1 ? 0.85 : undefined}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.35)" }} />
            <div style={{ position: "absolute", left: 90, top: 110, width: 170, height: 170, borderRadius: 85, border: `4px solid ${x > 0.5 ? P.muted : "#fff"}`, display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 34, scale: String(sub), color: x > 0.5 ? P.muted : "#fff" }}>
              اشتراك
              {x > 0.01 && (
                <div style={{ position: "absolute", top: -20, right: -20, scale: String(x) }}>
                  <Line n="x" size={60} color={P.clay} w={3} />
                </div>
              )}
            </div>
            <div style={{ position: "absolute", right: 70, top: 90, width: 400, height: 220, borderRadius: 16, border: `4px solid ${P.sage}`, background: "rgba(43,166,64,0.12)", display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 38, scale: String(pl) }}>
              <Line n="list" size={46} color={P.sage} /> قائمة تشغيل ✓
            </div>
          </VideoMock>
        </Center>
        <Center top={950}>
          <Pill p={pop(f, at("S08", "خمس") - 2, 30, 220, 12)} text="⏱️ آخر ٥–٢٠ ثانية" color={P.paper2} style={{ border: `2px solid #FFD23F` }} />
        </Center>
      </Zoom>
    );
  },
  S09: ({ f, l, d }) => {
    const card = pop(f, at("S09", "بطاقة") - 2, 30, 240, 10);
    const old = pop(f, at("S09", "قديم") - 4, 30, 220, 12);
    return (
      <Zoom l={l} d={d}>
        <Center top={260}>
          <Ring icon="info" label="البطاقات" p={pop(f, start("S09") + 2, 30, 220, 12)} size={110} />
        </Center>
        <Center top={500}>
          <VideoMock w={900} prog={0.35}>
            <div style={{ position: "absolute", left: 80, bottom: 40 }}>
              <Line n="user" size={200} color={P.ink2} w={1.2} />
            </div>
            <div dir="rtl" style={{ position: "absolute", left: 300, top: 170, padding: "12px 26px 18px", borderRadius: 22, background: "rgba(255,255,255,0.12)", fontFamily: SANS, fontWeight: 600, fontSize: 38, scale: String(old) }}>
              «زي ما قلت بالفيديو القديم…»
            </div>
            <div dir="rtl" style={{ position: "absolute", top: 20, right: 20, display: "flex", alignItems: "center", gap: 10, padding: "8px 18px 12px", borderRadius: 14, background: "rgba(0,0,0,0.75)", border: `2px solid ${P.clay}`, fontFamily: SANS, fontWeight: 700, fontSize: 32, scale: String(card), transformOrigin: "100% 0%" }}>
              <Line n="info" size={34} color={P.clay} /> الفيديو القديم ▶
            </div>
          </VideoMock>
        </Center>
        <Center top={950}>
          <Pill p={pop(f, at("S09", "بالزاوية") - 2, 30, 240, 11)} text="↗ نفس الثانية… فوق بالزاوية" color={P.paper2} style={{ border: `2px solid ${P.clay}` }} />
        </Center>
      </Zoom>
    );
  },
  S10: ({ f, l, d }) => {
    const flip = ease(f, at("S10", "الخرافة") - 4, at("S10", "علامة") + 6);
    const rumor = pop(f, at("S10", "تنزّل") - 2, 30, 220, 11);
    const doc = pop(f, at("S10", "يوتيوب") - 2, 30, 200, 12);
    const c1 = pop(f, at("S10", "يقلل") - 2, 30, 240, 11);
    const c2 = pop(f, at("S10", "الربح") - 2, 30, 240, 11);
    const stamp = pop(f, at("S10", "الربح") + 10, 30, 280, 9);
    const showDoc = f >= at("S10", "يوتيوب") - 4;
    return (
      <Zoom l={l} d={d}>
        {!showDoc && (
          <>
            <Center top={300}>
              <Card style={{ width: 380, height: 470, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: `${Math.max(0.02, Math.abs(Math.cos(flip * Math.PI)))} 1`, border: `2px solid ${P.clay}` }}>
                {flip > 0.5 ? (
                  <>
                    <Line n="robot" size={170} color={P.clay} />
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>علامة الذكاء الاصطناعي</div>
                  </>
                ) : (
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 200, color: P.clay }}>؟</div>
                )}
              </Card>
            </Center>
            <Center top={830}>
              <Pill p={rumor} text="«تنزّل مشاهداتك 📉»" color={P.paper2} style={{ border: `2px solid ${P.border}`, fontSize: 44 }} />
            </Center>
          </>
        )}
        {showDoc && (
          <>
            <div dir="rtl" style={{ position: "absolute", top: 300, left: 110, right: 110, scale: String(doc) }}>
              <Card style={{ padding: "30px 34px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: P.ink2, marginBottom: 20 }}>
                  <Line n="doc" size={40} color={P.ink2} /> مساعدة يوتيوب الرسمية
                </div>
                {[
                  ["ما يقلل جمهورك", c1],
                  ["ما يأثر على الربح", c2],
                ].map(([t, p]) => (
                  <div key={t as string} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 0", opacity: Math.min(1, (p as number) * 1.4), translate: `${(1 - (p as number)) * 40}px 0px` }}>
                    <Line n="check" size={50} color={P.sage} w={2.6} />
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48 }}>{t as string}</div>
                  </div>
                ))}
              </Card>
            </div>
            <Center top={760}>
              <div dir="rtl" style={{ padding: "8px 44px 20px", border: `8px solid ${P.clay}`, borderRadius: 20, fontFamily: SANS, fontWeight: 700, fontSize: 96, color: P.clay, scale: String(stamp), rotate: "-7deg" }}>
                خرافة ❌
              </div>
            </Center>
          </>
        )}
      </Zoom>
    );
  },
  S11: ({ f, l, d }) => {
    const rows: [string, string, boolean, string][] = [
      ["mic", "صوت شخص معروف", true, "صوت"],
      ["scene", "مشهد يبان واقعي", true, "مشهد"],
      ["brush", "موشن وكرتون مثل دبّرها", false, "واقعي"],
    ];
    return (
      <Zoom l={l} d={d}>
        <Center top={270}>
          <Pill p={pop(f, at("S11", "حقيقي") - 2, 30, 220, 11)} text="علّم بس إذا يبان حقيقي 🎬" style={{ fontSize: 44 }} />
        </Center>
        <div dir="rtl" style={{ position: "absolute", top: 420, left: 100, right: 100, display: "flex", flexDirection: "column", gap: 22 }}>
          {rows.map(([ic, t, need, cue], i) => {
            const p = pop(f, at("S11", cue) + (i === 2 ? 14 : -2), 30, 220, 12);
            return (
              <Card key={t} style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 28px", scale: String(p), opacity: Math.min(1, p * 1.4) }}>
                <Line n={ic} size={60} color={P.ink} />
                <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40 }}>{t}</div>
                <div style={{ marginRight: "auto", padding: "6px 18px 10px", borderRadius: 999, background: need ? P.clay : P.sage, fontFamily: SANS, fontWeight: 700, fontSize: 28 }}>{need ? "علّم ✓" : "ما يحتاج"}</div>
              </Card>
            );
          })}
        </div>
      </Zoom>
    );
  },
  S12: ({ f, l, d }) => {
    const endAt = at("S12", "وتابع") - 4;
    if (f < endAt) {
      return (
        <Zoom l={l} d={d}>
          <Center top={300}>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, scale: String(pop(f, at("S12", "كم") - 2, 30, 220, 12)) }}>كم إعداد كان عندك غلط؟</div>
          </Center>
          <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, direction: "rtl" }}>
            {["٠", "١", "٢", "٣", "٤", "٥"].map((n, i) => (
              <div key={n} style={{ width: 130, height: 130, borderRadius: 65, border: `3px solid ${P.clay}`, display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 64, scale: String(pop(f, at("S12", "كم") + i * 3, 30, 220, 12)) }}>
                {n}
              </div>
            ))}
          </div>
          <Center top={650}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: P.ink2, opacity: pop(f, at("S12", "بالتعليقات") - 2, 30, 220, 12) }}>
              <Line n="comment" size={50} color={P.clay} /> اكتبها بالتعليقات
            </div>
          </Center>
        </Zoom>
      );
    }
    const e = f - endAt;
    const logo = pop(e, 2, 30, 160, 12);
    return (
      <AbsoluteFill>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = random(`sc${i}`) * Math.PI * 2;
          const v = 6 + random(`sv${i}`) * 12;
          const dd = v * e * Math.exp(-e / 36);
          return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 640 + Math.sin(a) * dd - 6 + e, width: 12, height: 12, borderRadius: 3, background: i % 2 ? P.clay : "#fff", opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
          <div style={{ width: 400, height: 400, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 0 80px rgba(255,0,51,0.4)" }}>
            <Img src={staticFile("brand/logo-color.png")} style={{ width: 330 }} />
          </div>
          <div dir="rtl" style={{ padding: "12px 60px 22px", borderRadius: 60, background: P.clay, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 62, scale: String(logo * (1 + 0.04 * Math.sin(f / 5))) }}>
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
    <Backdrop />
    <div dir="rtl" style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: P.ink }}>
      <div style={{ fontSize: 120, lineHeight: 1.15 }}>٥ إعدادات</div>
      <div style={{ fontSize: 80, color: P.ink2, marginTop: 10 }}>في استوديو يوتيوب</div>
      <div style={{ display: "inline-block", marginTop: 50, padding: "12px 50px 26px", borderRadius: 24, background: P.clay, color: "#fff", fontSize: 84, rotate: "-3deg" }}>وحدة منها خرافة ❌</div>
    </div>
    <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26 }}>
      {["kid", "list", "end", "info", "robot"].map((ic, i) => (
        <Ring key={ic} icon={ic} p={1} size={150} fill={i === 4} />
      ))}
    </div>
  </AbsoluteFill>
);

export const YtStory: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  const sc = [...ytStoryTimeline.scenes].reverse().find((s) => f >= s.from) ?? ytStoryTimeline.scenes[0];
  const C = SCENES[sc.id];
  const l = f - sc.from;
  const d = end(sc.id) - sc.from;
  const flash = interpolate(l, [0, 4], [0.25, 0], clamp);
  return (
    <AbsoluteFill style={{ background: P.paper, fontFamily: SANS, color: P.ink }}>
      <Backdrop />
      <AbsoluteFill style={{ opacity: interpolate(l, [0, 6], [0, 1], clamp), scale: "1.13", transformOrigin: "50% 18%" }}>
        <C f={f} l={l} d={d} />
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: `rgba(255,255,255,${flash})` }} />}
      <ChapterBar f={f} />
      <Captions f={f} top={1180} />
      <div style={{ position: "absolute", top: 1560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, fontFamily: SANS, fontWeight: 700, fontSize: 96, direction: "ltr" }}>
        <span style={{ color: P.ink }}>{mm(f)}</span>
        <span style={{ color: P.muted }}>/</span>
        <span style={{ color: P.muted }}>{mm(T)}</span>
      </div>
      <div style={{ position: "absolute", top: 1740, left: 80, right: 80, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.18)", direction: "ltr" }}>
        <div style={{ width: `${(f / T) * 100}%`, height: "100%", borderRadius: 7, background: P.ink2 }} />
        <div style={{ position: "absolute", left: `calc(${(f / T) * 100}% - 12px)`, top: -8, width: 24, height: 30, borderRadius: 6, background: "#fff" }} />
      </div>

      <Voices timeline={ytStoryTimeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={ytStoryTimeline} src="audio/ytstory/music/calm.mp3" />
      {ytStoryTimeline.scenes.slice(1).map((s) => (
        <Sfx key={s.id} name="whoosh" at={s.from} gain={0.5} />
      ))}
      <Sfx name="pop" at={2} />
      <Sfx name="thud" at={at("S01", "اثنعش")} />
      <Sfx name="sparkle" at={at("S02", "خمس")} />
      <Sfx name="impact" at={at("S03", "خرافة")} />
      <Sfx name="check" at={at("S04", "للأطفال")} />
      <Sfx name="thud" at={at("S04", "التعليقات")} gain={0.6} />
      <Sfx name="thud" at={at("S04", "والجرس")} gain={0.6} />
      <Sfx name="thud" at={at("S04", "وشاشة")} gain={0.6} />
      <Sfx name="ding" at={at("S05", "قانون")} />
      <Sfx name="glitch" at={at("S06", "ثانية")} />
      <Sfx name="pop" at={at("S07", "ابدأ")} />
      <Sfx name="check" at={at("S08", "قائمة")} />
      <Sfx name="pop" at={at("S09", "بطاقة")} />
      <Sfx name="swish" at={at("S10", "الخرافة")} />
      <Sfx name="check" at={at("S10", "يقلل")} />
      <Sfx name="check" at={at("S10", "الربح")} />
      <Sfx name="impact" at={at("S10", "الربح") + 10} />
      <Sfx name="riser" at={at("S12", "وتابع") - 16} />
      <Sfx name="pop" at={at("S12", "وتابع")} />
    </AbsoluteFill>
  );
};
export const YtStoryThumb: React.FC = () => <Cover />;
