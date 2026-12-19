import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import data from "../data/phoneyears-timeline.json";
import type { TimelineData } from "../lib/timing";
import { clamp, makeStory, SANS, Voices } from "./kit";

/** «جوالك ياخذ من عمرك أكثر من وظيفتك» v2 — one cinematic 3D world (three.js) with a moving camera, icons and kinetic type.
 * Voice: Abdulrahman. Owner's brief 2026-12-19 («حركة أكثر، أيقونات، لقطات سينمائية»). */
export const phoneYearsTimeline = data as TimelineData;
const TL = phoneYearsTimeline;
const { Sfx, SceneVoice, at, start, end } = makeStory(TL, "audio/phoneyears");
const T = TL.durationInFrames;
const W = 1080;
const H = 1920;

const C = { bg: "#05060A", ink: "#F4F1EC", ink2: "#A3A7B3", muted: "#4A4F5C", orange: "#FF7A1A", orange2: "#FFB066", blue: "#3D8BFF", blue2: "#8FBDFF", green: "#3DDC97", green2: "#9BF5CF", tile: "#14171F", line: "#262A36" };
const smooth = (x: number) => x * x * (3 - 2 * x);
const ease = (f: number, a: number, b: number) => smooth(interpolate(f, [a, b], [0, 1], clamp));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const AR = "٠١٢٣٤٥٦٧٨٩";
const ar = (s: string | number) => String(s).replace(/\d/g, (d) => AR[Number(d)]).replace(/\./g, "٫").replace(/,/g, "٬");
const fmt = (n: number) => ar(Math.round(n).toLocaleString("en-US"));
const sp = (f: number, a: number, stiff = 170, damp = 14) => spring({ frame: f - a, fps: 30, config: { stiffness: stiff, damping: damp, mass: 0.8 } });

// ---------------------------------------------------------------- key moments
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
  ex: at("S3", "هذا"),
  c5: start("S4"),
  every: at("S4", "كل"),
  two: at("S4", "سنتين"),
  twoHalf: at("S4", "ونص"),
  life: at("S4", "عمرك"),
  c6: start("E"),
};
const TOWER0 = K.work + 20; // tiles start flying into towers
const EX_STEP = Math.max(18, Math.round((end("S3") - 8 - K.ex) / 3));

// ---------------------------------------------------------------- world anchors
const O = { scale: 0, clock: 20, cal: 40, life: 60, phone: 80 };
const L = 1.15;
const PIVOT_Y = 1.5;
const CHAIN = 1.35;
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const scaleState = (f: number) => {
  const drop = spring({ frame: f - K.drop, fps: 30, config: { stiffness: 120, damping: 9, mass: 1.1 } });
  const sway = Math.sin(f / 9) * 0.035 * (1 - Math.min(1, drop));
  const th = sway - 0.3 * drop;
  return { drop, th, endR: { x: L * Math.cos(th), y: PIVOT_Y + L * Math.sin(th) }, endL: { x: -L * Math.cos(th), y: PIVOT_Y - L * Math.sin(th) } };
};

const shake = (f: number, at0: number, amt: number, dur = 12) => {
  if (f < at0 || f > at0 + dur) return [0, 0];
  const k = 1 - (f - at0) / dur;
  return [(random(`sx${f}`) - 0.5) * amt * k, (random(`sy${f}`) - 0.5) * amt * k];
};

// life tiles: grid (S2) → two towers; S4 converts the top of the orange tower to green
const tilePos = (i: number) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  return v3(O.life + (2.5 - col) * 0.6, 0.06, (row - 4.5) * 0.6);
};
const lifeState = (f: number) => {
  if (f >= K.c5) {
    return { orange: 12.5, blue: 8.33, bars: 1, green: interpolate(f, [K.two - 2, K.twoHalf + 8], [0, 2.5], clamp) };
  }
  return {
    orange: interpolate(f, [K.out, K.half + 6], [0, 12.5], clamp),
    blue: interpolate(f, [K.work - 1, K.work + 8], [0, 8.33], clamp),
    bars: ease(f, TOWER0, TOWER0 + 26),
    green: 0,
  };
};
const BLOCK_H = 0.34;
const PITCH_H = 0.38;
const towerTop = (n: number) => 0.02 + n * PITCH_H;

