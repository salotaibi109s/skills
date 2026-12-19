import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import data from "../data/phoneyears-timeline.json";
import type { TimelineData } from "../lib/timing";
import { clamp, makeStory, SANS, Voices } from "./kit";

/** «جوالك ياخذ من عمرك أكثر من وظيفتك» — v3, documentary collage: AI photos (Halai, Seedream 5.5) cut out on paper,
 * Ken Burns moves, magazine stamps, marker strokes and sticky notes. Same voice (Abdulrahman), score and timeline as v2. */
const TL = data as TimelineData;
const { Sfx, SceneVoice, at, start } = makeStory(TL, "audio/phoneyears");
const T = TL.durationInFrames;

const P = { paper: "#ECE5D8", paper2: "#E2D9C8", ink: "#151515", ink2: "#5B554C", orange: "#F26B1D", blue: "#2F6FE0", green: "#169C5E", red: "#D63A2A", yellow: "#F7D958", white: "#FBF8F2" };
const smooth = (x: number) => x * x * (3 - 2 * x);
const ease = (f: number, a: number, b: number) => smooth(interpolate(f, [a, b], [0, 1], clamp));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sp = (f: number, a: number, stiff = 170, damp = 14) => spring({ frame: f - a, fps: 30, config: { stiffness: stiff, damping: damp, mass: 0.8 } });
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => AR[Number(d)]).replace(/\./g, "٫").replace(/,/g, "٬");
const fmt = (n: number) => ar(Math.round(n).toLocaleString("en-US"));
const img = (n: string) => staticFile(`phoneyears/${n}.jpg`);

const K = {
  drop: at("H", "وظيفتك") - 2,
  c1: start("S1"),
  five: at("S1", "خمس"),
  count: at("S1", "ألف"),
  yearWord: at("S1", "بالسنة"),
  c2: at("S1", "يعني") - 6,
  six: at("S1", "ستة"),
  seventy: at("S1", "وسبعين"),
  day: at("S1", "يوم", 1),
  night: at("S1", "ليل"),
  c3: start("S2"),
  age15: at("S2", "خمسطعش"),
  out: at("S2", "تطلع"),
  twelve: at("S2", "اثنعش"),
  half: at("S2", "ونص"),
  job: at("S2", "والوظيفة"),
  eight: at("S2", "ثمان"),
  days5: at("S2", "أيام"),
  y35: at("S2", "وثلاثين"),
  work: at("S2", "ثمان", 1),
  c4: start("S3"),
  open: at("S3", "افتح"),
  avg: at("S3", "معدلك"),
  mul: at("S3", "واضربه"),
  two5: at("S3", "اثنين"),
  ex: at("S3", "هذا"),
  c5: start("S4"),
  every: at("S4", "كل"),
  two: at("S4", "سنتين"),
  twoHalf: at("S4", "ونص"),
  life: at("S4", "عمرك"),
  c6: start("E"),
};
const BARS = K.work + 22;

// ---------------------------------------------------------------- paper + finishing
const Paper: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${P.paper} 0%, ${P.paper2} 100%)` }}>
    <AbsoluteFill
      style={{
        opacity: 0.35,
        mixBlendMode: "multiply",
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.4 0 0 0 0 0.33 0 0 0 0.55 0'/></filter><rect width='400' height='400' filter='url(%23n)'/></svg>")`,
      }}
    />
    {/* faint print grid */}
    <AbsoluteFill style={{ opacity: 0.1, backgroundImage: `linear-gradient(${P.ink2} 1px, transparent 1px), linear-gradient(90deg, ${P.ink2} 1px, transparent 1px)`, backgroundSize: "60px 60px", backgroundPosition: `${(f * 0.2) % 60}px 0px` }} />
  </AbsoluteFill>
);
const Finish: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,25,10,0.38) 100%)" }} />
    <AbsoluteFill
      style={{
        opacity: 0.12,
        mixBlendMode: "multiply",
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2' seed='${f % 7}'/></filter><rect width='240' height='240' filter='url(%23n)'/></svg>")`,
      }}
    />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- photo card
