"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { properties, type Property } from "@/lib/properties";
import { asphaltTex, lawnTex, mulchTex, paverTex, stoneTex } from "../ui/textures";
import { Palm } from "./models";

/**
 * Paisajismo del terreno (ilustración): césped con franjas, caminos de adoquín,
 * setos, palmas reales en la entrada, flores, faroles y portón de piedra.
 * Coordenadas: sur (+z) = calle; el portón está en x = -18, z = 38.
 */

export const GATE = { x: -18, z: 38 };
/** Tramos del camino (centro x/z, ancho w, fondo d). */
export const LANES: { x: number; z: number; w: number; d: number }[] = [
  { x: -18, z: 25, w: 5, d: 30 }, // entrada: portón → z 10
  { x: 6, z: 10, w: 53, d: 5 }, // calle interna delantera
  { x: 30, z: -0.5, w: 5, d: 26 }, // lateral este
  { x: 1.5, z: -11, w: 62, d: 5 }, // calle interna trasera
];

const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpS = new THREE.Vector3();
const tmpP = new THREE.Vector3();
const tmpE = new THREE.Euler();
const tmpC = new THREE.Color();

type Inst = { p: [number, number, number]; s?: [number, number, number]; r?: number; c?: string };

/** InstancedMesh sencillo para cientos de piezas iguales. */
function Many({ items, children, cast = true }: { items: Inst[]; children: React.ReactNode; cast?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    items.forEach((it, i) => {
      tmpP.set(...it.p);
      tmpQ.setFromEuler(tmpE.set(0, it.r ?? 0, 0));
      tmpS.set(...(it.s ?? [1, 1, 1]));
      tmpM.compose(tmpP, tmpQ, tmpS);
      m.setMatrixAt(i, tmpM);
      if (it.c) m.setColorAt(i, tmpC.set(it.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow={cast} receiveShadow>
      {children}
    </instancedMesh>
  );
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

function Plane({ x, z, w, d, map, y = 0.02, color = "#ffffff", rough = 0.95 }: { x: number; z: number; w: number; d: number; map?: THREE.Texture; y?: number; color?: string; rough?: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[x, y, z]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial map={map} color={color} roughness={rough} />
    </mesh>
  );
}

function useTex(make: () => THREE.Texture, rx: number, rz: number) {
  return useMemo(() => {
    const t = make().clone();
    t.needsUpdate = true;
    t.repeat.set(rx, rz);
    return t;
  }, [make, rx, rz]);
}

function Lane({ x, z, w, d }: { x: number; z: number; w: number; d: number }) {
  const map = useTex(() => paverTex(1, 1), w / 2.4, d / 2.4);
  return (
    <group>
      {/* borde de piedra oscura */}
      <Plane x={x} z={z} w={w + 0.7} d={d + 0.7} y={0.025} color="#8c8170" />
      <Plane x={x} z={z} w={w} d={d} y={0.035} map={map} rough={0.8} />
    </group>
  );
}

function Lawn() {
  const map = useMemo(() => lawnTex(26), []);
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <circleGeometry args={[170, 72]} />
      <meshStandardMaterial map={map} roughness={0.95} />
    </mesh>
  );
}

export function Street() {
  const map = useTex(() => asphaltTex(1, 1), 90, 3);
  return (
    <group>
      <Plane x={0} z={48} w={340} d={10} y={0.03} map={map} rough={0.9} />
      {/* aceras */}
      {[42.3, 53.7].map((z) => (
        <Plane key={z} x={0} z={z} w={340} d={1.6} y={0.05} color="#dcd6cb" />
      ))}
      {Array.from({ length: 44 }).map((_, i) => (
        <Plane key={i} x={-172 + i * 8} z={48} w={3.2} d={0.16} y={0.04} color="#e6b93c" />
      ))}
      {/* conexión del portón */}
      <Lane x={GATE.x} z={40.6} w={7} d={3.2} />
    </group>
  );
}

let signTexture: THREE.CanvasTexture | null = null;
function signTex() {
  if (signTexture) return signTexture;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#121315";
  g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#c9a96e";
  g.lineWidth = 5;
  g.strokeRect(16, 16, 992, 224);
  g.fillStyle = "#f3eee4";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "italic 500 112px Georgia, 'Times New Roman', serif";
  g.fillText("Leydi's Home", 512, 112);
  g.fillStyle = "#c9a96e";
  g.font = "600 28px Arial, sans-serif";
  g.fillText("D A V E N P O R T   ·   F L O R I D A", 512, 196);
  signTexture = new THREE.CanvasTexture(c);
  signTexture.colorSpace = THREE.SRGBColorSpace;
  signTexture.anisotropy = 8;
  return signTexture;
}

function Lantern({ p, h = 0.55 }: { p: [number, number, number]; h?: number }) {
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[0.42, h, 0.42]} />
        <meshStandardMaterial color="#141516" emissive="#ffc879" emissiveIntensity={1.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, h + 0.08, 0]}>
        <coneGeometry args={[0.36, 0.22, 4]} />
        <meshStandardMaterial color="#141516" roughness={0.4} metalness={0.4} />
      </mesh>
    </group>
  );
}

/** Portón de piedra con muros curvos, linternas y letrero. */
export function GrandGate() {
  const tex = useMemo(() => signTex(), []);
  const stone = useTex(() => stoneTex(1, 1), 1, 2.4);
  const wall = useTex(() => stoneTex(1, 1), 4, 0.8);
  return (
    <group position={[GATE.x, 0, GATE.z]}>
      {[-3.9, 3.9].map((dx) => (
        <group key={dx} position={[dx, 0, 0]}>
          <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 4.6, 1.3]} />
            <meshStandardMaterial map={stone} roughness={0.85} />
          </mesh>
          <mesh position={[0, 4.7, 0]} castShadow>
            <boxGeometry args={[1.6, 0.22, 1.6]} />
            <meshStandardMaterial color="#e9e2d4" roughness={0.6} />
          </mesh>
          <Lantern p={[0, 4.82, 0]} />
          <pointLight position={[0, 5.2, 0.8]} intensity={6} distance={9} color="#ffc879" />
        </group>
      ))}
      {/* viga de hierro y letrero */}
      <mesh position={[0, 5.15, 0]} castShadow>
        <boxGeometry args={[7.2, 0.22, 0.26]} />
        <meshStandardMaterial color="#141516" roughness={0.45} metalness={0.5} />
      </mesh>
      {[-1.7, 1.7].map((dx) => (
        <mesh key={dx} position={[dx, 4.75, 0]}>
          <boxGeometry args={[0.05, 0.6, 0.05]} />
          <meshStandardMaterial color="#141516" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, 4.05, side * 0.05]} rotation-y={side === 1 ? 0 : Math.PI}>
          <planeGeometry args={[4.6, 1.15]} />
          <meshStandardMaterial map={tex} roughness={0.5} emissive="#ffffff" emissiveIntensity={0.08} emissiveMap={tex} />
        </mesh>
      ))}
      {/* muros bajos con jardinera */}
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 9.2, 0, 0.4]}>
          <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[9.4, 1.2, 0.8]} />
            <meshStandardMaterial map={wall} roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <boxGeometry args={[9.6, 0.12, 0.95]} />
            <meshStandardMaterial color="#e9e2d4" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.06, 1.3]} rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={[9.4, 1.8]} />
            <meshStandardMaterial map={mulchTex(3, 1)} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Cerca blanca con seto de boj por dentro. */