// ---------------------------------------------------------------- camera (pure, so 2D overlays can project with it)
type Cam = { p: THREE.Vector3; l: THREE.Vector3; fov: number };
const camAt = (f: number): Cam => {
  if (f < K.c1) {
    const s = scaleState(f);
    const [sx, sy] = shake(f, K.drop, 0.14);
    const dive = ease(f, K.c1 - 26, K.c1);
    const phone = v3(s.endR.x, s.endR.y - CHAIN + 0.5, 0.05);
    const orbit = interpolate(f, [0, K.c1], [-0.32, 0.12]);
    const r = interpolate(f, [0, K.c1], [11.4, 9.4]);
    const base = v3(Math.sin(orbit) * r + sx, interpolate(f, [0, K.c1], [-0.2, 1.1]) + sy, Math.cos(orbit) * r);
    return { p: base.lerp(v3(phone.x, phone.y, 0.85), dive * dive), l: v3(0, 0.35, 0).lerp(phone, dive), fov: 32 };
  }
  if (f < K.c2) {
    const k = ease(f, K.c1, K.c2);
    const a = lerp(-0.55, 0.3, k);
    const r = lerp(6.6, 8.8, ease(f, K.c1, K.c1 + 50));
    const y = lerp(-1.4, 0.5, k) + Math.sin(f / 23) * 0.06;
    const [sx, sy] = shake(f, K.count, 0.05, 30);
    return { p: v3(O.clock + Math.sin(a) * r + sx, y + sy, Math.cos(a) * r), l: v3(O.clock, -1.15, 0), fov: 40 };
  }
  if (f < K.c3) {
    const k = ease(f, K.c2, K.seventy + 10);
    const crane = ease(f, end("S1") - 34, end("S1") + 2);
    const p = v3(O.cal + lerp(2.6, -1.3, k), lerp(0.45, 1.35, k), lerp(3.0, 1.6, k));
    const l = v3(O.cal + lerp(0.6, -0.4, k), 0.1, lerp(-0.8, -2.2, k));
    return { p: p.lerp(v3(O.cal, 13, 0.4), crane * crane), l: l.lerp(v3(O.cal, 0, 0), crane), fov: 40 };
  }
  if (f >= K.c4 && f < K.c5) {
    const k1 = ease(f, K.c4, K.open + 24);
    const k2 = ease(f, K.avg - 14, K.avg + 6);
    const k3 = ease(f, K.mul - 6, K.mul + 18);
    let p = v3(O.phone + lerp(3.6, 0.35, k1), lerp(-0.6, 0.15, k1), lerp(2.6, 5.4, k1));
    let l = v3(O.phone, 0, 0);
    p = p.lerp(v3(O.phone + 0.15, 0.75, 3.3), k2);
    l = l.lerp(v3(O.phone, 0.6, 0), k2);
    p = p.lerp(v3(O.phone - 1.2, 1.6, 10.5), k3);
    l = l.lerp(v3(O.phone, 1.4, 0), k3);
    p.x += Math.sin(f / 31) * 0.05;
    return { p, l, fov: 40 };
  }
  // life (S2, S4, E)
  if (f < K.c4) {
    const [sx, sy] = shake(f, K.work, 0.25, 14);
    const top = { p: v3(O.life + Math.sin(f / 50) * 0.5 + sx, lerp(11.5, 9.6, ease(f, K.c3, TOWER0)) + sy, lerp(5.6, 3.8, ease(f, K.c3, TOWER0))), l: v3(O.life, 0, -0.3) };
    const crane = ease(f, TOWER0 + 2, TOWER0 + 34);
    const hero = { p: v3(O.life + lerp(2.2, 0.4, ease(f, TOWER0 + 30, K.c4)), 1.4, lerp(13.2, 12.4, ease(f, TOWER0 + 30, K.c4))), l: v3(O.life, 3.3, 0) };
    return { p: top.p.lerp(hero.p, crane), l: top.l.lerp(hero.l, crane), fov: 40 };
  }
  const k = ease(f, K.c5, T);
  const a = lerp(0.55, -0.35, k);
  const r = lerp(12.2, 13, k);
  return { p: v3(O.life + Math.sin(a) * r, lerp(1.4, 2.6, k), Math.cos(a) * r), l: v3(O.life, 3.3, 0), fov: 40 };
};

const projector = new THREE.PerspectiveCamera(40, W / H, 0.05, 100);
const toScreen = (f: number, pt: THREE.Vector3) => {
  const c = camAt(f);
  projector.fov = c.fov;
  projector.position.copy(c.p);
  projector.lookAt(c.l);
  projector.updateProjectionMatrix();
  projector.updateMatrixWorld();
  const v = pt.clone().project(projector);
  return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
};

// ---------------------------------------------------------------- icons (2D)
const ICON: Record<string, string> = {
  phone: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M11 18h2",
  work: "M3 8h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3 M3 13h18",
  clock: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2",
  cal: "M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.9 4.9l1.4 1.4 M17.7 17.7l1.4 1.4 M4.9 19.1l1.4-1.4 M17.7 6.3l1.4-1.4",
  hour: "M6 3h12 M6 21h12 M7 3c0 5 10 5 10 9s-10 4-10 9 M17 3c0 5-10 5-10 9s10 4 10 9",
  spark: "M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z",
};
const Icon: React.FC<{ name: string; size?: number; color?: string; glow?: boolean; style?: React.CSSProperties }> = ({ name, size = 56, color = C.ink, glow, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 10px ${color})` : undefined, ...style }}>
    <path d={ICON[name]} fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------------------------------------------------------------- kinetic type
type Seg = { t: string; c?: string; s?: number; w?: number };
const Kinetic: React.FC<{ f: number; a: number; segs: Seg[]; top: number; size?: number; out?: number; icon?: string; iconColor?: string; stagger?: number }> = ({ f, a, segs, top, size = 72, out, icon, iconColor, stagger = 3 }) => {
  if (f < a - 1) return null;
  const o = out ? 1 - ease(f, out, out + 8) : 1;
  if (o <= 0) return null;
  const words: Seg[] = [];
  segs.forEach((sg) =>
    sg.t
      .split(" ")
      .filter(Boolean)
      .forEach((w) => words.push({ ...sg, t: w })),
  );
  const ik = sp(f, a - 2, 220, 12);
  return (
    <div dir="rtl" style={{ position: "absolute", top, left: 40, right: 40, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: `0 ${size * 0.26}px`, fontFamily: SANS, opacity: o, perspective: 900, transform: `translateY(${(1 - o) * -30}px)` }}>
      {icon && (
        <div style={{ transform: `scale(${ik}) rotate(${(1 - ik) * -90}deg)`, marginLeft: size * 0.2 }}>
          <Icon name={icon} size={size * 0.95} color={iconColor ?? C.orange} glow />
        </div>
      )}
      {words.map((w, i) => {
        const k = sp(f, a + i * stagger, 200, 15);
        return (
          <span key={i} style={{ display: "inline-block", fontSize: w.s ?? size, fontWeight: w.w ?? 700, color: w.c ?? C.ink, lineHeight: 1.3, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 60}px) rotateX(${(1 - k) * 75}deg)`, filter: `blur(${Math.max(0, 1 - k) * 12}px)`, textShadow: w.c && w.c !== C.ink && w.c !== C.ink2 ? `0 0 40px ${w.c}66` : "0 4px 24px rgba(0,0,0,0.8)" }}>
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- 3D: shared bits
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.5;
    scene.background = new THREE.Color(C.bg);
    scene.fog = new THREE.Fog(C.bg, 15, 32);
  }, [gl, scene]);
  return null;
};
const Rig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  const c = camAt(f);
  const pc = camera as THREE.PerspectiveCamera;
  if (pc.fov !== c.fov) {
    pc.fov = c.fov;
    pc.updateProjectionMatrix();
  }
  camera.position.copy(c.p);
  camera.lookAt(c.l);
  return null;
};
const Floor: React.FC<{ x: number; y?: number }> = ({ x, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, y, 0]} receiveShadow>
    <circleGeometry args={[14, 64]} />
    <meshStandardMaterial color="#050608" metalness={0.3} roughness={0.5} envMapIntensity={0.12} />
  </mesh>
);
const useMats = () =>
  useMemo(
    () => ({
      metal: new THREE.MeshStandardMaterial({ color: "#c9ccd3", metalness: 1, roughness: 0.22 }),
      dark: new THREE.MeshStandardMaterial({ color: "#2a2d34", metalness: 0.9, roughness: 0.35 }),
      phoneGeo: new RoundedBoxGeometry(0.46, 0.94, 0.06, 5, 0.07),
      caseGeo: new RoundedBoxGeometry(0.86, 0.58, 0.26, 4, 0.05),
      bigPhone: new RoundedBoxGeometry(1.5, 3.1, 0.12, 6, 0.2),
      cube: new RoundedBoxGeometry(1, 1, 1, 3, 0.12),
    }),
    [],
  );