const Tape: React.FC<{ x: number; y: number; r: number; w?: number }> = ({ x, y, r, w = 150 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 22, width: w, height: 44, background: "rgba(236,224,196,0.82)", transform: `rotate(${r}deg)`, boxShadow: "0 2px 6px rgba(0,0,0,0.15)", clipPath: "polygon(2% 0, 98% 4%, 100% 96%, 0 100%)" }} />
);

type CardProps = {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  zoom?: number; // Ken Burns scale
  pan?: [number, number]; // Ken Burns translate in % of the photo
  border?: number;
  tape?: boolean;
  shadow?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode; // overlays in photo coordinates (cover-fit 768x1360 scaled to card)
};
const Card: React.FC<CardProps> = ({ src, x, y, w, h, rot, zoom = 1, pan = [0, 0], border = 16, tape = true, shadow = 1, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, background: P.white, padding: border, boxShadow: `0 ${24 * shadow}px ${60 * shadow}px rgba(30,20,10,${0.35 * shadow}), 0 2px 4px rgba(0,0,0,0.2)`, ...style }}>
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#111" }}>
      <PhotoLayer src={src} w={w - border * 2} h={h - border * 2} zoom={zoom} pan={pan}>
        {children}
      </PhotoLayer>
    </div>
    {tape && (
      <>
        <Tape x={w * 0.2} y={0} r={-8} />
        <Tape x={w * 0.82} y={0} r={6} />
      </>
    )}
  </div>
);

/** Cover-fits the 768x1360 photo into the box; children are positioned in photo pixels. */
const PhotoLayer: React.FC<{ src: string; w: number; h: number; zoom: number; pan: [number, number]; children?: React.ReactNode }> = ({ src, w, h, zoom, pan, children }) => {
  const s = Math.max(w / 768, h / 1360);
  const iw = 768 * s;
  const ih = 1360 * s;
  return (
    <div style={{ position: "absolute", left: (w - iw) / 2, top: (h - ih) / 2, width: iw, height: ih, transform: `scale(${zoom}) translate(${pan[0]}%, ${pan[1]}%)`, transformOrigin: "50% 45%" }}>
      <Img src={src} style={{ width: "100%", height: "100%", display: "block" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 768, height: 1360, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- type + marker
const Stamp: React.FC<{ f: number; a: number; out?: number; top: number; children: React.ReactNode; size?: number; color?: string; bg?: string; rot?: number; left?: number; right?: number; align?: "center" | "right" | "left" }> = ({ f, a, out, top, children, size = 80, color = P.ink, bg, rot = -2, left = 40, right = 40, align = "center" }) => {
  if (f < a - 1) return null;
  const k = sp(f, a, 260, 13);
  const o = out ? 1 - ease(f, out, out + 7) : 1;
  if (o <= 0) return null;
  return (
    <div dir="rtl" style={{ position: "absolute", top, left, right, display: "flex", justifyContent: align === "center" ? "center" : align === "right" ? "flex-start" : "flex-end", opacity: Math.min(1, k * 2) * o }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: size, color, lineHeight: 1.2, padding: bg ? `${size * 0.06}px ${size * 0.28}px ${size * 0.16}px` : 0, background: bg, transform: `rotate(${rot}deg) scale(${lerp(1.5, 1, Math.min(1, k))})`, boxShadow: bg ? "0 10px 24px rgba(0,0,0,0.18)" : undefined, textShadow: bg ? undefined : `0 2px 0 ${P.paper}` }}>{children}</div>
    </div>
  );
};

/** Animated marker stroke. */
const Marker: React.FC<{ f: number; a: number; dur?: number; d: string; color?: string; width?: number; w?: number; h?: number; style?: React.CSSProperties; out?: number }> = ({ f, a, dur = 12, d, color = P.red, width = 10, w = 1080, h = 1920, style, out }) => {
  if (f < a) return null;
  const k = ease(f, a, a + dur);
  const o = out ? 1 - ease(f, out, out + 6) : 1;
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: o, ...style }}>
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: "url(#rough)" }} />
    </svg>
  );
};
const RoughDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="rough">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="3" />
      <feDisplacementMap in="SourceGraphic" scale="5" />
    </filter>
  </svg>
);

