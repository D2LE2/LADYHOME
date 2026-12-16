"use client";

import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { build } from "@/lib/layout";
import type { Property } from "@/lib/properties";
import { sidingTex } from "../ui/textures";

/** Techo a dos aguas con la cumbrera a lo largo de X. */
function gable(w: number, d: number, h: number) {
  const A = [-w / 2, 0, -d / 2];
  const Bv = [w / 2, 0, -d / 2];
  const C = [w / 2, 0, d / 2];
  const D = [-w / 2, 0, d / 2];
  const E = [-w / 2, h, 0];
  const F = [w / 2, h, 0];
  const tris = [A, F, Bv, A, E, F, C, E, D, C, F, E, A, D, E, Bv, F, C, A, Bv, C, A, C, D];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

function Box({ p, s, c, r = 0.85, m = 0, e, ei = 1 }: { p: [number, number, number]; s: [number, number, number]; c: string; r?: number; m?: number; e?: string; ei?: number }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={e ? ei : 0} />
    </mesh>
  );
}

/** Ventana con marco y vidrio iluminado por dentro (efecto atardecer). */
function Win({ p, w = 1.1, h = 1.2, rotY = 0, trim = "#ffffff", glow = 1 }: { p: [number, number, number]; w?: number; h?: number; rotY?: number; trim?: string; glow?: number }) {
  return (
    <group position={p} rotation-y={rotY}>
      <Box p={[0, 0, 0]} s={[w + 0.16, h + 0.16, 0.06]} c={trim} r={0.5} />
      <Box p={[0, 0, 0.02]} s={[w, h, 0.05]} c="#ffe2b0" r={0.2} e="#ffc77d" ei={0.9 * glow} />
      <Box p={[0, 0, 0.05]} s={[0.04, h, 0.02]} c={trim} />
      <Box p={[0, 0, 0.05]} s={[w, 0.04, 0.02]} c={trim} />
    </group>
  );
}