// ---------------------------------------------------------------- H: balance scale
const ScaleSet: React.FC<{ f: number }> = ({ f }) => {
  const m = useMats();
  const s = scaleState(f);
  const glow = 0.55 + 0.35 * Math.min(1, s.drop) + ease(f, K.c1 - 26, K.c1) * 1.6;
  const panY = (y: number) => y - CHAIN;
  const Pan: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <group position={[x, y, 0]}>
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2 + 0.5;
        const bx = Math.cos(a) * 0.5;
        const bz = Math.sin(a) * 0.5;
        const len = Math.hypot(bx, CHAIN, bz);
        const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), v3(-bx, CHAIN, -bz).normalize());
        return (
          <mesh key={i} position={[bx / 2, CHAIN / 2, bz / 2]} quaternion={q} material={m.metal}>
            <cylinderGeometry args={[0.008, 0.008, len, 6]} />
          </mesh>
        );
      })}
      <mesh material={m.metal} position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.58, 0.48, 0.07, 48]} />
      </mesh>
    </group>
  );
  return (
    <group>
      <spotLight position={[0, 6, 4]} angle={0.5} penumbra={0.8} intensity={60} color="#fff4e8" castShadow />
      <pointLight position={[2.6, 0.6, 1.4]} intensity={6 + 10 * Math.min(1, s.drop)} color={C.orange} distance={6} />
      <pointLight position={[-2.6, 0.8, 1.2]} intensity={5} color={C.blue} distance={6} />
      <Floor x={0} y={-1.75} />
      <mesh material={m.dark} position={[0, -1.68, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.7, 0.14, 48]} />
      </mesh>
      <mesh material={m.metal} position={[0, -0.1, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.06, 3.2, 24]} />
      </mesh>
      <mesh material={m.metal} position={[0, PIVOT_Y + 0.08, 0]}>
        <sphereGeometry args={[0.1, 24, 24]} />
      </mesh>
      <group position={[0, PIVOT_Y, 0]} rotation={[0, 0, s.th]}>
        <mesh material={m.metal} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, L * 2, 20]} />
        </mesh>
        <mesh material={m.metal} position={[0, 0.2, 0]}>
          <coneGeometry args={[0.04, 0.35, 16]} />
        </mesh>
      </group>
      <Pan x={s.endR.x} y={panY(s.endR.y)} />
      <Pan x={s.endL.x} y={panY(s.endL.y)} />
      <group position={[s.endR.x, panY(s.endR.y) + 0.47, 0]} rotation={[-0.12, -0.15, 0]}>
        <mesh geometry={m.phoneGeo} castShadow>
          <meshStandardMaterial color="#111214" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.031]}>
          <planeGeometry args={[0.4, 0.86]} />
          <meshStandardMaterial color="#1a0d04" emissive={C.orange} emissiveIntensity={glow} />
        </mesh>
      </group>
      <group position={[s.endL.x, panY(s.endL.y) + 0.3, 0]} rotation={[0, 0.25, 0]}>
        <mesh geometry={m.caseGeo} castShadow>
          <meshStandardMaterial color="#1c2f52" metalness={0.15} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.34, 0]} material={m.metal}>
          <torusGeometry args={[0.12, 0.022, 10, 24, Math.PI]} />
        </mesh>
        {[-0.24, 0.24].map((x) => (
          <mesh key={x} position={[x, 0.18, 0.135]} material={m.metal}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- S1a: 3D clock
const ClockSet: React.FC<{ f: number }> = ({ f }) => {
  const m = useMats();
  const l = f - K.c1;
  const spin = l < 0 ? 0 : l * 0.05 + Math.pow(Math.max(0, f - K.count + 10), 2) * 0.0045;
  const arc = ease(f, K.five, K.five + 26) * (5 / 12);
  const extrude = 0.05 + 0.25 * ease(f, K.five + 10, K.five + 34);
  const R = 1.6;
  return (
    <group position={[O.clock, 0, 0]}>
      <spotLight position={[2, 4, 5]} angle={0.6} penumbra={0.7} intensity={70} color="#fff2e2" castShadow />
      <pointLight position={[1.6, 0.6, 1.4]} intensity={8 + 8 * arc} color={C.orange} distance={6} />
      <pointLight position={[-3, -1, 2]} intensity={4} color={C.blue} distance={8} />
      <Floor x={0} y={-2.4} />
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[R, R, 0.24, 96]} />
        <meshStandardMaterial color="#0d0f14" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.12]} material={m.metal}>
        <torusGeometry args={[R, 0.07, 20, 120]} />
      </mesh>
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const big = i % 5 === 0;
        const r = R - (big ? 0.2 : 0.14);
        return (
          <mesh key={i} position={[Math.sin(a) * r, Math.cos(a) * r, 0.14]} rotation={[0, 0, -a]}>
            <boxGeometry args={[big ? 0.05 : 0.02, big ? 0.22 : 0.1, 0.03]} />
            <meshStandardMaterial color={big ? "#e9e6e0" : "#5a5f6b"} emissive={big ? "#ffffff" : "#000000"} emissiveIntensity={big ? 0.15 : 0} />
          </mesh>
        );
      })}
      {arc > 0.002 && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.12 + extrude / 2]}>
          <cylinderGeometry args={[R - 0.28, R - 0.28, extrude, 64, 1, false, 0, arc * Math.PI * 2]} />
          <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={0.55} metalness={0.2} roughness={0.4} />
        </mesh>
      )}
      <group position={[0, 0, 0.5]} rotation={[0, 0, -spin / 12]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.1, 0.95, 0.05]} />
          <meshStandardMaterial color="#f4f1ec" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0, 0, 0.56]} rotation={[0, 0, -spin]}>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[0.05, 1.3, 0.04]} />
          <meshStandardMaterial color={C.orange2} emissive={C.orange} emissiveIntensity={0.8} />
        </mesh>
      </group>
      <mesh position={[0, 0, 0.6]} material={m.metal}>
        <sphereGeometry args={[0.09, 20, 20]} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- S1b: 365-day floor calendar
