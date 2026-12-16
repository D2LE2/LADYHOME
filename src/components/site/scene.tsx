"use client";

import { CameraControls, CameraControlsImpl, Sky } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { build } from "@/lib/layout";
import { properties, type Property } from "@/lib/properties";
import { Palm, PropertyBody } from "./models";
import { Estate } from "./estate";

export const HOME_VIEW = { pos: [-34, 30, 52] as const, target: [4, 0, -6] as const };

/** Vector hacia afuera de la fachada (en el mundo) y medio fondo en esa dirección. */
export function facade(p: Property) {
  const b = build(p.layout);
  const local = p.kind === "house" ? new THREE.Vector2(0, -1) : new THREE.Vector2(1, 0);
  const half = p.kind === "house" ? b.depth / 2 : b.width / 2;
  const c = Math.cos(p.rot);
  const s = Math.sin(p.rot);
  const nx = local.x * c + local.y * s;
  const nz = -local.x * s + local.y * c;
  return { nx, nz, half, size: Math.max(b.width, b.depth) };
}

export function cameraFor(p: Property) {
  const f = facade(p);
  const dist = p.kind === "trailer" ? 12 : p.kind === "mobile" ? 17 : 18;
  const [x, z] = p.pos;
  const side = 0.4;
  return {
    pos: [x + f.nx * dist - f.nz * dist * side, p.kind === "trailer" ? 4.8 : 6.5, z + f.nz * dist + f.nx * dist * side] as const,
    target: [x + f.nx * f.half * 0.3, 1.6, z + f.nz * f.half * 0.3] as const,
  };
}

export function Ground() {
  return <Estate />;
}

export function Oak({ p, s = 1 }: { p: [number, number, number]; s?: number }) {
  const blobs: [number, number, number, number][] = [
    [0, 5.4, 0, 2.8],
    [2.2, 4.8, 0.6, 2.2],
    [-2.1, 4.9, -0.4, 2.3],
    [0.6, 5.0, -2.0, 2.1],
    [-0.5, 4.6, 2.1, 2.0],
    [1.2, 6.4, 0.4, 1.8],
  ];
  return (
    <group position={p} scale={s}>
      <mesh position={[0, 2, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.48, 4, 10]} />
        <meshStandardMaterial color="#5b4a3a" roughness={1} />
      </mesh>
      {[-0.9, 0.9].map((r) => (
        <mesh key={r} position={[r * 0.9, 3.6, 0]} rotation-z={-r * 0.7} castShadow>
          <cylinderGeometry args={[0.14, 0.22, 2.2, 8]} />
          <meshStandardMaterial color="#5b4a3a" roughness={1} />
        </mesh>
      ))}
      {blobs.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 2]} />
          <meshStandardMaterial color={["#3b5a2a", "#46683a", "#517441"][i % 3]} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Listing({
  p,
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  p: Property;
  selected: boolean;
  hovered: boolean;
  onSelect: (slug: string) => void;
  onHover: (slug: string | null) => void;
}) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const size = useMemo(() => facade(p).size, [p]);

  useFrame((state, dt) => {
    if (g.current) g.current.position.y = THREE.MathUtils.damp(g.current.position.y, hovered && !selected ? 0.12 : 0, 8, dt);
    if (ring.current) {
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = THREE.MathUtils.damp(m.opacity, selected ? 0.55 + Math.sin(state.clock.elapsedTime * 3) * 0.15 : hovered ? 0.35 : 0, 6, dt);
    }
  });


  return (
    <group position={[p.pos[0], 0, p.pos[1]]}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} position={[0, 0.05, 0]}>
        <ringGeometry args={[size * 0.62, size * 0.66, 64]} />
        <meshBasicMaterial color="#ffb35c" transparent opacity={0} depthWrite={false} />
      </mesh>
      <group
        ref={g}
        rotation-y={p.rot}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(p.slug);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(p.slug);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
      >
        <PropertyBody p={p} />
      </group>
    </group>
  );
}

/** Posiciones en pantalla de las etiquetas (se leen desde la capa HTML fuera del lienzo). */
export const labelPos = new Map<string, { x: number; y: number; v: boolean }>();
const tmp = new THREE.Vector3();

function Projector() {
  useFrame(({ camera, size }) => {
    for (const p of properties) {
      const top = p.kind === "house" ? 5.8 : p.kind === "mobile" ? 4.6 : 4.4;
      tmp.set(p.pos[0], top, p.pos[1]).project(camera);
      labelPos.set(p.slug, {
        x: ((tmp.x + 1) / 2) * size.width,
        y: ((1 - tmp.y) / 2) * size.height,
        v: tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1,
      });
    }
  });
  return null;
}

