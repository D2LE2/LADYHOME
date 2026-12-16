"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useState } from "react";
import * as THREE from "three";
import { properties } from "@/lib/properties";
import { Environment } from "../site/scene";
import { PropertyBody } from "../site/models";

/** Progreso del recorrido (0 = vista aérea · 1 = vista final). Lo escribe el scroll. */
export const arrival = { p: 0, smooth: 0 };

/** Posición en pantalla de cada hogar (la lee la capa de pines en HTML). */
export const pins = new Map<string, { x: number; y: number; vis: number; dist: number }>();

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
type Key = { p: number; pos: THREE.Vector3; tgt: THREE.Vector3 };

/**
 * Guion de cámara:
 *  0.00–0.08 vista aérea casi cenital
 *  0.08–0.46 vuelta completa de 360° alrededor del terreno
 *  0.46–0.62 baja a la calle frente al portón
 *  0.62–0.70 cruza el portón (bienvenida)
 *  0.70–0.97 avenida de palmas y paseo frente a cada hogar
 *  0.97–1.00 se eleva para ver todo
 */
function script(): Key[] {
  const k: Key[] = [];
  const a0 = -0.2;
  const C = V(2, 0, 2);
  k.push({ p: 0, pos: V(Math.sin(a0) * 34, 140, Math.cos(a0) * 34 + 2), tgt: C.clone() });
  const N = 22;
  for (let i = 1; i <= N; i++) {
    const u = i / N;
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    const a = a0 + Math.PI * 2 * e;
    const grow = THREE.MathUtils.smoothstep(u, 0, 0.35);
    const r = THREE.MathUtils.lerp(34, 86, grow);
    const h = THREE.MathUtils.lerp(140, 38, grow);
    k.push({ p: 0.08 + u * 0.38, pos: V(Math.sin(a) * r + C.x, h, Math.cos(a) * r + C.z), tgt: C.clone() });
  }
  k.push({ p: 0.53, pos: V(-30, 14, 72), tgt: V(-18, 3, 38) });
  k.push({ p: 0.6, pos: V(-18, 3.6, 58), tgt: V(-18, 4, 38) });
  k.push({ p: 0.66, pos: V(-18, 2.8, 42), tgt: V(-18, 2.6, 24) });
  k.push({ p: 0.71, pos: V(-18, 2.5, 28), tgt: V(-17, 2.2, 12) });
  k.push({ p: 0.75, pos: V(-17.5, 2.5, 15), tgt: V(-6, 1.8, 6) });
  // mobile home
  k.push({ p: 0.79, pos: V(-7, 2.7, 14.5), tgt: V(-4, 1.8, -1) });
  // trailer Eagle
  k.push({ p: 0.83, pos: V(20, 3.4, 17), tgt: V(16.5, 1.6, 1) });
  k.push({ p: 0.86, pos: V(30, 3, 9), tgt: V(28, 2, -8) });
  // casa beige
  k.push({ p: 0.89, pos: V(24, 2.9, -7.5), tgt: V(22, 2.2, -22) });
  // fifth wheel
  k.push({ p: 0.92, pos: V(7, 2.7, -8.5), tgt: V(6, 1.8, -21) });
  // casa 2
  k.push({ p: 0.95, pos: V(-20, 3.2, -5.5), tgt: V(-24, 2.2, -21) });
  k.push({ p: 1, pos: V(-30, 36, 46), tgt: V(2, 0, -6) });
  return k;
}

/** Momentos en que la cámara se detiene frente a cada hogar. */
export const STOPS: { slug: string; p: number }[] = [
  { slug: "mobile-home", p: 0.79 },
  { slug: "trailer-eagle", p: 0.83 },
  { slug: "casa-beige", p: 0.89 },
  { slug: "trailer-2", p: 0.92 },
  { slug: "casa-2", p: 0.95 },
];

const KEYS = script();
const posCurve = new THREE.CatmullRomCurve3(
  KEYS.map((k) => k.pos),
  false,
  "centripetal",
);
const tgtCurve = new THREE.CatmullRomCurve3(
  KEYS.map((k) => k.tgt),
  false,
  "centripetal",
);