const CalendarSet: React.FC<{ f: number }> = ({ f }) => {
  const m = useMats();
  const filled = interpolate(f, [K.six - 4, K.day], [0, 76], clamp);
  return (
    <group position={[O.cal, 0, 0]}>
      <spotLight position={[1, 6, 3]} angle={0.7} penumbra={0.8} intensity={55} color="#fff2e2" castShadow />
      <pointLight position={[0, 1.2, -2]} intensity={6 + 10 * (filled / 76)} color={C.orange} distance={6} />
      <Floor x={0} />
      {Array.from({ length: 365 }).map((_, i) => {
        const col = i % 19;
        const row = Math.floor(i / 19);
        const x = (9 - col) * 0.26;
        const z = (row - 9.5) * 0.26;
        const appear = ease(f, K.c2 - 8 + row * 0.7 + col * 0.25, K.c2 + 6 + row * 0.7 + col * 0.25);
        const on = Math.max(0, Math.min(1, filled - i));
        const rise = on > 0 ? sp(f, K.six - 4 + (i / 76) * (K.day - K.six + 4), 200, 11) : 0;
        const h = 0.08 + rise * 0.28;
        return (
          <mesh key={i} geometry={m.cube} position={[x, (h * appear) / 2, z]} scale={[0.2 * appear, h * appear, 0.2 * appear]} castShadow>
            <meshStandardMaterial color={on > 0 ? C.orange : C.tile} emissive={C.orange} emissiveIntensity={on * 0.9} metalness={0.3} roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- S2/S4: life tiles → towers
const LifeSet: React.FC<{ f: number }> = ({ f }) => {
  const m = useMats();
  const st = lifeState(f);
  const warm = f >= K.c5 ? ease(f, K.c5 + 10, K.life) : 0;
  const impact = f >= K.work ? Math.max(0, 1 - (f - K.work) / 18) : 0;
  const appearBase = K.c3 - 6;
  return (
    <group>
      <spotLight position={[O.life, 9, 4]} angle={0.55} penumbra={0.8} intensity={70 + 40 * warm} color={warm > 0 ? "#ffe3c2" : "#fff2e2"} castShadow />
      <pointLight position={[O.life + 2.4, 2.4, 2]} intensity={8} color={C.orange} distance={7} />
      <pointLight position={[O.life - 2.4, 2, 2]} intensity={6 + 20 * impact} color={C.blue} distance={7} />
      <pointLight position={[O.life + 0.8, 5.2, 1.4]} intensity={30 * warm} color={C.green} distance={6} />
      <Floor x={O.life} />
      {Array.from({ length: 60 }).map((_, i) => {
        const g = tilePos(i);
        const isO = i < 13;
        const bi = 59 - i;
        const isB = bi < 9;
        const oFill = Math.max(0, Math.min(1, st.orange - i));
        const bFill = Math.max(0, Math.min(1, st.blue - bi));
        const idx = isO ? i : bi;
        const b = isO || isB ? ease(f, TOWER0 + idx * 1.1, TOWER0 + 16 + idx * 1.1) : 0;
        const fill = isO ? oFill : isB ? bFill : 0;
        const tx = isO ? O.life + 0.75 : O.life - 0.75;
        const ty = 0.02 + idx * PITCH_H + (BLOCK_H * fill) / 2;
        const r = 12 - i;
        const gk = isO && f >= K.c5 ? Math.max(0, Math.min(1, r === 0 ? st.green / 0.5 : (st.green - 0.5 - (r - 1)) / 1)) : 0;
        const lift = isO ? gk * 0.22 + Math.sin((f - K.two) / 8 + i) * 0.03 * gk : 0;
        const sink = !isO && !isB ? ease(f, TOWER0, TOWER0 + 20) : 0;
        if (sink >= 1) return null;
        const appear = f < K.c4 ? ease(f, appearBase + (i % 6) * 1.2 + Math.floor(i / 6) * 1.5, appearBase + 12 + (i % 6) * 1.2 + Math.floor(i / 6) * 1.5) : 1;
        const px = lerp(g.x, tx, b);
        const py = lerp(g.y, ty, b) + Math.sin(Math.PI * b) * 0.9 + lift - sink * 0.4 + (1 - appear) * 1.5;
        const pz = lerp(g.z, 0, b);
        const sx = lerp(0.5, 0.62, b) * (1 - sink) * appear;
        const sy = lerp(0.1, BLOCK_H * Math.max(0.05, fill), b);
        const tileOn = fill > 0;
        const col = gk > 0.5 ? C.green : isO && tileOn ? C.orange : isB && tileOn ? C.blue : C.tile;
        const em = gk > 0 ? C.green : isO ? C.orange : C.blue;
        const emI = gk > 0 ? 0.9 * gk + 0.3 : (isO ? 0.75 : 0.65) * (tileOn ? Math.min(1, fill + 0.4) : 0) * (isB ? 1 + impact : 1);
        const dimBlue = f >= K.c5 && isB ? 0.45 : 1;
        return (
          <mesh key={i} geometry={m.cube} position={[px, py, pz]} scale={[sx, sy, sx]} rotation={[0, Math.sin(Math.PI * b) * 0.6, 0]} castShadow>
            <meshStandardMaterial color={col} emissive={em} emissiveIntensity={emI * dimBlue} metalness={0.3} roughness={0.4} />
          </mesh>
        );
      })}
      {f >= K.c5 &&
        Array.from({ length: 36 }).map((_, i) => {
          const sp0 = 0.012 + random(`ps${i}`) * 0.02;
          const y = ((random(`py${i}`) * 6 + (f - K.c5) * sp0) % 6) + 0.2;
          const a = random(`pa${i}`) * Math.PI * 2;
          const rr = 0.6 + random(`pr${i}`) * 1.6;
          return (
            <mesh key={`p${i}`} position={[O.life + 0.75 + Math.cos(a) * rr, y, Math.sin(a) * rr]}>
              <sphereGeometry args={[0.025 + random(`pz${i}`) * 0.03, 8, 8]} />
              <meshStandardMaterial color={C.green2} emissive={C.green} emissiveIntensity={2 * ease(f, K.two - 10, K.two + 10)} />
            </mesh>
          );
        })}
    </group>
  );
};

// ---------------------------------------------------------------- S3: 3D phone with a screen-time screen
const useScreenTexture = () =>
  useMemo(() => {
    {
      const cw = 640;
      const ch = 1320;
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const g = c.getContext("2d")!;
      g.fillStyle = "#0b0d12";
      g.fillRect(0, 0, cw, ch);
      g.direction = "rtl";
      g.textAlign = "right";
      g.fillStyle = "#8a8f9c";
      g.font = `600 30px ${SANS}`;
      g.fillText("الإعدادات", cw - 44, 120);
      g.fillStyle = "#f4f1ec";
      g.font = `700 50px ${SANS}`;
      g.fillText("مدة استخدام الجهاز", cw - 44, 190);
      g.fillStyle = "#171a22";
      g.beginPath();
      g.roundRect(40, 260, cw - 80, 210, 30);
      g.fill();
      g.fillStyle = "#8a8f9c";
      g.font = `600 30px ${SANS}`;
      g.fillText("المعدل اليومي", cw - 76, 320);
      g.fillStyle = C.orange;
      g.font = `700 96px ${SANS}`;
      g.fillText("٥ س ٠ د", cw - 76, 430);
      const vals = [4.2, 5.6, 3.8, 6.1, 5.0, 4.4, 5.9];
      const bw = 56;
      vals.forEach((v, i) => {
        const x = cw - 70 - i * 78 - bw;
        const h = (v / 6.5) * 360;
        const grad = g.createLinearGradient(0, 900 - h, 0, 900);
        grad.addColorStop(0, C.orange2);
        grad.addColorStop(1, C.orange);
        g.fillStyle = grad;
        g.beginPath();
        g.roundRect(x, 900 - h, bw, h, 12);
        g.fill();
      });
      g.fillStyle = "#4a4f5c";
      g.font = `600 28px ${SANS}`;
      g.textAlign = "center";
      ["س", "ح", "ن", "ث", "ر", "خ", "ج"].forEach((d, i) => g.fillText(d, cw - 70 - i * 78 - bw / 2, 950));
      g.textAlign = "right";
      g.fillStyle = "#8a8f9c";
      g.font = `600 30px ${SANS}`;
      g.fillText("الأكثر استخداماً", cw - 44, 1060);
      [0.9, 0.62, 0.4].forEach((w, i) => {
        g.fillStyle = "#171a22";
        g.beginPath();
        g.roundRect(40, 1090 + i * 64, cw - 80, 48, 14);
        g.fill();
        g.fillStyle = C.orange + "aa";
        g.beginPath();
        g.roundRect(cw - 40 - (cw - 80) * w, 1090 + i * 64, (cw - 80) * w, 48, 14);
        g.fill();
      });
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      return t;
    }
  }, []);

const PhoneSet: React.FC<{ f: number }> = ({ f }) => {
  const m = useMats();
  const tex = useScreenTexture();
  const enter = ease(f, K.c4 - 4, K.open + 10);
  const away = ease(f, K.mul - 4, K.mul + 22);
  const hl = sp(f, K.avg - 2, 200, 12);
  const hlW = 1.26;
  const hlH = 0.5;
  const hlY = 0.655;
  return (
    <group position={[O.phone, lerp(-1.2, 0, enter) + away * 1.2, -away * 1.5]} rotation={[0.08 - away * 0.2, lerp(-0.9, 0, enter) + Math.sin(f / 40) * 0.06 + away * 0.5, 0]}>
      <spotLight position={[2, 4, 5]} angle={0.6} penumbra={0.7} intensity={45} color="#fff2e2" />
      <pointLight position={[0, 0.6, 1.2]} intensity={5 + 10 * hl} color={C.orange} distance={4} />
      <pointLight position={[-2.5, 1, -1]} intensity={10} color={C.blue} distance={6} />
      <mesh geometry={m.bigPhone} castShadow>
        <meshStandardMaterial color="#121317" metalness={0.85} roughness={0.22} />
      </mesh>
      {tex && (
        <mesh position={[0, 0, 0.061]}>
          <planeGeometry args={[1.38, 2.92]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.9 * (1 - away * 0.6)} roughness={0.25} metalness={0} />
        </mesh>
      )}
      {hl > 0.02 &&
        (
          [
            [0, hlH / 2, hlW, 0.018],
            [0, -hlH / 2, hlW, 0.018],
            [hlW / 2, 0, 0.018, hlH],
            [-hlW / 2, 0, 0.018, hlH],
          ] as [number, number, number, number][]
        ).map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, hlY + y, 0.075]} scale={[hl, hl, 1]}>
            <boxGeometry args={[w, h, 0.01]} />
            <meshStandardMaterial color={C.orange} emissive={C.orange} emissiveIntensity={3} />
          </mesh>
        ))}
    </group>
  );
};

const World: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Env />
    <Rig f={f} />
    <ambientLight intensity={0.06} />
    {f < K.c1 && <ScaleSet f={f} />}
    {f >= K.c1 && f < K.c2 && <ClockSet f={f} />}
    {f >= K.c2 && f < K.c3 && <CalendarSet f={f} />}
    {f >= K.c3 && (f < K.c4 || f >= K.c5) && <LifeSet f={f} />}
    {f >= K.c4 && f < K.c5 && <PhoneSet f={f} />}
  </>
);

// ---------------------------------------------------------------- 2D overlays
const Badge: React.FC<{ f: number; a: number; out: number; x: number; y: number; icon: string; text: string; color: string }> = ({ f, a, out, x, y, icon, text, color }) => {
  if (f < a) return null;
  const k = sp(f, a, 220, 13);
  const o = 1 - ease(f, out, out + 8);
  return (
    <div dir="rtl" style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, opacity: o, display: "flex", alignItems: "center", gap: 12, padding: "10px 24px 14px", borderRadius: 40, background: "rgba(12,14,20,0.78)", border: `1.5px solid ${color}`, boxShadow: `0 0 30px ${color}44`, fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.ink, whiteSpace: "nowrap" }}>
      <Icon name={icon} size={40} color={color} />
      {text}
    </div>
  );
};

