import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing, staticFile, Img } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SANS } from "./kit";

// 5-second test: two original Dabbirha 3D characters (Saudi guy in shemagh + screen-head assistant)
// at a night desk. Built from primitives with Three.js, no external assets.

const C = {
  teal: "#199398",
  navy: "#153E6C",
  skin: "#d7a27a",
  thobe: "#f2efe8",
  ink: "#0d1424",
};

const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.33, 1, 0.68, 1) });

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function useCityTexture() {
  return useMemo(() => {
    const W = 1024;
    const H = 768;
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0b1430");
    sky.addColorStop(0.6, "#1d2550");
    sky.addColorStop(1, "#3a2a55");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    const r = seeded(7);
    for (let layer = 0; layer < 3; layer++) {
      let x = -20;
      while (x < W) {
        const bw = 50 + r() * 90;
        const bh = H * (0.35 + r() * 0.5) * (1 - layer * 0.18);
        const top = H - bh;
        g.fillStyle = ["#121a38", "#161f42", "#1b2349"][layer];
        g.fillRect(x, top, bw, bh);
        for (let wy = top + 10; wy < H - 6; wy += 16) {
          for (let wx = x + 6; wx < x + bw - 8; wx += 13) {
            if (r() < 0.45) {
              const warm = r() < 0.7;
              g.fillStyle = warm ? `rgba(255,${190 + r() * 50},${110 + r() * 60},${0.55 + r() * 0.45})` : `rgba(140,200,255,${0.4 + r() * 0.4})`;
              g.fillRect(wx, wy, 7, 9);
            }
          }
        }
        x += bw + 4 + r() * 10;
      }
    }
    // soft blur = depth of field on the background
    const c2 = document.createElement("canvas");
    c2.width = W;
    c2.height = H;
    const g2 = c2.getContext("2d")!;
    g2.filter = "blur(5px)";
    g2.drawImage(c, 0, 0);
    const t = new THREE.CanvasTexture(c2);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

function useShemaghTexture() {
  return useMemo(() => {
    const S = 256;
    const c = document.createElement("canvas");
    c.width = S;
    c.height = S;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f4f1ec";
    g.fillRect(0, 0, S, S);
    g.fillStyle = "#c4252c";
    const step = 32;
    for (let i = 0; i < S; i += step) {
      g.fillRect(i, 0, 9, S);
      g.fillRect(0, i, S, 9);
    }
    g.fillStyle = "#9e1c22";
    for (let i = 0; i < S; i += step) for (let j = 0; j < S; j += step) g.fillRect(i, j, 9, 9);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.6, 1.6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

const CameraRig: React.FC<{ f: number }> = ({ f }) => {
  const { camera } = useThree();
  // shot A: two-shot push-in; shot B: close on the assistant; shot C: close on the guy's reaction
  let pos: [number, number, number];
  let look: [number, number, number];
  if (f < 22) {
    const p = ease(f, 0, 22);
    pos = [interpolate(p, [0, 1], [-0.3, 0]), 2.0, interpolate(p, [0, 1], [10.5, 9.4])];
    look = [0, 1.25, 0];
  } else if (f < 98) {
    const p = ease(f, 22, 98);
    pos = [interpolate(p, [0, 1], [-0.2, 0.05]), 2.0, interpolate(p, [0, 1], [4.9, 4.4])];
    look = [0.85, 1.7, 0];
  } else {
    const p = ease(f, 98, 150);
    pos = [interpolate(p, [0, 1], [-0.25, -0.45]), 2.05, interpolate(p, [0, 1], [4.6, 4.0])];
    look = [-0.9, 1.8, 0];
  }
  camera.position.set(...pos);
  camera.lookAt(...look);
  return null;
};

const Lights: React.FC = () => (
  <>
    <hemisphereLight args={["#9fb4ff", "#3a2030", 0.55]} />
    <directionalLight position={[3, 5, 5]} intensity={2.2} color="#ffd9b0" castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-4, 3, -4]} intensity={2.4} color="#6fd3ff" />
    <pointLight position={[0, 1.4, 1.2]} intensity={3} distance={4} color={C.teal} />
  </>
);

const Backdrop: React.FC = () => {
  const city = useCityTexture();
  const bulbs = Array.from({ length: 16 }, (_, i) => i);
  return (
    <group>
      <mesh position={[0, 2.2, -4]}>
        <planeGeometry args={[16, 12]} />
        <meshBasicMaterial map={city} toneMapped={false} />
      </mesh>
      {/* window frame bars */}
      {[-3.2, 0, 3.2].map((x) => (
        <mesh key={x} position={[x, 2.2, -3.8]}>
          <boxGeometry args={[0.12, 12, 0.1]} />
          <meshStandardMaterial color="#0a0f1e" />
        </mesh>
      ))}
      {/* string lights */}
      {bulbs.map((i) => {
        const x = -5 + i * 0.66;
        const y = 4.1 - Math.sin((i / 15) * Math.PI) * 0.5;
        return (
          <mesh key={i} position={[x, y, -2.6]}>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color="#ffd59a" toneMapped={false} />
          </mesh>
        );
      })}
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#1a1426" />
      </mesh>
    </group>
  );
};

const Desk: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <mesh position={[0, 0.55, 0.6]} castShadow receiveShadow>
      <boxGeometry args={[5.2, 0.14, 1.6]} />
      <meshStandardMaterial color="#6b4a33" roughness={0.45} />
    </mesh>
    <mesh position={[0, 0, 1.3]}>
      <boxGeometry args={[5.0, 1.1, 0.08]} />
      <meshStandardMaterial color="#3e2a1e" />
    </mesh>
    {/* laptop */}
    <group position={[0.2, 0.63, 0.75]} rotation={[0, -0.35, 0]}>
      <mesh>
        <boxGeometry args={[0.9, 0.03, 0.6]} />
        <meshStandardMaterial color="#c9cdd6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.3, -0.29]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.9, 0.58, 0.02]} />
        <meshStandardMaterial color="#c9cdd6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.3, -0.276]} rotation={[-0.25, Math.PI, 0]}>
        <planeGeometry args={[0.82, 0.5]} />
        <meshBasicMaterial color={f > 70 ? "#2fd3c9" : "#18606b"} toneMapped={false} />
      </mesh>
    </group>
    {/* mug */}
    <mesh position={[-1.9, 0.75, 0.9]} castShadow>
      <cylinderGeometry args={[0.13, 0.12, 0.28, 20]} />
      <meshStandardMaterial color={C.teal} roughness={0.4} />
    </mesh>
  </group>
);

// Saudi guy in thobe + shemagh
const Guy: React.FC<{ f: number }> = ({ f }) => {
  const shemagh = useShemaghTexture();
  const blink = [38, 112].some((b) => f >= b && f < b + 5) ? 0.12 : 1;
  const surprise = ease(f, 108, 122);
  const turn = interpolate(f, [0, 60, 100], [0.25, 0.45, 0.4], { extrapolateRight: "clamp" });
  const tilt = Math.sin(f / 22) * 0.03 + surprise * 0.12;
  const breathe = Math.sin(f / 18) * 0.015;
  const mouthOpen = surprise > 0 ? 0.4 + surprise * 0.7 : 0.25;
  const brow = 0.36 + surprise * 0.07;
  const look = interpolate(f, [0, 30, 60], [0, 0.04, 0.05], { extrapolateRight: "clamp" });
  return (
    <group position={[-0.9, 0, 0]} rotation={[0, turn, 0]}>
      {/* body */}
      <mesh position={[0, 0.75 + breathe, 0]} castShadow>
        <capsuleGeometry args={[0.62, 0.9, 8, 24]} />
        <meshStandardMaterial color={C.thobe} roughness={0.8} />
      </mesh>
      {/* arms resting on desk */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.55, 0.78, 0.45]} rotation={[1.25, 0, s * -0.25]} castShadow>
          <capsuleGeometry args={[0.15, 0.45, 6, 16]} />
          <meshStandardMaterial color={C.thobe} roughness={0.8} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.42, 0.68, 0.85]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color={C.skin} roughness={0.6} />
        </mesh>
      ))}
      {/* head */}
      <group position={[0, 1.95 + breathe, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow>
          <sphereGeometry args={[0.6, 40, 40]} />
          <meshStandardMaterial color={C.skin} roughness={0.55} />
        </mesh>
        {/* shemagh dome */}
        <mesh position={[0, 0.1, -0.04]} scale={[1.04, 1, 1.04]}>
          <sphereGeometry args={[0.66, 40, 40, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
          <meshStandardMaterial map={shemagh} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        {/* side drapes */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.62, -0.45, -0.05]} rotation={[0.05, 0, s * 0.08]} castShadow>
            <boxGeometry args={[0.1, 1.05, 0.7]} />
            <meshStandardMaterial map={shemagh} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, -0.25, -0.5]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[1.25, 1.2, 0.1]} />
          <meshStandardMaterial map={shemagh} roughness={0.9} />
        </mesh>
        {/* igal */}
        {[0.42, 0.5].map((y) => (
          <mesh key={y} position={[0, y, -0.03]} rotation={[Math.PI / 2 - 0.12, 0, 0]}>
            <torusGeometry args={[0.47 - (y - 0.42) * 0.6, 0.045, 12, 48]} />
            <meshStandardMaterial color="#111" roughness={0.5} />
          </mesh>
        ))}
        {/* eyes */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.21, 0.05, 0.5]} scale={[1, blink, 1]}>
            <mesh>
              <sphereGeometry args={[0.13, 24, 24]} />
              <meshStandardMaterial color="#fff" roughness={0.2} />
            </mesh>
            <mesh position={[look + 0.02, 0, 0.1]}>
              <sphereGeometry args={[0.065, 20, 20]} />
              <meshStandardMaterial color="#2a1a10" roughness={0.1} />
            </mesh>
            <mesh position={[look + 0.05, 0.03, 0.155]}>
              <sphereGeometry args={[0.018, 10, 10]} />
              <meshBasicMaterial color="#fff" />
            </mesh>
          </group>
        ))}
        {/* brows */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.21, brow - 0.12, 0.55]} rotation={[0, 0, s * (0.12 - surprise * 0.2)]}>
            <boxGeometry args={[0.2, 0.045, 0.04]} />
            <meshStandardMaterial color="#1c120c" />
          </mesh>
        ))}
        {/* nose */}
        <mesh position={[0, -0.08, 0.6]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshStandardMaterial color="#c98f68" roughness={0.6} />
        </mesh>
        {/* beard + moustache */}
        <mesh position={[0, -0.33, 0.4]} scale={[0.8, 0.5, 0.55]}>
          <sphereGeometry args={[0.36, 24, 24, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
          <meshStandardMaterial color="#1e140e" roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.19, 0.57]} scale={[1, 0.35, 0.5]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#1e140e" />
        </mesh>
        {/* mouth */}
        <mesh position={[0, -0.28, 0.56]} scale={[1, mouthOpen, 0.5]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#3b1010" />
        </mesh>
      </group>
    </group>
  );
};

// screen-head assistant in Dabbirha colors
const Bot: React.FC<{ f: number }> = ({ f }) => {
  const talking = f > 18 && f < 98;
  const env = talking ? Math.abs(Math.sin(f * 0.55)) * (0.6 + 0.4 * Math.sin(f * 0.17)) : 0;
  const bob = Math.sin(f / 10) * 0.04 * (talking ? 1 : 0.4);
  const enter = ease(f, 0, 18);
  const happy = ease(f, 96, 110);
  const turn = interpolate(f, [0, 150], [-0.45, -0.35]);
  return (
    <group position={[0.95, -0.4 + enter * 0.4, 0.1]} rotation={[0, turn, 0]}>
      {/* body / suit */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <capsuleGeometry args={[0.5, 0.6, 8, 24]} />
        <meshStandardMaterial color={C.navy} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.98, 0.47]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.12, 0.45, 0.04]} />
        <meshStandardMaterial color={C.teal} />
      </mesh>
      {/* head */}
      <group position={[0, 1.75 + bob, 0]} rotation={[Math.sin(f / 14) * 0.04, 0, Math.sin(f / 19) * 0.05]}>
        <mesh castShadow geometry={new RoundedBoxGeometry(1.35, 1.05, 0.95, 6, 0.2)}>
          <meshStandardMaterial color={C.teal} roughness={0.35} metalness={0.1} />
        </mesh>
        {/* rounded edges hint */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 0.12, 24]} />
            <meshStandardMaterial color={C.navy} roughness={0.4} />
          </mesh>
        ))}
        {/* screen */}
        <mesh position={[0, 0, 0.48]}>
          <planeGeometry args={[1.12, 0.82]} />
          <meshStandardMaterial color="#05070d" roughness={0.7} metalness={0} />
        </mesh>
        {/* eyes: happy arcs */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.24, 0.1, 0.49]} rotation={[0, 0, 0]} scale={[1, 1 + happy * 0.15, 1]}>
            <torusGeometry args={[0.1, 0.028, 10, 24, Math.PI]} />
            <meshBasicMaterial color="#e9fffd" toneMapped={false} />
          </mesh>
        ))}
        {/* cheeks */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.4, -0.08, 0.485]}>
            <circleGeometry args={[0.06, 20]} />
            <meshBasicMaterial color="#ff7f8a" transparent opacity={0.8} toneMapped={false} />
          </mesh>
        ))}
        {/* mouth */}
        <mesh position={[0, -0.17, 0.49]} scale={[1, 0.25 + env * 1.1 + happy * 0.2, 1]}>
          <circleGeometry args={[0.09, 24]} />
          <meshBasicMaterial color="#e9fffd" toneMapped={false} />
        </mesh>
        {/* antenna */}
        <mesh position={[0, 0.66, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.28, 10]} />
          <meshStandardMaterial color={C.navy} />
        </mesh>
        <mesh position={[0, 0.83, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshBasicMaterial color={talking && Math.floor(f / 6) % 2 ? "#7ff7ee" : "#2fd3c9"} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

const LINE = ["رجعت؟", "جهّزت", "لك", "فيديوهات", "الأسبوع", "كلها."];
const LINE2 = ["كلها؟!"];

const Overlay: React.FC<{ f: number }> = ({ f }) => {
  const shown = Math.min(LINE.length, Math.floor(interpolate(f, [22, 92], [0, LINE.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const card = f >= 98 ? 0 : ease(f, 70, 86);
  const tag = (t: string, color: string, p: number, style: React.CSSProperties) => (
    <div dir="rtl" style={{ position: "absolute", ...style, padding: "8px 22px 12px", borderRadius: 40, background: "rgba(10,16,30,0.72)", border: `2px solid ${color}`, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 32, opacity: p, scale: String(0.85 + p * 0.15) }}>
      <span style={{ color }}>●</span> {t}
    </div>
  );
  return (
    <AbsoluteFill>
      {f < 22 && tag("أنا", "#ffb36b", ease(f, 4, 14), { top: 560, left: 190 })}
      {f < 22 && tag("مساعد دبّرها", "#5fe0d6", ease(f, 8, 18), { top: 520, right: 150 })}
      {f >= 22 && f < 98 && tag("مساعد دبّرها", "#5fe0d6", 1, { top: 140, right: 70 })}
      {f >= 98 && tag("أنا", "#ffb36b", 1, { top: 140, left: 70 })}
      <div dir="rtl" style={{ position: "absolute", top: 260, left: 330, right: 60, padding: "22px 30px 26px", borderRadius: 30, background: "rgba(8,14,28,0.82)", border: "2px solid rgba(95,224,214,0.5)", color: "#fff", fontFamily: SANS, opacity: card, translate: `0px ${(1 - card) * 40}px`, boxShadow: "0 20px 60px rgba(0,0,0,0.45)" }}>
        <div style={{ fontSize: 30, color: "#8fb6c9", fontWeight: 600 }}>هذا الأسبوع</div>
        <div style={{ fontSize: 44, fontWeight: 700, marginTop: 6 }}>٧ فيديوهات جاهزة</div>
        <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
          {Array.from({ length: 7 }, (_, i) => (
            <div key={i} style={{ flex: 1, height: 56, borderRadius: 12, background: i < 7 ? "#1d3550" : "#222", border: "2px solid #2b4d6e", opacity: ease(f, 76 + i * 2, 84 + i * 2) }} />
          ))}
        </div>
        <div style={{ fontSize: 30, color: "#ffd27a", fontWeight: 700, marginTop: 16 }}>⏳ بانتظار موافقتك</div>
      </div>
      <div dir="rtl" style={{ position: "absolute", bottom: 300, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.28em", fontFamily: SANS, fontWeight: 700, fontSize: 70, color: "#fff", textShadow: "0 4px 18px rgba(0,0,0,0.7)" }}>
        {f >= 104 ? LINE2.map((w) => <span key={w} style={{ color: "#ffb36b", scale: String(0.8 + ease(f, 104, 114) * 0.2) }}>{w}</span>) : LINE.map((w, i) => (
          <span key={i} style={{ opacity: i < shown ? 1 : 0, color: i === shown - 1 ? "#5fe0d6" : "#fff" }}>{w}</span>
        ))}
      </div>
      <Img src={staticFile("brand/logo-mark-white.png")} style={{ position: "absolute", bottom: 90, left: "50%", width: 170, translate: "-50% 0", opacity: 0.85 }} />
    </AbsoluteFill>
  );
};

export const Toon3DTest: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const fade = ease(f, 0, 10);
  return (
    <AbsoluteFill style={{ background: "#070b18" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 38, near: 0.1, far: 100, position: [0, 1.6, 7] }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
          <CameraRig f={f} />
          <Lights />
          <Backdrop />
          <Desk f={f} />
          <Guy f={f} />
          <Bot f={f} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Overlay f={f} />
    </AbsoluteFill>
  );
};
