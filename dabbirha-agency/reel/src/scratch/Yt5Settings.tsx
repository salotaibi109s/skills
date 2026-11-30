import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import data from "../data/yt5set-timeline.json";
import type { TimelineData } from "../lib/timing";
import { Cam, ShotPlayer, type ShotDef } from "./art";
import { ar, Captions, clamp, ease, jolt, makeStory, MusicBed, pop, RedVignette, SANS, Voices } from "./kit";
import { Board, chalk, Draw, K, Write } from "./YtSubs";

/** «٥ إعدادات يوتيوب… وحدة منها خرافة» — YouTube chalkboard template, icons + illustrations, voice: Nasser. */
export const yt5Timeline = data as TimelineData;
const { Sfx, SceneVoice, at, start } = makeStory(yt5Timeline, "audio/yt5set");
const T = yt5Timeline.durationInFrames;

// ------------------------------------------------------------ pieces
const Head: React.FC<{ f: number; t0: number; n: string; text: string; color?: string }> = ({ f, t0, n, text, color = K.yellow }) => {
  const p = pop(f, t0, 30, 220, 12);
  return (
    <div dir="rtl" style={{ position: "absolute", top: 540, left: 70, right: 70, display: "flex", alignItems: "center", gap: 24, scale: String(p), transformOrigin: "100% 50%" }}>
      <div style={{ width: 120, height: 120, borderRadius: 30, border: `6px solid ${color}`, display: "grid", placeItems: "center", ...chalk, fontSize: 80, color }}>{n}</div>
      <div style={{ ...chalk, fontSize: 76, color }}>{text}</div>
    </div>
  );
};

/** Chalk icon tile: emoji + label, optional cross-out. */
const Tile: React.FC<{ icon: string; label: string; p: number; x?: number; crossed?: number; ok?: number; w?: number }> = ({ icon, label, p, crossed = 0, ok = 0, w = 220 }) => (
  <div style={{ position: "relative", width: w, height: w + 50, border: `5px solid ${K.chalk}`, borderRadius: 30, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, scale: String(p), opacity: Math.min(1, p * 1.3) }}>
    <div style={{ fontSize: w * 0.42, filter: crossed > 0.5 ? "grayscale(1)" : undefined, opacity: crossed > 0.5 ? 0.5 : 1 }}>{icon}</div>
    <div dir="rtl" style={{ ...chalk, fontSize: w * 0.17 }}>
      {label}
    </div>
    {crossed > 0 && (
      <svg width={w} height={w + 50} style={{ position: "absolute", inset: 0 }}>
        <path d={`M 20 20 L ${w - 20} ${w + 30} M ${w - 20} 20 L 20 ${w + 30}`} stroke={K.red} strokeWidth={10} strokeLinecap="round" strokeDasharray={800} strokeDashoffset={800 * (1 - crossed)} />
      </svg>
    )}
    {ok > 0 && <div style={{ position: "absolute", top: -26, right: -26, width: 64, height: 64, borderRadius: 32, background: K.green, color: "#1E2B27", display: "grid", placeItems: "center", fontFamily: SANS, fontWeight: 700, fontSize: 42, scale: String(ok) }}>✓</div>}
  </div>
);

/** Chalk-drawn 16:9 video frame with a progress bar. */
const Frame169: React.FC<{ w: number; children?: React.ReactNode; prog?: number; hiFrom?: number }> = ({ w, children, prog = 0.3, hiFrom }) => {
  const h = (w * 9) / 16;
  return (
    <div style={{ position: "relative", width: w, height: h + 40 }}>
      <div style={{ position: "absolute", inset: `0 0 40px 0`, border: `6px solid ${K.chalk}`, borderRadius: 24, overflow: "hidden" }}>{children}</div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 8, height: 14, borderRadius: 7, background: "rgba(243,240,230,0.25)", direction: "ltr" }}>
        <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 7, background: K.red }} />
        {hiFrom !== undefined && <div style={{ position: "absolute", left: `${hiFrom * 100}%`, right: 0, top: -6, bottom: -6, borderRadius: 8, border: `4px solid ${K.yellow}` }} />}
      </div>
    </div>
  );
};