const Orbiters: React.FC<{ f: number; a: number; out: number; cx: number; cy: number; r: number; icons: [string, string][] }> = ({ f, a, out, cx, cy, r, icons }) => {
  if (f < a) return null;
  const k = sp(f, a, 160, 14) * (1 - ease(f, out, out + 8));
  return (
    <>
      {icons.map(([n, c], i) => {
        const ang = (f - a) / 22 + (i / icons.length) * Math.PI * 2;
        return <Icon key={i} name={n} size={70} color={c} glow style={{ position: "absolute", left: cx + Math.cos(ang) * r * k - 35, top: cy + Math.sin(ang) * r * 0.45 * k - 35, opacity: k }} />;
      })}
    </>
  );
};

const Towers2D: React.FC<{ f: number }> = ({ f }) => {
  const show = f >= TOWER0 + 30 && f < K.c4;
  if (!show) return null;
  const tO = toScreen(f, v3(O.life + 0.75, towerTop(13) + 0.35, 0));
  const tB = toScreen(f, v3(O.life - 0.75, towerTop(9) + 0.35, 0));
  const topO = toScreen(f, v3(O.life + 1.12, towerTop(12.5), 0));
  const topB = toScreen(f, v3(O.life + 1.12, towerTop(8.33), 0));
  const k = f < K.c4 ? ease(f, TOWER0 + 30, TOWER0 + 40) : ease(f, K.c5, K.c5 + 10) * (1 - ease(f, K.c6 - 6, K.c6 + 4));
  const br = f < K.c4 ? ease(f, TOWER0 + 40, TOWER0 + 52) : 0;
  const greenOn = f >= K.c5 && f > K.two;
  return (
    <div style={{ opacity: k }}>
      <div dir="rtl" style={{ position: "absolute", left: tO.x, top: tO.y, transform: "translate(-50%,-100%)", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SANS, fontWeight: 700, color: greenOn ? C.green : C.orange, fontSize: 38 }}>
        <Icon name="phone" size={64} color={greenOn ? C.green : C.orange} glow />
        الجوال
      </div>
      <div dir="rtl" style={{ position: "absolute", left: tB.x, top: tB.y, transform: "translate(-50%,-100%)", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: SANS, fontWeight: 700, color: C.blue, fontSize: 38, opacity: f >= K.c5 ? 0.5 : 1 }}>
        <Icon name="work" size={64} color={C.blue} glow />
        الوظيفة
      </div>
      {br > 0 && (
        <>
          <div style={{ position: "absolute", left: topO.x + 6, top: topO.y, height: Math.max(0, topB.y - topO.y) * br, width: 26, borderTop: `4px solid ${C.ink}`, borderBottom: br > 0.95 ? `4px solid ${C.ink}` : undefined, borderRight: `4px solid ${C.ink}` }} />
          <div dir="rtl" style={{ position: "absolute", left: topO.x + 44, top: (topO.y + topB.y) / 2 - 36, fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.ink, opacity: br, whiteSpace: "nowrap", textShadow: "0 4px 20px #000" }}>
            +٤ سنين
          </div>
        </>
      )}
    </div>
  );
};