const Sticky: React.FC<{ f: number; a: number; x: number; y: number; rot: number; children: React.ReactNode; color?: string; w?: number; out?: number }> = ({ f, a, x, y, rot, children, color = P.yellow, w = 290, out }) => {
  if (f < a) return null;
  const k = sp(f, a, 220, 13);
  const o = out ? 1 - ease(f, out, out + 7) : 1;
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, width: w, padding: "22px 20px 28px", background: color, transform: `rotate(${rot + (1 - k) * 20}deg) scale(${k})`, opacity: o, boxShadow: "0 14px 26px rgba(0,0,0,0.22)", fontFamily: SANS, fontWeight: 700, color: P.ink, textAlign: "center" }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- perspective (screen-time UI onto the phone in hand.jpg)
const homography = (w: number, h: number, q: [number, number][]) => {
  // maps unit rect (0,0)-(w,h) to quad q (TL, TR, BR, BL); returns CSS matrix3d
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + hh * x3;
  const c = x0;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + hh * y3;
  const ff = y0;
  // scale from unit to w,h
  const A = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, c, ff, 0, 1];
  return `matrix3d(${A.join(",")})`;
};
const SCREEN_Q: [number, number][] = [
  [292, 304],
  [596, 334],
  [544, 1046],
  [178, 1058],
];
const ScreenUI: React.FC<{ f: number }> = ({ f }) => {
  const k = ease(f, K.open - 4, K.open + 8);
  const bars = [4.2, 5.6, 3.8, 6.1, 5.0, 4.4, 5.9];
  const hl = ease(f, K.avg - 2, K.avg + 12);
  return (
    <div dir="rtl" style={{ position: "absolute", left: 0, top: 0, width: 400, height: 860, transformOrigin: "0 0", transform: homography(400, 860, SCREEN_Q), opacity: k, background: "#0b0d12", borderRadius: 26, fontFamily: SANS, padding: "48px 26px", boxSizing: "border-box", boxShadow: "0 0 40px rgba(255,140,60,0.25) inset" }}>
      <div style={{ fontSize: 20, color: "#8a8f9c", fontWeight: 600 }}>الإعدادات</div>
      <div style={{ fontSize: 34, color: "#f4f1ec", fontWeight: 700, marginTop: 4 }}>مدة استخدام الجهاز</div>
      <div style={{ position: "relative", marginTop: 28, padding: "16px 18px", borderRadius: 18, background: "#171a22" }}>
        <div style={{ fontSize: 20, color: "#8a8f9c", fontWeight: 600 }}>المعدل اليومي</div>
        <div style={{ fontSize: 52, color: P.orange, fontWeight: 700 }}>٥ س ٠ د</div>
        {hl > 0 && (
          <svg width={360} height={170} style={{ position: "absolute", left: -12, top: -14, overflow: "visible" }}>
            <path d="M330 40 C 300 0, 60 -4, 20 50 C -10 110, 60 160, 200 158 C 320 156, 370 110, 340 50 C 330 30, 300 18, 270 16" fill="none" stroke={P.red} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - hl} />
          </svg>
        )}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 230, marginTop: 34 }}>
        {bars.map((b, i) => {
          const g = ease(f, K.open + 8 + i * 3, K.open + 26 + i * 3);
          return <div key={i} style={{ flex: 1, height: (b / 6.5) * 220 * g, borderRadius: 8, background: `linear-gradient(180deg, #FFB066, ${P.orange})` }} />;
        })}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- icons (doodles)
const DOODLE: Record<string, string> = {
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
  phone: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M11 18h2",
  work: "M3 8h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3 M3 13h18",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2",
  cal: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
};
const Doodle: React.FC<{ f: number; a: number; name: string; x: number; y: number; size?: number; color?: string; rot?: number; out?: number }> = ({ f, a, name, x, y, size = 90, color = P.ink, rot = 0, out }) => {
  if (f < a) return null;
  const k = ease(f, a, a + 12);
  const o = out ? 1 - ease(f, out, out + 6) : 1;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `rotate(${rot}deg)`, overflow: "visible", opacity: o }}>
      <path d={DOODLE[name]} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{ filter: "url(#rough)" }} />
    </svg>
  );
};

// ---------------------------------------------------------------- scenes
const enterFrom = (f: number, a: number, dx: number, dy: number, r0: number) => {
  const k = sp(f, a, 150, 15);
  return { dx: dx * (1 - k), dy: dy * (1 - k), dr: r0 * (1 - k), k };
};
const exitTo = (f: number, a: number, dx: number, dy: number, r1: number) => {
  const k = ease(f, a, a + 12);
  return { dx: dx * k * k, dy: dy * k * k, dr: r1 * k };
};