const Chip: React.FC<{ p: number; text: string; top: number; color?: string; rot?: number; size?: number }> = ({ p, text, top, color = K.yellow, rot = -2, size = 58 }) =>
  p > 0.01 ? (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div dir="rtl" style={{ padding: "10px 36px 20px", borderRadius: 28, border: `5px solid ${color}`, ...chalk, fontSize: size, color, scale: String(p), rotate: `${rot}deg`, background: "rgba(30,43,39,0.85)" }}>
        {text}
      </div>
    </div>
  ) : null;

/** The five setting cards (face down until revealed). */
const CARDS = [
  { icon: "👶", label: "الجمهور" },
  { icon: "📚", label: "القوائم" },
  { icon: "🔚", label: "النهاية" },
  { icon: "ℹ️", label: "البطاقات" },
  { icon: "🤖", label: "علامة AI" },
];

// ------------------------------------------------------------ shots
const shots: ShotDef[] = [
  // H01 — hook: a ~1M-view video says 5 settings change everything
  {
    at: 0,
    C: ({ l, d }) => {
      const f = l;
      const views = Math.round(interpolate(f, [2, at("H01", "مشاهدة")], [0, 939000], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }));
      const gears = [0, 1, 2, 3, 4].map((i) => pop(f, at("H01", "خمس") + i * 3, 30, 240, 11));
      const ch = pop(f, at("H01", "تتغير") - 2, 30, 240, 10);
      return (
        <Cam l={l} d={d} a={[540, 960, 1.15]} b={[540, 980, 1.0]}>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Frame169 w={820} prog={0.62}>
              <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(243,240,230,0.06)" }}>
                <div style={{ width: 150, height: 106, borderRadius: 28, background: K.red, display: "grid", placeItems: "center", fontSize: 70, color: "#fff" }}>▶</div>
              </div>
            </Frame169>
          </div>
          <div style={{ position: "absolute", top: 1080, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16, direction: "rtl" }}>
            <div style={{ ...chalk, fontSize: 84, color: K.yellow }}>{ar(views.toLocaleString("en-US"))}</div>
            <div style={{ ...chalk, fontSize: 60 }}>مشاهدة 👀</div>
          </div>
          <div style={{ position: "absolute", top: 1230, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
            {gears.map((g, i) => (
              <div key={i} style={{ fontSize: 96, scale: String(g), rotate: `${f * (i % 2 ? -4 : 4)}deg` }}>
                ⚙️
              </div>
            ))}
          </div>
          <Chip p={ch} text="٥ إعدادات = قناة جديدة؟" top={1410} color={K.pink} />
        </Cam>
      );
    },
  },
  // H02 — checked with official pages; one is a myth — guess
  {
    at: start("H02"),
    C: ({ l, d }) => {
      const f = start("H02") + l;
      const doc = pop(f, at("H02", "صفحات") - 2, 30, 220, 12);
      const myth = ease(f, at("H02", "خرافة") - 2, at("H02", "خرافة") + 6);
      const guess = pop(f, at("H02", "خمّن") - 2, 30, 240, 10);
      return (
        <Cam l={l} d={d} a={[540, 980, 1.08]} b={[540, 980, 1.0]}>
          <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(doc) }}>
            <div dir="rtl" style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 34px 22px", border: `5px solid ${K.blue}`, borderRadius: 26, ...chalk, fontSize: 52, color: K.blue }}>
              📄 صفحات يوتيوب الرسمية ✓
            </div>
          </div>
          <div style={{ position: "absolute", top: 780, left: 40, right: 40, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
            {CARDS.map((c, i) => {
              const p = pop(f, start("H02") + 4 + i * 4, 30, 220, 12);
              const shake = myth > 0 && myth < 1 ? Math.sin(f * 2 + i) * 6 * (1 - myth) : 0;
              return (
                <div key={i} style={{ width: 180, height: 250, borderRadius: 24, border: `5px solid ${K.chalk}`, display: "grid", placeItems: "center", ...chalk, fontSize: 110, color: K.yellow, scale: String(p), rotate: `${shake + (i - 2) * 3}deg`, background: "rgba(243,240,230,0.05)" }}>
                  ؟
                </div>
              );
            })}
          </div>
          <Chip p={myth > 0.05 ? pop(f, at("H02", "خرافة") - 2, 30, 240, 10) : 0} text="وحدة منها خرافة ❌" top={1110} color={K.red} rot={2} />
          <Chip p={guess} text="✋ وقف وخمّن… أي وحدة؟" top={1290} color={K.yellow} />
        </Cam>
      );
    },
  },
  // H03 — #1 audience: made for kids turns off 4 features
  {
    at: start("H03"),
    C: ({ l, d }) => {
      const f = start("H03") + l;
      const toggle = ease(f, at("H03", "مخصص") - 2, at("H03", "للأطفال") + 4);
      const items: [string, string, string][] = [
        ["💬", "التعليقات", "التعليقات"],
        ["🔔", "الجرس", "والجرس"],
        ["ℹ️", "البطاقات", "والبطاقات"],
        ["🔚", "شاشة النهاية", "وشاشات"],
      ];
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.06]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("H03") + 2} n="١" text="الجمهور 👶" />
          <div style={{ position: "absolute", top: 720, left: 90, right: 90, padding: "24px 34px", border: `5px solid ${K.chalk}`, borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "space-between", direction: "rtl" }}>
            <div style={{ ...chalk, fontSize: 52 }}>مخصص للأطفال؟</div>
            <div style={{ width: 150, height: 76, borderRadius: 38, background: toggle > 0.5 ? K.red : "rgba(243,240,230,0.25)", position: "relative", direction: "ltr" }}>
              <div style={{ position: "absolute", top: 8, left: 8 + 74 * toggle, width: 60, height: 60, borderRadius: 30, background: "#fff" }} />
            </div>
          </div>
          <div style={{ position: "absolute", top: 930, left: 50, right: 50, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
            {items.map(([ic, lb, cue]) => {
              const t = at("H03", cue);
              return <Tile key={lb} icon={ic} label={lb} w={220} p={pop(f, t - 6, 30, 220, 12)} crossed={ease(f, t, t + 8)} />;
            })}
          </div>
        </Cam>
      );
    },
  },
  // H04 — not a marketing choice
  {
    at: start("H04"),
    C: ({ l, d }) => {
      const f = start("H04") + l;
      const j = jolt(f, at("H04", "لعقوبات"));
      return (
        <AbsoluteFill style={{ translate: `${j.sx}px ${j.sy}px` }}>
          <Cam l={l} d={d} a={[540, 980, 1.1]} b={[540, 980, 1.0]}>
            <div style={{ position: "absolute", top: 600, left: 0, right: 0, display: "flex", justifyContent: "center", fontSize: 220, scale: String(pop(f, start("H04") + 2, 30, 200, 11)) }}>⚖️</div>
            <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
              <Write text="مو اختيار تسويقي" f={f} t0={at("H04", "اختيار") - 4} size={80} color={K.yellow} />
            </div>
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <Draw d="M 200 1010 Q 540 1040 880 1000" f={f} t0={at("H04", "تسويقي")} color={K.yellow} />
            </svg>
            <Chip p={pop(f, at("H04", "لازم") - 2, 30, 240, 11)} text="محتواك للأطفال؟ ← اختار «نعم» ✓" top={1080} color={K.green} rot={0} size={52} />
            <Chip p={pop(f, at("H04", "لعقوبات") - 2, 30, 260, 10)} text="⚠️ وإلا… عقوبات" top={1250} color={K.red} rot={-3} />
          </Cam>
          <RedVignette k={j.k * 0.5} />
        </AbsoluteFill>
      );
    },
  },
  // H05 — #2 playlists as a series
  {
    at: start("H05"),
    C: ({ l, d }) => {
      const f = start("H05") + l;
      const walk = ease(f, at("H05", "يخلص") - 4, at("H05", "بعده") + 10);
      const door = pop(f, at("H05", "يطلع") - 2, 30, 240, 11);
      const xs = [800, 540, 280];
      const vx = interpolate(walk, [0, 0.5, 1], [xs[0], xs[1], xs[2]]);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.06]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("H05") + 2} n="٢" text="قوائم التشغيل 📚" color={K.blue} />
          {xs.map((x, i) => (
            <div key={i} style={{ position: "absolute", top: 820, left: x - 110, scale: String(pop(f, at("H05", "رتّب") + i * 5, 30, 220, 12)) }}>
              <Frame169 w={220} prog={i === 0 ? 1 : i === 1 ? walk * 2 - 1 : 0}>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", ...chalk, fontSize: 60 }}>▶ {ar(i + 1)}</div>
              </Frame169>
            </div>
          ))}
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <Draw d="M 680 890 L 660 890 M 672 876 L 656 890 L 672 904" f={f} t0={at("H05", "كسلسلة")} w={8} len={200} />
            <Draw d="M 420 890 L 400 890 M 412 876 L 396 890 L 412 904" f={f} t0={at("H05", "كسلسلة") + 6} w={8} len={200} />
          </svg>
          <div style={{ position: "absolute", top: 1010, left: vx - 45, fontSize: 90 }}>🧍</div>
          <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, direction: "rtl", scale: String(door) }}>
            <div style={{ ...chalk, fontSize: 60, color: K.green }}>✓ يكمل</div>
            <div style={{ ...chalk, fontSize: 60, color: K.red }}>✗ يطلع 🚪</div>
          </div>
        </Cam>
      );
    },
  },
  // H06 — #3 end screen
  {
    at: start("H06"),
    C: ({ l, d }) => {
      const f = start("H06") + l;
      const hi = ease(f, at("H06", "آخر") - 2, at("H06", "ثانية") + 4);
      const el = pop(f, at("H06", "توديه") - 2, 30, 220, 12);
      const x = pop(f, at("H06", "اشتراك") - 2, 30, 240, 11);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.08]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("H06") + 2} n="٣" text="شاشة النهاية 🔚" color={K.pink} />
          <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Frame169 w={880} prog={interpolate(hi, [0, 1], [0.6, 0.94])} hiFrom={hi > 0.1 ? 0.86 : undefined}>
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.25)" }} />
              <div style={{ position: "absolute", top: 60, right: 60, width: 330, height: 200, borderRadius: 18, border: `5px solid ${K.green}`, display: "grid", placeItems: "center", ...chalk, fontSize: 44, color: K.green, scale: String(el) }}>
                📚 قائمة تشغيل
              </div>
              <div style={{ position: "absolute", top: 80, left: 80, width: 160, height: 160, borderRadius: 80, border: `5px solid ${K.chalk}`, display: "grid", placeItems: "center", ...chalk, fontSize: 36, scale: String(el) }}>
                اشترك
              </div>
            </Frame169>
          </div>
          <div style={{ position: "absolute", top: 1270, left: 0, right: 0, display: "flex", justifyContent: "center", direction: "rtl" }}>
            <Write text="آخر ٥–٢٠ ثانية ⏱️" f={f} t0={at("H06", "خمس") - 2} size={64} color={K.yellow} />
          </div>
          <Chip p={x} text="اشتراك بس ✗ · قائمة تشغيل ✓" top={1400} color={K.green} rot={0} size={52} />
        </Cam>
      );
    },
  },
  // H07 — #4 cards
  {
    at: start("H07"),
    C: ({ l, d }) => {
      const f = start("H07") + l;
      const card = pop(f, at("H07", "بطاقة") - 2, 30, 240, 10);
      const talk = pop(f, at("H07", "طاري") - 2, 30, 220, 12);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.05]} b={[560, 960, 1.1]}>
          <Head f={f} t0={start("H07") + 2} n="٤" text="البطاقات ℹ️" color={K.blue} />
          <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Frame169 w={880} prog={0.4}>
              <div style={{ position: "absolute", left: 120, bottom: 20, fontSize: 200 }}>🗣️</div>
              <div dir="rtl" style={{ position: "absolute", left: 360, top: 170, padding: "10px 26px 18px", borderRadius: 24, background: "rgba(243,240,230,0.15)", ...chalk, fontSize: 44, scale: String(talk) }}>
                «شفتوا الفيديو اللي قبل…»
              </div>
              <div dir="rtl" style={{ position: "absolute", top: 24, right: 24, padding: "8px 20px 14px", borderRadius: 16, background: K.blue, color: "#1E2B27", fontFamily: SANS, fontWeight: 700, fontSize: 36, scale: String(card), transformOrigin: "100% 0%" }}>
                ⓘ الفيديو اللي قبل ▶
              </div>
            </Frame169>
          </div>
          <Chip p={pop(f, at("H07", "بزاوية") - 2, 30, 240, 11)} text="نفس اللحظة… بزاوية الفيديو ↗" top={1300} color={K.blue} rot={0} size={52} />
        </Cam>
      );
    },
  },
  // H08 — #5 the myth: AI label
  {
    at: start("H08"),
    C: ({ l, d }) => {
      const f = start("H08") + l;
      const flip = ease(f, at("H08", "الخرافة") - 4, at("H08", "علامة") + 6);
      const rumor = pop(f, at("H08", "يقولون") - 2, 30, 220, 11);
      return (
        <Cam l={l} d={d} a={[540, 1000, 1.15]} b={[540, 1000, 1.0]}>
          <Head f={f} t0={start("H08") + 2} n="٥" text="الخرافة 🧐" color={K.red} />
          <div style={{ position: "absolute", top: 720, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ width: 380, height: 470, borderRadius: 34, border: `6px solid ${flip > 0.5 ? K.red : K.chalk}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: `${Math.abs(Math.cos(flip * Math.PI)) * 0.999 + 0.001} 1` }}>
              {flip > 0.5 ? (
                <>
                  <div style={{ fontSize: 170 }}>🤖</div>
                  <div dir="rtl" style={{ ...chalk, fontSize: 50 }}>
                    علامة الذكاء الاصطناعي
                  </div>
                </>
              ) : (
                <div style={{ ...chalk, fontSize: 200, color: K.yellow }}>؟</div>
              )}
            </div>
          </div>
          <Chip p={rumor} text="«تنزّل مشاهداتك 📉»" top={1260} color={K.pink} rot={-3} size={62} />
        </Cam>
      );
    },
  },
  // H09 — what YouTube actually says
  {
    at: start("H09"),
    C: ({ l, d }) => {
      const f = start("H09") + l;
      const doc = pop(f, at("H09", "يوتيوب") - 2, 30, 200, 12);
      const s1 = pop(f, at("H09", "يقلل") - 2, 30, 240, 11);
      const s2 = pop(f, at("H09", "الربح") - 2, 30, 240, 11);
      const myth = pop(f, at("H09", "الربح") + 8, 30, 260, 10);
      const real = pop(f, at("H09", "يبان") - 2, 30, 220, 11);
      return (
        <Cam l={l} d={d} a={[540, 980, 1.08]} b={[540, 1000, 1.0]}>
          <div style={{ position: "absolute", top: 560, left: 110, right: 110, padding: "30px 40px", border: `6px solid ${K.blue}`, borderRadius: 30, scale: String(doc), background: "rgba(143,211,244,0.08)" }}>
            <div dir="rtl" style={{ ...chalk, fontSize: 46, color: K.blue, marginBottom: 20 }}>
              📄 مساعدة يوتيوب الرسمية
            </div>
            <div dir="rtl" style={{ ...chalk, fontSize: 56, color: K.green, scale: String(s1), transformOrigin: "100% 50%" }}>
              ✓ ما يقلل جمهورك
            </div>
            <div dir="rtl" style={{ ...chalk, fontSize: 56, color: K.green, marginTop: 14, scale: String(s2), transformOrigin: "100% 50%" }}>
              ✓ ما يأثر على الربح
            </div>
          </div>
          <div style={{ position: "absolute", top: 1040, left: 0, right: 0, display: "flex", justifyContent: "center", scale: String(myth), rotate: "-8deg" }}>
            <div dir="rtl" style={{ padding: "8px 40px 18px", border: `8px solid ${K.red}`, borderRadius: 20, ...chalk, fontSize: 90, color: K.red }}>
              خرافة ❌
            </div>
          </div>
          <Chip p={real} text="علّم بس إذا المحتوى يبان حقيقي 🎬" top={1290} color={K.yellow} rot={0} size={52} />
        </Cam>
      );
    },
  },
  // H10 — engagement + Dabbirha end card
  {
    at: start("H10"),
    C: ({ l, d }) => {
      const f = start("H10") + l;
      const endAt = at("H10", "ولو") - 2;
      if (f < endAt) {
        return (
          <Cam l={l} d={d} a={[540, 980, 1.08]} b={[540, 980, 1.0]}>
            <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, direction: "rtl" }}>
              {["٠", "١", "٢", "٣"].map((n, i) => (
                <div key={n} style={{ width: 170, height: 170, borderRadius: 36, border: `5px solid ${K.chalk}`, display: "grid", placeItems: "center", ...chalk, fontSize: 100, color: K.yellow, scale: String(pop(f, start("H10") + 2 + i * 4, 30, 220, 12)) }}>
                  {n}
                </div>
              ))}
            </div>
            <Chip p={pop(f, at("H10", "تحت") - 2, 30, 240, 11)} text="💬 قل لي تحت" top={940} color={K.blue} rot={0} />
          </Cam>
        );
      }
      const e = f - endAt;
      const logo = pop(e, 2, 30, 160, 12);
      const btn = pop(f, at("H10", "تابع") - 2, 30, 240, 11);
      return (
        <AbsoluteFill>
          {Array.from({ length: 26 }).map((_, i) => {
            const a = random(`hc${i}`) * Math.PI * 2;
            const v = 6 + random(`hv${i}`) * 12;
            const dd = v * e * Math.exp(-e / 36);
            const c = [K.yellow, K.chalk, K.blue, K.pink][i % 4];
            return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(a) * dd - 6, top: 860 + Math.sin(a) * dd - 6 + e * 1.2, width: 12, height: 12, borderRadius: 3, background: c, rotate: `${e * 9 + i * 40}deg`, opacity: interpolate(e, [0, 40, 70], [1, 1, 0], clamp) }} />;
          })}
          <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            <div style={{ width: 430, height: 430, borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", scale: String(logo), boxShadow: "0 30px 80px rgba(0,0,0,0.45)" }}>
              <Img src={staticFile("brand/logo-color.png")} style={{ width: 360 }} />
            </div>
            <div dir="rtl" style={{ ...chalk, fontSize: 68, opacity: logo }}>
              دبّرها… وقناتك تكبر 📈
            </div>
            <div dir="rtl" style={{ padding: "14px 70px 26px", borderRadius: 60, background: "#FE2C55", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 68, scale: String(btn * (1 + 0.04 * Math.sin(f / 5))), opacity: Math.min(1, btn * 1.4), boxShadow: "0 18px 50px rgba(254,44,85,0.45)" }}>
              + تابع دبّرها
            </div>
          </div>
        </AbsoluteFill>
      );
    },
  },
];

/** Five-dot tracker (١…٥) shown while the settings are being covered. */
const Tracker: React.FC<{ f: number }> = ({ f }) => {
  const ids = ["H03", "H05", "H06", "H07", "H08"];
  if (f < start("H03") - 4 || f >= start("H10")) return null;
  let cur = 0;
  ids.forEach((id, i) => {
    if (f >= start(id)) cur = i;
  });
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, direction: "rtl" }}>
      {CARDS.map((c, i) => (
        <div key={i} style={{ width: 70, height: 70, borderRadius: 18, border: `4px solid ${i === cur ? K.yellow : "rgba(243,240,230,0.4)"}`, display: "grid", placeItems: "center", fontSize: 38, background: i < cur ? "rgba(155,227,143,0.25)" : "transparent", scale: i === cur ? "1.15" : "1" }}>
          {i < cur || i === cur ? c.icon : "؟"}
        </div>
      ))}
    </div>
  );
};

const Cover: React.FC = () => (
  <AbsoluteFill>
    <Board f={0} />
    <div dir="rtl" style={{ position: "absolute", top: 260, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ display: "inline-block", padding: "6px 34px 16px", borderRadius: 26, border: `5px solid ${K.red}`, ...chalk, fontSize: 60, color: K.red, marginBottom: 20 }}>▶ يوتيوب</div>
      <div style={{ ...chalk, fontSize: 120, lineHeight: 1.2 }}>٥ إعدادات</div>
      <div style={{ ...chalk, fontSize: 92, color: K.yellow, lineHeight: 1.25 }}>تغيّر قناتك؟</div>
      <div style={{ display: "inline-block", marginTop: 40, padding: "10px 44px 22px", border: `8px solid ${K.red}`, borderRadius: 24, ...chalk, fontSize: 90, color: K.red, rotate: "-6deg" }}>وحدة منها خرافة ❌</div>
    </div>
    <div style={{ position: "absolute", top: 1180, left: 40, right: 40, display: "flex", justifyContent: "space-between", direction: "rtl" }}>
      {CARDS.map((c, i) => (
        <div key={i} style={{ width: 180, height: 240, borderRadius: 24, border: `5px solid ${i === 4 ? K.red : K.chalk}`, display: "grid", placeItems: "center", fontSize: 100, rotate: `${(i - 2) * 4}deg` }}>
          {i === 4 ? "❓" : c.icon}
        </div>
      ))}
    </div>
  </AbsoluteFill>
);

// ------------------------------------------------------------ main
export const Yt5Settings: React.FC = () => {
  const f = useCurrentFrame();
  if (f === 0) return <Cover />;
  return (
    <AbsoluteFill style={{ background: K.board }}>
      <Board f={f} />
      <ShotPlayer f={f} shots={shots} total={T} />
      <Tracker f={f} />
      <Captions timeline={yt5Timeline} top={250} />
      <Voices timeline={yt5Timeline} SceneVoice={SceneVoice} />
      <MusicBed timeline={yt5Timeline} src="audio/yt5set/music/calm.mp3" />
      {shots.slice(1).map((s, i) => (
        <Sfx key={i} name="whoosh" at={s.at - 2} gain={0.5} />
      ))}
      <Sfx name="tick" at={2} />
      <Sfx name="level" at={at("H01", "مشاهدة")} />
      <Sfx name="pop" at={at("H01", "خمس")} />
      <Sfx name="impact" at={at("H02", "خرافة")} />
      <Sfx name="ding" at={at("H02", "خمّن")} />
      <Sfx name="check" at={at("H03", "للأطفال")} />
      <Sfx name="thud" at={at("H03", "التعليقات")} gain={0.6} />
      <Sfx name="thud" at={at("H03", "والجرس")} gain={0.6} />
      <Sfx name="thud" at={at("H03", "والبطاقات")} gain={0.6} />
      <Sfx name="thud" at={at("H03", "وشاشات")} gain={0.6} />
      <Sfx name="glitch" at={at("H04", "لعقوبات")} />
      <Sfx name="pop" at={at("H05", "رتّب")} />
      <Sfx name="ding" at={at("H06", "توديه")} />
      <Sfx name="pop" at={at("H07", "بطاقة")} />
      <Sfx name="swish" at={at("H08", "الخرافة")} />
      <Sfx name="check" at={at("H09", "يقلل")} />
      <Sfx name="check" at={at("H09", "الربح")} />
      <Sfx name="impact" at={at("H09", "الربح") + 8} />
      <Sfx name="riser" at={at("H10", "ولو") - 12} />
      <Sfx name="pop" at={at("H10", "تابع")} />
    </AbsoluteFill>
  );
};
export const Yt5SettingsThumb: React.FC = () => <Cover />;