const EXAMPLES: [number, string][] = [
  [3, "٧٫٥"],
  [5, "١٢٫٥"],
  [7, "١٧٫٥"],
];

const Overlays: React.FC<{ f: number }> = ({ f }) => (
  <>
    {/* H */}
    <Kinetic f={f} a={K.drop + 2} top={230} size={100} segs={[{ t: "جوالك", c: C.orange }, { t: ">", c: C.ink2 }, { t: "وظيفتك؟", c: C.blue }]} out={K.c1 - 22} />
    <Kinetic f={f} a={at("H", "مبالغة") - 2} top={1560} size={48} segs={[{ t: "مو مبالغة…", c: C.ink2, w: 600 }]} out={at("H", "هذي", 1) - 4} />
    <Kinetic f={f} a={at("H", "حسبة") - 3} top={1560} size={64} icon="spark" segs={[{ t: "هذي" }, { t: "حسبة.", c: C.orange2 }]} out={K.c1 - 16} />

    {/* S1a */}
    <Kinetic f={f} a={K.five - 2} top={1240} size={96} icon="clock" segs={[{ t: "٥", c: C.orange }, { t: "ساعات" }, { t: "يومياً", c: C.ink2, w: 600, s: 64 }]} out={K.count - 8} />
    {f >= K.count - 6 && f < K.c2 + 2 && (
      <div dir="rtl" style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center", fontFamily: SANS, opacity: ease(f, K.count - 6, K.count + 2) * (1 - ease(f, K.c2 - 6, K.c2)) }}>
        <div style={{ fontSize: 210, fontWeight: 700, color: C.ink, lineHeight: 1, fontVariantNumeric: "tabular-nums", textShadow: `0 0 60px ${C.orange}55` }}>{fmt(interpolate(f, [K.count - 6, K.yearWord], [0, 1825], clamp))}</div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 14, fontSize: 58, fontWeight: 600, color: C.ink2, marginTop: 10 }}>
          <Icon name="cal" size={52} color={C.orange} glow />
          ساعة سنوياً
        </div>
      </div>
    )}

    {/* S1b */}
    <Kinetic f={f} a={K.seventy - 2} top={200} size={150} icon="cal" segs={[{ t: "٧٦", c: C.orange }, { t: "يوماً", c: C.orange }]} out={end("S1") - 26} />
    <Kinetic f={f} a={K.day + 2} top={420} size={56} segs={[{ t: "من عمرك… كل سنة", w: 600 }]} out={end("S1") - 26} />
    <Kinetic f={f} a={K.night - 2} top={1600} size={50} segs={[{ t: "ليل ونهار", c: C.ink2, w: 600 }]} out={end("S1") - 22} />
    <Orbiters f={f} a={K.night - 4} out={end("S1") - 22} cx={540} cy={1640} r={300} icons={[["sun", C.orange2], ["moon", C.blue2]]} />

    {/* S2 */}
    <Kinetic f={f} a={K.age15 - 2} top={1640} size={50} icon="hour" iconColor={C.ink2} segs={[{ t: "من عمر ١٥  ←  لين ٧٥", c: C.ink2, w: 600 }]} out={K.twelve - 6} />
    {f >= K.twelve - 2 && f < K.c4 + 2 && (
      <div dir="rtl" style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, color: C.orange, fontSize: 130, textShadow: `0 0 50px ${C.orange}66`, transform: `scale(${sp(f, K.twelve - 2, 220, 12)})`, opacity: 1 - ease(f, K.c4 - 6, K.c4) }}>
        {ar(lifeState(f).orange.toFixed(1))} <span style={{ fontSize: 62 }}>سنة</span>
      </div>
    )}
    <Kinetic f={f} a={K.twelve + 6} top={350} size={48} icon="phone" segs={[{ t: "أمام الشاشة", c: C.ink2, w: 600 }]} out={K.job - 4} />
    <Kinetic f={f} a={K.job - 2} top={350} size={52} segs={[{ t: "مقابل…", c: C.ink2, w: 600 }]} out={K.work - 2} />
    <Badge f={f} a={K.eight - 2} out={K.work - 4} x={830} y={500} icon="clock" text="٨ ساعات" color={C.blue} />
    <Badge f={f} a={K.days5 - 6} out={K.work - 4} x={540} y={500} icon="cal" text="٥ أيام" color={C.blue} />
    <Badge f={f} a={K.y35 - 6} out={K.work - 4} x={250} y={500} icon="work" text="٣٥ سنة" color={C.blue} />
    {f >= K.work && f < K.c4 + 2 && (
      <div dir="rtl" style={{ position: "absolute", top: 350, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 70, color: C.blue, textShadow: `0 0 40px ${C.blue}88`, transform: `scale(${sp(f, K.work, 260, 11)})`, opacity: 1 - ease(f, K.c4 - 6, K.c4) }}>
        ٨٫٣ سنة <span style={{ color: C.ink2, fontSize: 46, fontWeight: 600 }}>في العمل</span>
      </div>
    )}
    <Towers2D f={f} />

    {/* S3 */}
    <Kinetic f={f} a={K.c4 + 2} top={230} size={88} icon="eye" segs={[{ t: "تبي تعرف" }, { t: "رقمك أنت؟", c: C.orange }]} out={K.open + 2} />
    <Kinetic f={f} a={K.open} top={1620} size={50} icon="phone" iconColor={C.ink2} segs={[{ t: "مدة استخدام الجهاز", c: C.ink2, w: 600 }]} out={K.mul - 8} />
    {f >= K.mul - 2 && f < K.c5 + 2 && (
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, height: 600, opacity: 1 - ease(f, K.c5 - 6, K.c5) }}>
        <Kinetic f={f} a={K.mul - 2} top={0} size={58} segs={[{ t: "معدل استخدامك اليومي", c: C.ink2, w: 600 }]} />
        <div dir="rtl" style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontSize: 250, fontWeight: 700, color: C.ink, lineHeight: 1.1, transform: `scale(${sp(f, at("S3", "اثنين") - 2, 260, 10)}) rotate(${(1 - Math.min(1, sp(f, at("S3", "اثنين") - 2, 260, 10))) * -12}deg)` }}>
          × <span style={{ color: C.orange, textShadow: `0 0 80px ${C.orange}` }}>٢٫٥</span>
        </div>
        <Kinetic f={f} a={K.ex - 8} top={400} size={48} segs={[{ t: "= سنين عمرك على الشاشة", w: 600 }]} />
      </div>
    )}
    {f >= K.ex - 2 &&
      f < K.c5 + 2 &&
      EXAMPLES.map(([h, y], i) => {
        const a = K.ex + i * EX_STEP;
        if (f < a) return null;
        const k = sp(f, a, 220, 14);
        const active = f < a + EX_STEP || i === 2;
        return (
          <div key={h} dir="rtl" style={{ position: "absolute", top: 1020 + i * 150, left: 130, right: 130, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 36px 24px", borderRadius: 30, background: active ? "rgba(40,20,6,0.85)" : "rgba(16,18,24,0.8)", border: `2px solid ${active ? C.orange : C.line}`, fontFamily: SANS, fontWeight: 700, transform: `translateX(${(1 - k) * -160}px) rotate(${(1 - k) * -4}deg)`, opacity: Math.min(1, k * 1.3) * (1 - ease(f, K.c5 - 6, K.c5)), boxShadow: active ? `0 0 40px ${C.orange}44` : "none" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 52, color: C.ink }}>
              <Icon name="phone" size={44} color={active ? C.orange : C.ink2} />
              {ar(h)} ساعات
            </span>
            <span style={{ fontSize: 60, color: C.orange }}>{y} سنة</span>
          </div>
        );
      })}

    {/* S4 */}
    <Kinetic f={f} a={K.c5 + 2} top={210} size={80} segs={[{ t: "بس" }, { t: "الخبر الزين؟", c: C.green }]} out={K.every - 4} />
    <Kinetic f={f} a={K.every - 2} top={210} size={80} icon="clock" iconColor={C.green} segs={[{ t: "ساعة وحدة" }, { t: "أقل يومياً", c: C.ink2, w: 600, s: 58 }]} out={end("S4") - 6} />
    {f >= K.two - 2 && f < end("S4") + 2 && (
      <div dir="rtl" style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 104, color: C.green, textShadow: `0 0 60px ${C.green}`, transform: `scale(${sp(f, K.two - 2, 240, 11)})`, opacity: 1 - ease(f, end("S4") - 6, end("S4")) }}>
        = سنتين ونص
      </div>
    )}
    <Kinetic f={f} a={K.life - 4} top={1600} size={60} icon="spark" iconColor={C.green} segs={[{ t: "وقتك ملكك." }, { t: "استرده.", c: C.green }]} out={end("S4") - 2} />
  </>
);