const Hook: React.FC<{ f: number }> = ({ f }) => {
  if (f >= K.c1 + 4) return null;
  const e = enterFrom(f, -6, 0, -1400, -14);
  const x = exitTo(f, K.c1 - 12, -1300, 200, -20);
  const tilt = sp(f, K.drop, 130, 9);
  const o = enterFrom(f, K.drop - 1, 900, 600, 30);
  return (
    <>
      <Card src={img("hook")} x={70 + e.dx + x.dx} y={250 + e.dy + x.dy + tilt * 70} w={940} h={1200} rot={-2 + e.dr + x.dr - tilt * 4} zoom={lerp(1.04, 1.2, ease(f, 0, K.c1))} pan={[0, lerp(0, -3, ease(f, 0, K.c1))]} />
      {f >= K.drop - 1 && <Card src={img("office")} x={60 + o.dx + x.dx} y={1060 + o.dy + x.dy - tilt * 60} w={420} h={560} rot={7 + o.dr + x.dr + tilt * 4} zoom={1.1} />}
      <Stamp f={f} a={4} out={K.c1 - 14} top={90} size={110} color={P.white} bg={P.orange} rot={-3}>
        جوالك
      </Stamp>
      <Stamp f={f} a={at("H", "عمرك") - 2} out={K.drop - 4} top={1500} size={64} color={P.ink} bg={P.white} rot={2}>
        ياخذ من عمرك…
      </Stamp>
      <Stamp f={f} a={K.drop + 1} out={K.c1 - 14} top={1460} size={84} color={P.white} bg={P.blue} rot={3} left={480} right={40}>
        &gt; وظيفتك؟
      </Stamp>
      <Stamp f={f} a={at("H", "حسبة") - 3} out={K.c1 - 14} top={215} size={56} color={P.red} rot={-4}>
        مو مبالغة… حسبة ✍️
      </Stamp>
    </>
  );
};

const ClockScene: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c1 - 14 || f >= K.c2 + 14) return null;
  const e = enterFrom(f, K.c1 - 12, 1300, -200, 18);
  const x = exitTo(f, K.c2 - 6, -1300, 0, -16);
  const arc = ease(f, K.five, K.five + 26) * (5 / 12);
  const cx = 364;
  const cy = 646;
  const R = 230;
  const A = arc * Math.PI * 2;
  const wedge = `M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${A > Math.PI ? 1 : 0} 1 ${cx + R * Math.sin(A)} ${cy - R * Math.cos(A)} Z`;
  const zoom = lerp(1.05, 1.32, ease(f, K.c1, K.count));
  return (
    <>
      <Card src={img("clock")} x={50 + e.dx + x.dx} y={150 + e.dy + x.dy} w={980} h={1300} rot={1.5 + e.dr + x.dr} zoom={zoom} pan={[0, 2]}>
        {arc > 0.001 && (
          <svg width={768} height={1360} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d={wedge} fill={P.orange} opacity={0.62} style={{ mixBlendMode: "multiply" }} />
            <path d={wedge} fill="none" stroke={P.orange} strokeWidth={6} />
          </svg>
        )}
      </Card>
      <Stamp f={f} a={K.five - 2} out={K.c2 - 8} top={70} size={96} color={P.white} bg={P.orange} rot={-2}>
        ٥ ساعات يومياً
      </Stamp>
      {f >= K.count - 6 && f < K.c2 + 2 && (
        <div dir="rtl" style={{ position: "absolute", left: 60, right: 60, top: 1330 + (1 - sp(f, K.count - 6, 200, 14)) * 500, transform: `rotate(-2deg)`, background: P.white, padding: "10px 0 26px", textAlign: "center", fontFamily: SANS, boxShadow: "0 18px 40px rgba(0,0,0,0.25)", opacity: 1 - ease(f, K.c2 - 6, K.c2) }}>
          <div style={{ fontSize: 170, fontWeight: 700, color: P.ink, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{fmt(interpolate(f, [K.count - 6, K.yearWord], [0, 1825], clamp))}</div>
          <div style={{ fontSize: 52, fontWeight: 600, color: P.ink2 }}>ساعة سنوياً</div>
        </div>
      )}
    </>
  );
};

const CalendarScene: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c2 - 14 || f >= K.c3 + 14) return null;
  const e = enterFrom(f, K.c2 - 10, 1300, 300, 20);
  const x = exitTo(f, K.c3 - 12, 0, 1900, 12);
  const b = enterFrom(f, K.night - 4, 900, 500, 25);
  return (
    <>
      <Card src={img("calendar")} x={60 + e.dx + x.dx} y={300 + e.dy + x.dy} w={960} h={1240} rot={-2.5 + e.dr + x.dr} zoom={lerp(1.08, 1.28, ease(f, K.c2, K.c3))} pan={[lerp(2, -2, ease(f, K.c2, K.c3)), 2]} />
      <Stamp f={f} a={K.seventy - 2} out={K.c3 - 12} top={60} size={150} color={P.white} bg={P.orange} rot={-3}>
        ٧٦ يوماً
      </Stamp>
      <Stamp f={f} a={K.day + 2} out={K.c3 - 12} top={290} size={54} color={P.ink} bg={P.white} rot={2}>
        من عمرك… كل سنة
      </Stamp>
      {f >= K.night - 4 && <Card src={img("bed")} x={520 + b.dx + x.dx} y={1060 + b.dy + x.dy} w={440} h={560} rot={6 + b.dr + x.dr} zoom={1.15} pan={[0, 3]} />}
      <Doodle f={f} a={K.night} name="moon" x={470} y={1120} size={110} color={P.ink} rot={-10} out={K.c3 - 12} />
      <Doodle f={f} a={K.night + 6} name="sun" x={130} y={1250} size={110} color={P.orange} out={K.c3 - 12} />
      <Stamp f={f} a={K.night + 2} out={K.c3 - 12} top={1380} size={60} color={P.red} rot={-6} left={40} right={560}>
        ليل ونهار
      </Stamp>
    </>
  );
};