function Rig({ selected, controls }: { selected: string | null; controls: React.RefObject<CameraControls | null> }) {
  const idle = useRef(0);
  const active = useRef(false);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const start = () => (active.current = true);
    const end = () => {
      active.current = false;
      idle.current = 0;
    };
    const zoom = (e: Event) => c.dolly((e as CustomEvent<number>).detail * 6, true);
    c.addEventListener("controlstart", start);
    c.addEventListener("controlend", end);
    window.addEventListener("lh:zoom", zoom);
    return () => {
      c.removeEventListener("controlstart", start);
      c.removeEventListener("controlend", end);
      window.removeEventListener("lh:zoom", zoom);
    };
  }, [controls]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const p = properties.find((x) => x.slug === selected);
    const v = p ? cameraFor(p) : HOME_VIEW;
    c.setLookAt(v.pos[0], v.pos[1], v.pos[2], v.target[0], v.target[1], v.target[2], true);
  }, [selected, controls]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c || active.current || selected) return;
    idle.current += dt;
    if (idle.current > 2.5 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) c.rotate(dt * 0.04, 0, false);
  });
  return null;
}

/** Cielo, luces, terreno, calle, portón y árboles (compartido por el plano 360° y la llegada aérea). */
export function Environment({ shadows, fog = [90, 230] }: { shadows: boolean; fog?: [number, number] }) {
  const palms: [number, number, number, number][] = [
    [-16, -6, 8.5, 0.4],
    [5, -5, 9, 2.1],
    [32, -26, 8, 1.2],
    [-34, 8, 7.6, 3.4],
    [34, 16, 8.4, 0.9],
  ];
  const oaks: [number, number, number][] = [
    [-9, 21, 1.15],
    [36, 30, 1.2],
    [-32, 30, 1.1],
    [-36, -26, 1.4],
    [37, -1, 1.3],
    [3, -27, 1.1],
    [-38, 22, 1.25],
  ];

  // árboles al otro lado de la calle para enmarcar la vista aérea
  const street: [number, number, number][] = [
    [-50, 60, 1.3], [-30, 62, 1.15], [-4, 61, 1.35], [20, 63, 1.2], [44, 60, 1.3], [-62, 30, 1.2], [58, 34, 1.25],
  ];
  return (
    <>
      <color attach="background" args={["#e9e2d6"]} />
      <fog attach="fog" args={["#efe4d3", fog[0], fog[1]]} />
      <Sky distance={4500} sunPosition={[70, 26, 40]} turbidity={6} rayleigh={1.6} mieCoefficient={0.005} mieDirectionalG={0.85} />
      <hemisphereLight args={["#dbe8f5", "#6f7a4c", 0.85]} />
      <directionalLight
        position={[62, 34, 36]}
        intensity={2.9}
        color="#ffe2b8"
        castShadow={shadows}
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-radius={4}
        shadow-bias={-0.0004}
      />
      <ambientLight intensity={0.22} />

      <Ground />
      {palms.map(([x, z, h, r], i) => (
        <Palm key={i} p={[x, 0, z]} h={h} rot={r} lean={0.06 + (i % 3) * 0.04} />
      ))}
      {oaks.map(([x, z, sc], i) => (
        <Oak key={i} p={[x, 0, z]} s={sc} />
      ))}
      {street.map(([x, z, sc], i) => (
        <Oak key={"s" + i} p={[x, 0, z]} s={sc} />
      ))}
    </>
  );
}

export function SiteScene({
  selected,
  hovered,
  onSelect,
  onHover,
  shadows,
}: {
  selected: string | null;
  hovered: string | null;
  onSelect: (s: string | null) => void;
  onHover: (s: string | null) => void;
  shadows: boolean;
}) {
  const controls = useRef<CameraControls>(null);
  return (
    <>
      <Environment shadows={shadows} />
      {properties.map((p) => (
        <Listing key={p.slug} p={p} selected={selected === p.slug} hovered={hovered === p.slug} onSelect={onSelect} onHover={onHover} />
      ))}

      <CameraControls
        ref={controls}
        makeDefault
        minDistance={7}
        maxDistance={110}
        maxPolarAngle={Math.PI / 2.15}
        minPolarAngle={0.2}
        smoothTime={0.7}
        draggingSmoothTime={0.15}
        mouseButtons={{ left: CameraControlsImpl.ACTION.ROTATE, middle: CameraControlsImpl.ACTION.DOLLY, right: CameraControlsImpl.ACTION.TRUCK, wheel: CameraControlsImpl.ACTION.NONE }}
      />
      <Rig selected={selected} controls={controls} />
      <Projector />
    </>
  );
}