// ---------------------------------------------------------------- transitions + finishing
const CUTS = [K.c2, K.c3, K.c4, K.c5];
const cutBlur = (f: number) => {
  let b = 0;
  CUTS.forEach((c) => {
    const d = f - c;
    if (d > -7 && d < 7) b = Math.max(b, 1 - Math.abs(d) / 7);
  });
  return b;
};
const impactPunch = (f: number) => {
  let s = 0;
  [K.drop + 1, K.work, at("S3", "اثنين")].forEach((a) => {
    if (f >= a && f < a + 10) s = Math.max(s, 1 - (f - a) / 10);
  });
  return s;
};

const Finish: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.22, background: `radial-gradient(ellipse at ${50 + Math.sin(f / 70) * 30}% ${20 + Math.cos(f / 90) * 10}%, ${f >= K.c5 ? "rgba(61,220,151,0.5)" : "rgba(255,122,26,0.45)"} 0%, rgba(0,0,0,0) 45%)` }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.78) 100%)" }} />
    <AbsoluteFill
      style={{
        opacity: 0.08,
        backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 9}'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>")`,
      }}
    />
    <AbsoluteFill style={{ opacity: cutBlur(f) * 0.6, background: "repeating-linear-gradient(90deg, rgba(255,255,255,0) 0px, rgba(255,255,255,0.10) 30px, rgba(255,255,255,0) 90px)", filter: "blur(6px)" }} />
  </AbsoluteFill>
);