// life chart on paper
const G = { cols: 6, cell: 96, gap: 14, x0: 0, y0: 380, W: 0 };
G.W = G.cols * (G.cell + G.gap) - G.gap;
G.x0 = 540 - G.W / 2;
const LifeScene: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c3 - 6 || f >= K.c4 + 12) return null;
  const orange = interpolate(f, [K.out, K.half + 6], [0, 12.5], clamp);
  const blue = interpolate(f, [K.work - 1, K.work + 8], [0, 8.33], clamp);
  const bars = ease(f, BARS, BARS + 24);
  const x = exitTo(f, K.c4 - 10, -1300, 0, -10);
  const bw = 180;
  const bh = 62;
  const baseY = 1540;
  return (
    <div style={{ position: "absolute", inset: 0, transform: `translate(${x.dx}px, 0) rotate(${x.dr}deg)` }}>
      {Array.from({ length: 60 }).map((_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const gx = G.x0 + G.W - G.cell - col * (G.cell + G.gap);
        const gy = G.y0 + row * (G.cell + G.gap);
        const isO = i < 13;
        const bi = 59 - i;
        const isB = bi < 9;
        const oF = Math.max(0, Math.min(1, orange - i));
        const bF = Math.max(0, Math.min(1, blue - bi));
        const appear = ease(f, K.c3 - 4 + i * 0.35, K.c3 + 6 + i * 0.35);
        let tx = gx;
        let ty = gy;
        let w = G.cell;
        let h = G.cell;
        let op = appear;
        if (bars > 0) {
          const idx = isO ? i : bi;
          const bx = isO ? 540 + 50 : 540 - 50 - bw;
          const byy = baseY - (idx + 1) * (bh + 8);
          const kk = isO || isB ? ease(f, BARS + idx * 0.8, BARS + 16 + idx * 0.8) : 0;
          if (isO || isB) {
            tx = lerp(gx, bx, kk);
            ty = lerp(gy, byy, kk);
            w = lerp(G.cell, bw, kk);
            h = lerp(G.cell, bh, kk);
          } else op *= 1 - bars;
        }
        const jitter = (random(`j${i}`) - 0.5) * 3;
        return (
          <div key={i} style={{ position: "absolute", left: tx, top: ty, width: w, height: h, border: `3px solid ${P.ink}`, borderRadius: 6, opacity: op, transform: `rotate(${jitter}deg)`, overflow: "hidden", background: "rgba(255,255,255,0.35)" }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: `${oF * 100}%`, background: P.orange, mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${bF * 100}%`, background: P.blue, mixBlendMode: "multiply" }} />
          </div>
        );
      })}
      <Stamp f={f} a={K.age15 - 2} out={K.twelve - 6} top={250} size={52} color={P.ink} rot={-1}>
        من عمر ١٥ ← لين ٧٥
      </Stamp>
      {f >= K.twelve - 2 && (
        <Stamp f={f} a={K.twelve - 2} top={60} size={120} color={P.white} bg={P.orange} rot={-3}>
          {ar(orange.toFixed(1))} سنة
        </Stamp>
      )}
      <Stamp f={f} a={K.twelve + 6} out={K.job - 4} top={250} size={52} color={P.ink} rot={1}>
        أمام الشاشة
      </Stamp>
      <Sticky f={f} a={K.eight - 2} out={K.work - 4} x={720} y={240} rot={-5} w={260}>
        <span style={{ fontSize: 44 }}>٨ ساعات</span>
      </Sticky>
      <Sticky f={f} a={K.days5 - 6} out={K.work - 4} x={410} y={250} rot={3} w={260}>
        <span style={{ fontSize: 44 }}>× ٥ أيام</span>
      </Sticky>
      <Sticky f={f} a={K.y35 - 6} out={K.work - 4} x={100} y={236} rot={-3} w={260}>
        <span style={{ fontSize: 44 }}>× ٣٥ سنة</span>
      </Sticky>
      {f >= K.work && (
        <Stamp f={f} a={K.work} top={250} size={72} color={P.white} bg={P.blue} rot={2}>
          ٨٫٣ سنة في العمل
        </Stamp>
      )}
      {bars > 0.6 && (
        <>
          <Card src={img("hook")} x={540 + 50 - 10} y={baseY - 13 * (bh + 8) - 280 + (1 - sp(f, BARS + 26, 200, 13)) * -300} w={200} h={250} rot={5} zoom={1.25} pan={[0, -6]} border={10} tape={false} shadow={0.6} style={{ opacity: ease(f, BARS + 24, BARS + 30) }} />
          <Card src={img("office")} x={540 - 50 - bw - 10} y={baseY - 9 * (bh + 8) - 280 + (1 - sp(f, BARS + 30, 200, 13)) * -300} w={200} h={250} rot={-5} zoom={1.2} border={10} tape={false} shadow={0.6} style={{ opacity: ease(f, BARS + 28, BARS + 34) }} />
          <Marker f={f} a={BARS + 36} dur={10} d={`M 800 ${baseY - 12.5 * (bh + 8)} L 840 ${baseY - 12.5 * (bh + 8)} L 840 ${baseY - 8.33 * (bh + 8)} L 800 ${baseY - 8.33 * (bh + 8)}`} />
          <Stamp f={f} a={BARS + 44} top={baseY - 10.6 * (bh + 8) - 40} size={56} color={P.red} rot={-6} left={850} right={0} align="right">
            +٤ سنين
          </Stamp>
        </>
      )}
    </div>
  );
};

const HandScene: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c4 - 12 || f >= K.c5 + 14) return null;
  const e = enterFrom(f, K.c4 - 10, 1300, 200, 16);
  const x = exitTo(f, K.c5 - 10, 0, 1900, 10);
  const shrink = ease(f, K.mul - 4, K.mul + 16);
  const cardX = lerp(50, 620, shrink);
  const cardY = lerp(170, 1180, shrink);
  const cardW = lerp(980, 400, shrink);
  const cardH = lerp(1400, 560, shrink);
  return (
    <>
      <Card src={img("hand")} x={cardX + e.dx + x.dx} y={cardY + e.dy + x.dy} w={cardW} h={cardH} rot={lerp(-1.5, 6, shrink) + e.dr + x.dr} zoom={lerp(1.02, 1.12, ease(f, K.c4, K.avg + 10))} pan={[0, lerp(0, 3, ease(f, K.c4, K.avg + 10))]}>
        <ScreenUI f={f} />
      </Card>
      <Stamp f={f} a={K.c4 + 2} out={K.mul - 6} top={60} size={84} color={P.white} bg={P.orange} rot={-2}>
        تبي تعرف رقمك أنت؟
      </Stamp>
      {f >= K.mul - 2 && (
        <div style={{ opacity: 1 - ease(f, K.c5 - 8, K.c5) }}>
          <Stamp f={f} a={K.mul - 2} top={50} size={56} color={P.ink2} rot={0}>
            معدل استخدامك اليومي
          </Stamp>
          <Stamp f={f} a={K.two5 - 2} top={150} size={200} color={P.ink} rot={-3}>
            × <span style={{ background: P.orange, color: P.white, padding: "0 30px" }}>٢٫٥</span>
          </Stamp>
          <Stamp f={f} a={K.ex - 8} top={520} size={50} color={P.ink} bg={P.white} rot={1}>
            = سنين عمرك على الشاشة
          </Stamp>
          {(
            [
              [3, "٧٫٥"],
              [5, "١٢٫٥"],
              [7, "١٧٫٥"],
            ] as [number, string][]
          ).map(([h, y], i) => (
            <Sticky key={h} f={f} a={K.ex + i * 22} x={60 + (i % 2) * 260} y={700 + i * 190} rot={[-4, 3, -2][i]} w={380} color={i === 2 ? "#FFB27A" : P.yellow}>
              <div style={{ fontSize: 44 }}>{ar(h)} ساعات</div>
              <div style={{ fontSize: 66, color: P.red }}>= {y} سنة</div>
            </Sticky>
          ))}
        </div>
      )}
    </>
  );
};

const HopeScene: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c5 - 12 || f >= K.c6 + 10) return null;
  const e = enterFrom(f, K.c5 - 10, 0, -1900, -12);
  const x = exitTo(f, K.c6 - 8, 0, -1900, -8);
  const warm = ease(f, K.c5, K.life);
  return (
    <>
      <Card src={img("friends")} x={40 + e.dx + x.dx} y={180 + e.dy + x.dy} w={1000} h={1420} rot={-1 + e.dr + x.dr} zoom={lerp(1.05, 1.22, ease(f, K.c5, K.c6))} pan={[lerp(-3, 2, ease(f, K.c5, K.c6)), 0]}>
        <div style={{ position: "absolute", inset: 0, background: `rgba(255,170,80,${0.15 * warm})`, mixBlendMode: "soft-light" }} />
      </Card>
      <Stamp f={f} a={K.c5 + 2} out={K.every - 4} top={60} size={84} color={P.white} bg={P.green} rot={-2}>
        بس الخبر الزين؟
      </Stamp>
      <Stamp f={f} a={K.every - 2} out={K.c6 - 8} top={60} size={78} color={P.ink} bg={P.white} rot={-2}>
        ساعة وحدة أقل يومياً
      </Stamp>
      <Stamp f={f} a={K.two - 2} out={K.c6 - 8} top={210} size={110} color={P.white} bg={P.green} rot={2}>
        = سنتين ونص
      </Stamp>
      <Doodle f={f} a={K.two + 4} name="heart" x={880} y={420} size={110} color={P.red} rot={12} out={K.c6 - 8} />
      <Stamp f={f} a={K.life - 4} out={K.c6 - 6} top={1500} size={70} color={P.white} bg={P.ink} rot={-2}>
        وقتك ملكك. استرده.
      </Stamp>
    </>
  );
};

const Outro: React.FC<{ f: number }> = ({ f }) => {
  if (f < K.c6 - 6) return null;
  const k = sp(f, K.c6 + 2, 140, 14);
  return (
    <AbsoluteFill style={{ opacity: 1 - ease(f, T - 10, T) }}>
      <div style={{ position: "absolute", left: 540 - 240, top: 480, width: 480, height: 480, transform: `scale(${0.7 + 0.3 * k}) rotate(${(1 - k) * -8}deg)`, opacity: Math.min(1, k * 1.5) }}>
        <Img src={staticFile("brand/logo-color.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <Stamp f={f} a={K.c6 + 12} top={1040} size={62} color={P.ink} rot={-1}>
        وقتك أغلى من إنك <span style={{ background: P.orange, color: P.white, padding: "0 14px" }}>تضيّعه</span>
      </Stamp>
      <Stamp f={f} a={at("E", "وارجع") - 2} top={1200} size={44} color={P.ink2} rot={1}>
        احفظه… وقارن رقمك بعد شهر
      </Stamp>
    </AbsoluteFill>
  );
};

const Score: React.FC = () => (
  <Audio
    src={staticFile("audio/phoneyears/music/score.mp3")}
    volume={(f) => {
      const inVoice = TL.voiceWindows.some(([a, b]) => f >= a - 4 && f <= b + 4);
      return (inVoice ? 0.32 : 0.55) * interpolate(f, [0, 8, T - 30, T], [0, 1, 1, 0], clamp);
    }}
  />
);

const CUTS = [K.c1, K.c2, K.c3, K.c4, K.c5, K.c6];

export const PhoneYearsCollage: React.FC = () => {
  const f = useCurrentFrame();
  // handheld drift of the whole desk + punch on impacts
  const punch = [K.drop + 1, K.work, K.two5].reduce((s, a) => (f >= a && f < a + 10 ? Math.max(s, 1 - (f - a) / 10) : s), 0);
  const drift = `translate(${Math.sin(f / 37) * 6}px, ${Math.cos(f / 43) * 6}px) rotate(${Math.sin(f / 61) * 0.4}deg) scale(${1.02 + punch * 0.03})`;
  return (
    <AbsoluteFill style={{ background: P.paper, overflow: "hidden" }}>
      <RoughDefs />
      <Paper f={f} />
      <AbsoluteFill style={{ transform: drift }}>
        <Hook f={f} />
        <ClockScene f={f} />
        <CalendarScene f={f} />
        <LifeScene f={f} />
        <HandScene f={f} />
        <HopeScene f={f} />
        <Outro f={f} />
      </AbsoluteFill>
      <Finish f={f} />

      <Score />
      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <Sfx name="swish" at={0} gain={0.5} />
      <Sfx name="riser" at={K.drop - 26} gain={0.35} />
      <Sfx name="impact" at={K.drop + 1} gain={0.85} />
      {CUTS.map((c) => (
        <Sfx key={`w${c}`} name="swish" at={c - 12} gain={0.55} />
      ))}
      <Sfx name="thud" at={K.five - 2} gain={0.5} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx key={`c${i}`} name="tick" at={K.count + i * 8} gain={0.35} />
      ))}
      <Sfx name="thud" at={K.seventy - 2} gain={0.6} />
      <Sfx name="pop" at={K.night - 4} gain={0.4} />
      <Sfx name="thud" at={K.twelve - 2} gain={0.5} />
      <Sfx name="pop" at={K.eight - 2} gain={0.35} />
      <Sfx name="pop" at={K.days5 - 6} gain={0.35} />
      <Sfx name="pop" at={K.y35 - 6} gain={0.35} />
      <Sfx name="impact" at={K.work - 1} gain={0.7} />
      <Sfx name="swish" at={BARS} gain={0.45} />
      <Sfx name="type" at={BARS + 36} gain={0.4} />
      <Sfx name="type" at={K.avg - 2} gain={0.45} />
      <Sfx name="impact" at={K.two5 - 1} gain={0.45} />
      {[0, 1, 2].map((i) => (
        <Sfx key={`e${i}`} name="pop" at={K.ex + i * 22} gain={0.4} />
      ))}
      <Sfx name="sparkle" at={K.two - 2} gain={0.55} />
      <Sfx name="ding" at={K.c6 + 6} gain={0.5} />
    </AbsoluteFill>
  );
};

export const PhoneYearsCollageThumb: React.FC = () => (
  <AbsoluteFill style={{ background: P.paper }}>
    <RoughDefs />
    <Paper f={0} />
    <Card src={img("hook")} x={70} y={330} w={940} h={1220} rot={-2} zoom={1.1} />
    <Card src={img("office")} x={60} y={1150} w={400} h={520} rot={7} zoom={1.1} />
    <Stamp f={30} a={0} top={90} size={130} color={P.white} bg={P.orange} rot={-3}>
      جوالك
    </Stamp>
    <Stamp f={30} a={0} top={1480} size={100} color={P.white} bg={P.blue} rot={3} left={470} right={30}>
      &gt; وظيفتك؟
    </Stamp>
  </AbsoluteFill>
);