export function HouseModel({ p }: { p: Property }) {
  const b = useMemo(() => build(p.layout), [p.layout]);
  const W = b.width;
  const D = b.depth;
  const H = 2.9;
  const roof = useMemo(() => gable(W + 0.9, D + 0.9, 2), [W, D]);
  const siding = useMemo(() => {
    const t = sidingTex(1, 1).clone();
    t.needsUpdate = true;
    t.repeat.set(W / 2, H / 2.2);
    return t;
  }, [W]);
  const sidingSide = useMemo(() => {
    const t = sidingTex(1, 1).clone();
    t.needsUpdate = true;
    t.repeat.set(D / 2, H / 2.2);
    return t;
  }, [D]);
  // la entrada está en la cara z = -D/2 (lado "n" del plano)
  const entry = p.layout.rooms.find((r) => r.id === p.layout.entry.room)!;
  const doorX = entry.x + entry.w / 2 - W / 2;
  const front = -D / 2 - 0.01;

  return (
    <group>
      <Box p={[0, 0.15, 0]} s={[W + 0.5, 0.3, D + 0.5]} c="#cfc8bc" />
      <mesh position={[0, 0.3 + H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <meshStandardMaterial key={i} attach={`material-${i}`} color={p.siding} map={i < 2 ? sidingSide : i > 3 ? siding : undefined} roughness={0.9} />
        ))}
      </mesh>
      <mesh geometry={roof} position={[0, 0.3 + H, 0]} castShadow>
        <meshStandardMaterial color={p.roof} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {/* aleros */}
      <Box p={[0, 0.3 + H + 0.02, -D / 2 - 0.38]} s={[W + 0.9, 0.14, 0.14]} c={p.trim} />
      <Box p={[0, 0.3 + H + 0.02, D / 2 + 0.38]} s={[W + 0.9, 0.14, 0.14]} c={p.trim} />

      {/* porche de entrada */}
      <group position={[doorX, 0, front]}>
        <Box p={[0, 1.38, 0.03]} s={[1.05, 2.15, 0.08]} c="#3d4a57" r={0.5} />
        <Box p={[0.36, 1.3, 0.1]} s={[0.06, 0.06, 0.06]} c="#d8b36a" m={0.8} r={0.3} />
        <Box p={[0, 1.38, 0.0]} s={[1.3, 2.35, 0.05]} c={p.trim} />
        <Box p={[0, 2.85, -0.9]} s={[2.6, 0.12, 1.9]} c={p.trim} />
        {[-1.15, 1.15].map((x) => (
          <Box key={x} p={[x, 1.45, -1.7]} s={[0.16, 2.8, 0.16]} c={p.trim} />
        ))}
        <Box p={[0, 0.12, -1]} s={[2.6, 0.24, 2]} c="#d9d3c8" />
        <pointLight position={[0, 2.55, -0.6]} intensity={2.2} distance={5} color="#ffcf8a" />
        <Box p={[0, 2.5, -0.12]} s={[0.18, 0.28, 0.12]} c="#222" e="#ffcf8a" ei={2} />
      </group>

      {/* ventanas de la fachada */}
      {[-W / 2 + 1.6, W / 2 - 1.6]
        .filter((x) => Math.abs(x - doorX) > 1.8)
        .map((x) => (
          <Win key={x} p={[x, 1.75, front - 0.02]} rotY={Math.PI} trim={p.trim} />
        ))}
      {W > 12 && <Win p={[W / 2 - 4.2, 1.75, front - 0.02]} rotY={Math.PI} trim={p.trim} />}
      {/* laterales y trasera */}
      {[-D / 4, D / 4].map((z) => (
        <group key={z}>
          <Win p={[W / 2 + 0.02, 1.75, z]} rotY={Math.PI / 2} trim={p.trim} glow={0.6} />
          <Win p={[-W / 2 - 0.02, 1.75, z]} rotY={-Math.PI / 2} trim={p.trim} glow={0.6} />
        </group>
      ))}
      {[-W / 3, 0, W / 3].map((x) => (
        <Win key={x} p={[x, 1.75, D / 2 + 0.02]} trim={p.trim} glow={0.6} />
      ))}

      {/* arbustos */}
      {[-W / 2 + 0.6, -W / 2 + 1.5, W / 2 - 0.6, W / 2 - 1.5].map((x, i) => (
        <mesh key={i} position={[x, 0.45, front - 0.6]} castShadow>
          <sphereGeometry args={[0.55 + (i % 2) * 0.12, 14, 10]} />
          <meshStandardMaterial color={i % 2 ? "#4c7a3d" : "#5d8b47"} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

export function MobileModel({ p }: { p: Property }) {
  const b = useMemo(() => build(p.layout), [p.layout]);
  const W = b.width;
  const D = b.depth;
  const H = 2.6;
  const base = 0.65;
  const roof = useMemo(() => gable(D + 0.3, W + 0.5, 0.55), [W, D]);
  const siding = useMemo(() => {
    const t = sidingTex(1, 1).clone();
    t.needsUpdate = true;
    t.repeat.set(D / 2, H / 2.2);
    return t;
  }, [D]);
  const entry = p.layout.rooms.find((r) => r.id === p.layout.entry.room)!;
  const doorZ = entry.z + entry.d / 2 - D / 2;

  return (
    <group>
      {/* faldón */}
      <Box p={[0, base / 2, 0]} s={[W - 0.06, base, D - 0.06]} c="#eeedea" r={0.8} />
      <mesh position={[0, base + H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial color={p.siding} map={siding} roughness={0.9} />
      </mesh>
      <mesh geometry={roof} position={[0, base + H, 0]} rotation-y={Math.PI / 2} castShadow>
        <meshStandardMaterial color={p.roof} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* ventanas con contraventanas en ambos lados largos */}
      {[-D / 2 + 2, -D / 2 + 5.2, D / 2 - 5.2, D / 2 - 2].map((z) =>
        [1, -1].map((s) => (
          <group key={`${z}${s}`}>
            <Win p={[(s * W) / 2 + s * 0.02, base + 1.45, z]} rotY={(s * Math.PI) / 2} w={1} h={1.05} trim="#ffffff" glow={s > 0 ? 1 : 0.6} />
            {[-0.72, 0.72].map((o) => (
              <Box key={o} p={[(s * W) / 2 + s * 0.06, base + 1.45, z + o]} s={[0.05, 1.25, 0.3]} c={p.trim} />
            ))}
          </group>
        )),
      )}
      {/* puerta + deck en el lado +x */}
      <group position={[W / 2, 0, doorZ]}>
        <Box p={[0.02, base + 1.05, 0]} s={[0.06, 2.05, 0.95]} c="#ffffff" />
        <Box p={[0.06, base + 1.05, 0]} s={[0.04, 1.95, 0.85]} c={p.trim} r={0.5} />
        {/* descanso y escalera de madera */}
        <Box p={[0.65, base - 0.05, 0]} s={[1.3, 0.1, 1.5]} c="#9b7a58" />
        {[0, 1, 2].map((i) => (
          <Box key={i} p={[1.45 + i * 0.3, base - 0.25 - i * 0.2, 0]} s={[0.3, 0.06, 1.1]} c="#9b7a58" />
        ))}
        {[-0.75, 0.75].map((z) => (
          <group key={z}>
            <Box p={[0.65, base + 0.45, z]} s={[1.3, 0.06, 0.06]} c="#8a6a4b" />
            <Box p={[1.25, base + 0.2, z]} s={[0.07, 0.9, 0.07]} c="#8a6a4b" />
            <Box p={[1.9, base - 0.05, z]} s={[1.3, 0.06, 0.06]} c="#8a6a4b" />
          </group>
        ))}
        {/* mesa redonda y sillas del patio */}
        <group position={[2.4, 0, -4.2]}>
          <mesh position={[0, 0.74, 0]} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.04, 28]} />
            <meshStandardMaterial color="#3d4a3a" roughness={0.3} transparent opacity={0.85} />
          </mesh>
          <Box p={[0, 0.37, 0]} s={[0.05, 0.74, 0.05]} c="#2b2b2b" />
          {[-0.8, 0.8].map((z) => (
            <group key={z} position={[0.2, 0, z]}>
              <Box p={[0, 0.45, 0]} s={[0.42, 0.04, 0.42]} c="#5d5f62" />
              <Box p={[0, 0.72, z > 0 ? 0.2 : -0.2]} s={[0.42, 0.5, 0.04]} c="#5d5f62" />
              <Box p={[0, 0.22, 0]} s={[0.04, 0.45, 0.04]} c="#2b2b2b" />
            </group>
          ))}
        </group>
        <pointLight position={[0.6, base + 2.3, 0]} intensity={2} distance={5} color="#ffcf8a" />
        <Box p={[0.1, base + 2.25, 0.65]} s={[0.12, 0.22, 0.12]} c="#222" e="#ffcf8a" ei={2} />
      </group>
    </group>
  );
}

export function TrailerModel({ p }: { p: Property }) {
  const b = useMemo(() => build(p.layout), [p.layout]);
  const W = b.width;
  const D = b.depth;
  const H = 2.8;
  const lift = 0.55;
  const entry = p.layout.rooms.find((r) => r.id === p.layout.entry.room)!;
  const doorZ = entry.z + entry.d / 2 - D / 2;
  return (
    <group>
      <RoundedBox args={[W, H, D]} radius={0.32} smoothness={4} position={[0, lift + H / 2, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={p.siding} roughness={0.35} metalness={0.05} />
      </RoundedBox>
      {p.look === "eagle" ? (
        <>
          {/* tapa frontal negra y franja inferior, como el Jayco Eagle */}
          <RoundedBox args={[W + 0.04, H + 0.02, 1.7]} radius={0.34} smoothness={4} position={[0, lift + H / 2, -D / 2 + 0.83]} castShadow>
            <meshStandardMaterial color="#15171a" roughness={0.25} metalness={0.2} />
          </RoundedBox>
          <Box p={[0, lift + 0.42, 0.4]} s={[W + 0.02, 0.5, D - 1.6]} c="#15171a" r={0.35} />
          <Box p={[0, lift + 0.95, -0.6]} s={[W + 0.025, 0.12, D * 0.45]} c="#2c2f33" r={0.35} />
        </>
      ) : (
        <>
          {/* cuello del fifth wheel */}
          <RoundedBox args={[W, 1.25, 2.6]} radius={0.3} smoothness={4} position={[0, lift + H + 0.1, -D / 2 - 0.9]} castShadow>
            <meshStandardMaterial color={p.siding} roughness={0.35} />
          </RoundedBox>
          <Box p={[0, lift + 0.95, 0]} s={[W + 0.02, 0.16, D - 0.5]} c={p.trim} r={0.4} />
          <Box p={[0, lift + 1.15, 0]} s={[W + 0.02, 0.05, D - 0.5]} c="#b7a48f" r={0.4} />
        </>
      )}
      {/* ventanas tintadas */}
      {[-D / 2 + 1.4, D / 2 - 1.6].map((z) =>
        [1, -1].map((s) => (
          <group key={`${z}${s}`} position={[(s * W) / 2 + s * 0.015, lift + 1.85, z]} rotation-y={(s * Math.PI) / 2}>
            <Box p={[0, 0, 0]} s={[1.3, 0.62, 0.04]} c="#2b3036" r={0.15} e="#ffcf8a" ei={0.35} />
          </group>
        )),
      )}
      <Box p={[0, lift + 1.9, -D / 2 - 0.01]} s={[1.6, 0.55, 0.04]} c="#2b3036" r={0.15} />
      {/* puerta y toldo */}
      <group position={[W / 2 + 0.015, 0, doorZ]}>
        <Box p={[0, lift + 1.05, 0]} s={[0.04, 1.95, 0.75]} c="#e9ecee" r={0.4} />
        <Box p={[0.02, lift + 1.55, 0]} s={[0.03, 0.45, 0.45]} c="#2b3036" />
        <Box p={[0.06, lift + 2.62, 0]} s={[0.14, 0.14, 3.6]} c="#2c2f33" r={0.4} />
        {[0, 1].map((i) => (
          <Box key={i} p={[0.35 + i * 0.3, lift - 0.15 - i * 0.18, 0]} s={[0.3, 0.06, 0.7]} c="#9aa0a6" m={0.6} r={0.4} />
        ))}
      </group>
      {/* ruedas y enganche */}
      {[-0.4, 0.5].map((z) =>
        [1, -1].map((s) => (
          <mesh key={`${z}${s}`} position={[(s * W) / 2 - s * 0.1, 0.36, z]} rotation-z={Math.PI / 2} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.24, 24]} />
            <meshStandardMaterial color="#1d1f22" roughness={0.9} />
          </mesh>
        )),
      )}
      <Box p={[0, 0.5, -D / 2 - 0.8]} s={[0.12, 0.12, 1.6]} c="#3a3d41" m={0.6} />
      <Box p={[0, 0.3, -D / 2 - 1.5]} s={[0.1, 0.6, 0.1]} c="#3a3d41" m={0.6} />
    </group>
  );
}

export function Palm({ p, h = 7, lean = 0.15, rot = 0 }: { p: [number, number, number]; h?: number; lean?: number; rot?: number }) {
  const segs = 7;
  return (
    <group position={p} rotation-y={rot}>
      {Array.from({ length: segs }).map((_, i) => {
        const t = i / segs;
        const y = t * h + h / segs / 2;
        const x = Math.pow(t, 1.6) * lean * h;
        return (
          <mesh key={i} position={[x, y, 0]} rotation-z={-lean * 1.2 * t} castShadow>
            <cylinderGeometry args={[0.16 - t * 0.05, 0.19 - t * 0.05, h / segs + 0.05, 10]} />
            <meshStandardMaterial color={i % 2 ? "#8b7356" : "#7d6650"} roughness={1} />
          </mesh>
        );
      })}
      <group position={[lean * h, h, 0]}>
        {Array.from({ length: 9 }).map((_, i) => (
          <group key={i} rotation-y={(i / 9) * Math.PI * 2}>
            <mesh position={[1.4, -0.35, 0]} rotation-z={-0.45} castShadow>
              <boxGeometry args={[2.9, 0.04, 0.6]} />
              <meshStandardMaterial color={i % 2 ? "#4f6b3f" : "#5b7848"} roughness={1} />
            </mesh>
          </group>
        ))}
        <mesh>
          <sphereGeometry args={[0.28, 10, 8]} />
          <meshStandardMaterial color="#6b5a3e" />
        </mesh>
      </group>
    </group>
  );
}

export function PropertyBody({ p }: { p: Property }) {
  if (p.kind === "house") return <HouseModel p={p} />;
  if (p.kind === "mobile") return <MobileModel p={p} />;
  return <TrailerModel p={p} />;
}