const Outro: React.FC<{ f: number }> = ({ f }) => {
  const s0 = K.c6;
  if (f < s0 - 6) return null;
  const k = sp(f, s0 + 4, 120, 16);
  const shine = interpolate(f, [s0 + 14, s0 + 44], [-60, 160], clamp);
  return (
    <AbsoluteFill style={{ background: `rgba(5,6,10,${0.86 * ease(f, s0 - 6, s0 + 8)})` }}>
      <AbsoluteFill style={{ opacity: ease(f, s0 - 4, s0 + 8) * (1 - ease(f, T - 10, T)) }}>
        <div style={{ position: "absolute", left: 540 - 230, top: 540, width: 460, height: 460, transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 1.5) }}>
          <Img src={staticFile("brand/logo-white.png")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(110deg, transparent ${shine - 20}%, rgba(255,255,255,0.55) ${shine}%, transparent ${shine + 20}%)`, mixBlendMode: "overlay" }} />
        </div>
        <Kinetic f={f} a={s0 + 12} top={1090} size={60} segs={[{ t: "وقتك أغلى من إنك" }, { t: "تضيّعه", c: C.orange }]} />
        <Kinetic f={f} a={at("E", "وارجع") - 2} top={1250} size={42} icon="cal" iconColor={C.ink2} segs={[{ t: "احفظه… وقارن رقمك بعد شهر", c: C.ink2, w: 600 }]} />
      </AbsoluteFill>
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

export const PhoneYears: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const blur = cutBlur(f);
  const punch = impactPunch(f);
  const flashIn = f < K.c1 ? ease(f, K.c1 - 8, K.c1) : 1 - ease(f, K.c1, K.c1 + 14);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ filter: blur > 0.01 ? `blur(${blur * 14}px)` : undefined, transform: `scale(${1 + punch * 0.035 + blur * 0.06})` }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 32, near: 0.05, far: 60, position: [0, 0.75, 11] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
          <World f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1 + punch * 0.02})` }}>
        <Overlays f={f} />
      </AbsoluteFill>
      {f > K.c1 - 10 && f < K.c1 + 16 && <AbsoluteFill style={{ background: C.orange, opacity: flashIn * 0.9 }} />}
      <Outro f={f} />
      <Finish f={f} />

      <Score />
      <Voices timeline={TL} SceneVoice={SceneVoice} />
      <Sfx name="riser" at={K.drop - 26} gain={0.4} />
      <Sfx name="impact" at={K.drop + 1} gain={0.9} />
      <Sfx name="whoosh" at={K.c1 - 14} gain={0.6} />
      <Sfx name="pop" at={K.five - 2} gain={0.4} />
      {Array.from({ length: 8 }).map((_, i) => (
        <Sfx key={`c${i}`} name="tick" at={K.count + i * 8} gain={0.35} />
      ))}
      {CUTS.map((c) => (
        <Sfx key={`w${c}`} name="whoosh" at={c - 8} gain={0.5} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <Sfx key={`d${i}`} name="tick" at={K.six + i * 5} gain={0.3} />
      ))}
      <Sfx name="thud" at={K.seventy} gain={0.6} />
      <Sfx name="tick" at={K.twelve} gain={0.4} />
      <Sfx name="thud" at={K.half} gain={0.5} />
      <Sfx name="pop" at={K.eight - 2} gain={0.35} />
      <Sfx name="pop" at={K.days5 - 6} gain={0.35} />
      <Sfx name="pop" at={K.y35 - 6} gain={0.35} />
      <Sfx name="impact" at={K.work - 1} gain={0.75} />
      <Sfx name="swish" at={TOWER0} gain={0.45} />
      <Sfx name="check" at={K.avg - 2} gain={0.45} />
      <Sfx name="impact" at={at("S3", "اثنين") - 1} gain={0.45} />
      {[0, 1, 2].map((i) => (
        <Sfx key={`e${i}`} name="pop" at={K.ex + i * EX_STEP} gain={0.4} />
      ))}
      <Sfx name="sparkle" at={K.two - 2} gain={0.55} />
      <Sfx name="whoosh" at={K.c6 - 6} gain={0.4} />
      <Sfx name="ding" at={K.c6 + 10} gain={0.5} />
    </AbsoluteFill>
  );
};

export const PhoneYearsThumb: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 60%, #1a1208 0%, ${C.bg} 70%)` }}>
    <div style={{ position: "absolute", bottom: 330, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 70 }}>
      {(
        [
          [8.33, C.blue, "work"],
          [12.5, C.orange, "phone"],
        ] as [number, string, string][]
      ).map(([n, c, ic]) => (
        <div key={ic} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Icon name={ic} size={90} color={c} glow />
          <div style={{ display: "flex", flexDirection: "column-reverse", gap: 8 }}>
            {Array.from({ length: Math.ceil(n) }).map((_, i) => (
              <div key={i} style={{ width: 170, height: 52, borderRadius: 12, background: c, boxShadow: `0 0 30px ${c}66` }} />
            ))}
          </div>
        </div>
      ))}
    </div>
    <div dir="rtl" style={{ position: "absolute", top: 170, left: 50, right: 50, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 124, color: C.ink, lineHeight: 1.15 }}>
      <span style={{ color: C.orange }}>جوالك</span> <span style={{ color: C.ink2, fontSize: 96 }}>&gt;</span>
      <br />
      <span style={{ color: C.blue }}>وظيفتك</span>
    </div>
  </AbsoluteFill>
);