/** Convierte progreso p en parámetro de curva (por índice de keyframe), con freno suave en cada uno. */
function param(p: number) {
  const n = KEYS.length - 1;
  if (p <= 0) return 0;
  if (p >= 1) return 1;
  let i = 0;
  while (i < n - 1 && KEYS[i + 1].p < p) i++;
  const a = KEYS[i].p;
  const b = KEYS[i + 1].p;
  let f = (p - a) / (b - a);
  // las paradas frente a cada hogar se sienten como un "respiro"
  const isStop = i >= 23 && i + 1 < n;
  if (isStop) f = f * f * (3 - 2 * f);
  return (i + f) / n;
}

function Rig({ onReady }: { onReady?: () => void }) {
  const { camera, size } = useThree();
  const s = useMemo(() => ({ p: -1, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), tmp: new THREE.Vector3(), first: true }), []);
  useFrame((state, dt) => {
    const goal = arrival.p;
    s.p = s.p < 0 ? goal : THREE.MathUtils.damp(s.p, goal, 4.2, Math.min(dt, 0.05));
    arrival.smooth = s.p;
    const t = param(s.p);
    posCurve.getPoint(t, s.pos);
    tgtCurve.getPoint(t, s.tgt);
    // en pantallas verticales la cámara se aleja un poco frente a cada hogar para que quepa entero
    const aspect = size.width / size.height;
    if (aspect < 1) {
      const pull = THREE.MathUtils.smoothstep(s.p, 0.7, 0.75) * (1 - THREE.MathUtils.smoothstep(s.p, 0.96, 1)) * (1 / aspect - 1) * 0.9;
      s.tmp.subVectors(s.pos, s.tgt).multiplyScalar(pull);
      s.pos.add(s.tmp);
      s.pos.y += pull * 2.5;
    }
    // respiración lenta en la vista aérea mientras nadie hace scroll
    const d = 1 - Math.min(1, s.p * 12);
    const k = state.clock.elapsedTime * 0.12;
    s.pos.x += Math.sin(k) * 5 * d;
    s.pos.z += Math.cos(k * 0.9) * 4 * d;
    camera.position.copy(s.pos);
    camera.lookAt(s.tgt);
    const cam = camera as THREE.PerspectiveCamera;
    const fov = s.p < 0.55 ? 36 : THREE.MathUtils.lerp(36, 54, THREE.MathUtils.smoothstep(s.p, 0.55, 0.7)) - THREE.MathUtils.smoothstep(s.p, 0.97, 1) * 16;
    if (Math.abs(cam.fov - fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    for (const p of properties) {
      const top = p.kind === "house" ? 6.4 : p.kind === "mobile" ? 5 : 4.6;
      s.tmp.set(p.pos[0], top, p.pos[1]);
      const dist = s.tmp.distanceTo(camera.position);
      s.tmp.project(camera);
      const on = s.tmp.z < 1 && Math.abs(s.tmp.x) < 1.05 && Math.abs(s.tmp.y) < 1.05;
      pins.set(p.slug, { x: ((s.tmp.x + 1) / 2) * size.width, y: ((1 - s.tmp.y) / 2) * size.height, vis: on ? 1 : 0, dist });
    }
    if (s.first) {
      s.first = false;
      onReady?.();
    }
  });
  return null;
}

export default function ArrivalStage({ running = true, onReady }: { running?: boolean; onReady?: () => void }) {
  const [hq] = useState(() => window.matchMedia("(min-width: 768px) and (pointer: fine)").matches && (navigator.hardwareConcurrency ?? 8) > 4);
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      shadows={hq ? "soft" : false}
      dpr={hq ? [1, 1.75] : [1, 1.5]}
      camera={{ position: [0, 140, 40], fov: 36, near: 0.5, far: 1000 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      className="!absolute inset-0"
    >
      <Environment shadows={hq} fog={[260, 700]} />
      {properties.map((p) => (
        <group key={p.slug} position={[p.pos[0], 0, p.pos[1]]} rotation-y={p.rot}>
          <PropertyBody p={p} />
        </group>
      ))}
      <Rig onReady={onReady} />
    </Canvas>
  );
}