const FENCES: { x: number; z: number; len: number; rot: number }[] = [
  { x: 0, z: -32, len: 84, rot: 0 },
  { x: 42, z: 3, len: 70, rot: Math.PI / 2 },
  { x: -42, z: 3, len: 70, rot: Math.PI / 2 },
  { x: -32.3, z: 38, len: 19.4, rot: 0 },
  { x: 13.6, z: 38, len: 56.8, rot: 0 },
];

function FencesAndHedges() {
  const hedge = useMemo(() => {
    const out: Inst[] = [];
    for (const f of FENCES) {
      const n = Math.floor(f.len / 1.6);
      const inward = f.rot === 0 ? (f.z > 0 ? -1 : 1) : f.x > 0 ? -1 : 1;
      for (let i = 0; i <= n; i++) {
        const t = -f.len / 2 + (i / n) * f.len;
        const x = f.rot === 0 ? f.x + t : f.x + inward * 1.1;
        const z = f.rot === 0 ? f.z + inward * 1.1 : f.z + t;
        out.push({ p: [x, 0.75, z], s: [1.15, 1.0, 1.15] });
      }
    }
    return out;
  }, []);
  const posts = useMemo(() => {
    const out: Inst[] = [];
    for (const f of FENCES) {
      const n = Math.floor(f.len / 2.4);
      for (let i = 0; i <= n; i++) {
        const t = -f.len / 2 + (i / n) * f.len;
        out.push({ p: f.rot === 0 ? [f.x + t, 1.0, f.z] : [f.x, 1.0, f.z + t] });
      }
    }
    return out;
  }, []);
  return (
    <group>
      {FENCES.map((r, i) => (
        <mesh key={i} position={[r.x, 0.95, r.z]} rotation-y={r.rot} castShadow receiveShadow>
          <boxGeometry args={[r.len, 1.9, 0.08]} />
          <meshStandardMaterial color="#f6f6f3" roughness={0.5} />
        </mesh>
      ))}
      <Many items={posts}>
        <boxGeometry args={[0.16, 2.05, 0.16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.45} />
      </Many>
      <Many items={hedge}>
        <sphereGeometry args={[0.85, 12, 9]} />
        <meshStandardMaterial color="#3f6a2c" roughness={1} />
      </Many>
    </group>
  );
}

/** Faroles bajos a ambos lados de todos los caminos. */
function Bollards() {
  const items = useMemo(() => {
    const out: Inst[] = [];
    for (const l of LANES) {
      const along = l.w > l.d;
      const len = along ? l.w : l.d;
      const n = Math.floor(len / 7);
      for (let i = 0; i <= n; i++) {
        const t = -len / 2 + 1 + (i / Math.max(1, n)) * (len - 2);
        for (const s of [-1, 1]) {
          const x = along ? l.x + t : l.x + s * (l.w / 2 + 0.9);
          const z = along ? l.z + s * (l.d / 2 + 0.9) : l.z + t;
          out.push({ p: [x, 0.42, z] });
        }
      }
    }
    return out;
  }, []);
  return (
    <group>
      <Many items={items} cast={false}>
        <cylinderGeometry args={[0.11, 0.13, 0.84, 10]} />
        <meshStandardMaterial color="#1b1c1e" roughness={0.5} metalness={0.4} />
      </Many>
      <Many items={items.map((it) => ({ p: [it.p[0], 0.8, it.p[2]] as [number, number, number] }))} cast={false}>
        <cylinderGeometry args={[0.13, 0.13, 0.12, 10]} />
        <meshStandardMaterial color="#fff2d6" emissive="#ffc879" emissiveIntensity={2.2} />
      </Many>
    </group>
  );
}

/** Avenida de palmas reales a lo largo de la entrada. */
function PalmAlley() {
  const zs = [34, 28, 22, 16];
  return (
    <group>
      {zs.flatMap((z, i) =>
        [-1, 1].map((s) => (
          <group key={`${z}${s}`}>
            <Palm p={[GATE.x + s * 4.4, 0, z]} h={9.5} lean={0.02} rot={i * 1.3 + s} />
            <mesh rotation-x={-Math.PI / 2} position={[GATE.x + s * 4.4, 0.03, z]} receiveShadow>
              <circleGeometry args={[1.1, 24]} />
              <meshStandardMaterial map={mulchTex(1, 1)} roughness={1} />
            </mesh>
          </group>
        )),
      )}
    </group>
  );
}

const FLOWER = ["#f4f1ec", "#e85d8e", "#b05bd6", "#ffd25a", "#ff8a5c", "#f7a8c4"];

/** Jardinera frente a cada hogar: mantillo, arbustos redondos y flores. */
function Beds() {
  const data = useMemo(() => {
    const beds: { x: number; z: number; w: number; d: number; rot: number }[] = [];
    const shrubs: Inst[] = [];
    const flowers: Inst[] = [];
    const r = rng(77);
    for (const p of properties) {
      const f = frontOf(p);
      // cama alargada paralela a la fachada, a 1.4 m de ella
      const cx = p.pos[0] + f.nx * (f.half + 1.4);
      const cz = p.pos[1] + f.nz * (f.half + 1.4);
      const len = f.len * 0.9;
      const rot = Math.atan2(f.nx, f.nz);
      beds.push({ x: cx, z: cz, w: len, d: 1.6, rot });
      const tx = Math.cos(rot);
      const tz = -Math.sin(rot);
      const n = Math.floor(len / 1.6);
      for (let i = 0; i <= n; i++) {
        const t = -len / 2 + 0.6 + (i / n) * (len - 1.2);
        // dejar libre el paso a la puerta (centro)
        if (Math.abs(t - f.door) < 1.4) continue;
        const x = cx + tx * t;
        const z = cz + tz * t;
        shrubs.push({ p: [x, 0.45, z], s: [0.55 + r() * 0.2, 0.5 + r() * 0.15, 0.55 + r() * 0.2], c: r() > 0.5 ? "#3e6b2e" : "#4c7d37" });
        for (let k = 0; k < 6; k++) {
          const ox = (r() - 0.5) * 1.5;
          const oz = (r() - 0.5) * 1.2;
          flowers.push({ p: [x + tx * ox + f.nx * oz * 0.6, 0.22, z + tz * ox + f.nz * oz * 0.6], s: [1, 1, 1], c: FLOWER[Math.floor(r() * FLOWER.length)] });
        }
      }
    }
    return { beds, shrubs, flowers };
  }, []);
  const mulch = useMemo(() => mulchTex(4, 1), []);
  return (
    <group>
      {data.beds.map((b, i) => (
        <mesh key={i} rotation-x={-Math.PI / 2} rotation-z={b.rot} position={[b.x, 0.04, b.z]} receiveShadow>
          <planeGeometry args={[b.w, b.d]} />
          <meshStandardMaterial map={mulch} roughness={1} />
        </mesh>
      ))}
      <Many items={data.shrubs}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial roughness={1} />
      </Many>
      <Many items={data.flowers} cast={false}>
        <icosahedronGeometry args={[0.17, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </Many>
    </group>
  );
}

/** Dirección hacia afuera de la fachada, medio fondo, largo de fachada y posición de la puerta. */
export function frontOf(p: Property) {
  // medidas aproximadas por tipo (coinciden con los modelos)
  const dims = p.kind === "house" ? (p.layout.rooms.length > 6 ? { w: 14, d: 11 } : { w: 11, d: 10.5 }) : p.kind === "mobile" ? { w: 4.5, d: 21 } : { w: 2.5, d: 9 };
  const local = p.kind === "house" ? new THREE.Vector2(0, -1) : new THREE.Vector2(1, 0);
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const nx = local.x * c + local.y * s;
  const nz = -local.x * s + local.y * c;
  const half = p.kind === "house" ? dims.d / 2 + 2 : dims.w / 2 + (p.kind === "mobile" ? 2.6 : 1.4);
  const len = p.kind === "house" ? dims.w : dims.d;
  return { nx, nz, half, len, door: 0 };
}

/** Plataforma de adoquín y acceso desde el camino para cada hogar. */
function Pads() {
  return (
    <group>
      {properties.map((p) => {
        const f = frontOf(p);
        const [x, z] = p.pos;
        // acceso: de la fachada hacia el camino más cercano
        const lane = nearestLane(x + f.nx * f.half, z + f.nz * f.half);
        const sx = x + f.nx * (f.half + 0.2);
        const sz = z + f.nz * (f.half + 0.2);
        const ex = Math.abs(f.nx) > 0.5 ? lane.edgeX(sx) : sx;
        const ez = Math.abs(f.nz) > 0.5 ? lane.edgeZ(sz) : sz;
        const w = Math.abs(f.nx) > 0.5 ? Math.abs(ex - sx) : 2.6;
        const d = Math.abs(f.nz) > 0.5 ? Math.abs(ez - sz) : 2.6;
        if (w < 0.3 || d < 0.3) return null;
        return <Lane key={p.slug} x={(sx + ex) / 2} z={(sz + ez) / 2} w={w} d={d} />;
      })}
    </group>
  );
}

function nearestLane(x: number, z: number) {
  let best = LANES[0];
  let bd = Infinity;
  for (const l of LANES) {
    const dx = Math.max(Math.abs(x - l.x) - l.w / 2, 0);
    const dz = Math.max(Math.abs(z - l.z) - l.d / 2, 0);
    const d = dx * dx + dz * dz;
    if (d < bd) {
      bd = d;
      best = l;
    }
  }
  return {
    edgeX: (from: number) => (from < best.x ? best.x - best.w / 2 : best.x + best.w / 2),
    edgeZ: (from: number) => (from < best.z ? best.z - best.d / 2 : best.z + best.d / 2),
  };
}

/** Fuente circular en el césped delantero: el centro visual del terreno. */
function Fountain({ x, z }: { x: number; z: number }) {
  const stone = useTex(() => stoneTex(1, 1), 6, 0.6);
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[3.4, 3.5, 0.6, 48, 1, true]} />
        <meshStandardMaterial map={stone} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.62, 0]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[3.0, 3.6, 48]} />
        <meshStandardMaterial color="#ece5d7" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.48, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[3.05, 48]} />
        <meshStandardMaterial color="#5f93a8" roughness={0.08} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.45, 1.5, 20]} />
        <meshStandardMaterial color="#ece5d7" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.0, 0]} castShadow>
        <cylinderGeometry args={[1.2, 0.4, 0.3, 32]} />
        <meshStandardMaterial color="#ece5d7" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.5, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#cfe7f0" transparent opacity={0.55} roughness={0.05} />
      </mesh>
      {/* anillo de flores */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.03, 0]}>
        <ringGeometry args={[3.6, 5.2, 48]} />
        <meshStandardMaterial map={mulchTex(6, 1)} roughness={1} />
      </mesh>
      <Many
        items={Array.from({ length: 70 }).map((_, i) => {
          const a = (i / 70) * Math.PI * 2;
          const rr = 4.0 + (i % 3) * 0.4;
          return { p: [Math.cos(a) * rr, 0.22, Math.sin(a) * rr] as [number, number, number], c: FLOWER[i % FLOWER.length] };
        })}
        cast={false}
      >
        <icosahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial roughness={0.8} />
      </Many>
    </group>
  );
}

/** Todo el paisajismo junto. */
export function Estate() {
  return (
    <group>
      <Lawn />
      {LANES.map((l, i) => (
        <Lane key={i} {...l} />
      ))}
      <Pads />
      <Street />
      <GrandGate />
      <FencesAndHedges />
      <Bollards />
      <PalmAlley />
      <Beds />
      <Fountain x={6} z={26} />
    </group>
  );
}
