"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CELL, WALL_H, doorSides, type Built, type Room, type Side } from "@/lib/layout";
import { tileTex, woodTex, grassTex } from "../ui/textures";

const T = 0.12; // grosor de pared
const WIN_LO = 0.95;
const WIN_HI = 2.15;
const DOOR_H = 2.12;

type Box = { x: number; y: number; z: number; sx: number; sy: number; sz: number };

function edgeBox(e: string, y0: number, y1: number): Box {
  const [t, si, sj] = e.split(":");
  const i = +si;
  const j = +sj;
  const h = y1 - y0;
  return t === "v"
    ? { x: i * CELL, y: y0 + h / 2, z: (j + 0.5) * CELL, sx: T, sy: h, sz: CELL + T }
    : { x: (i + 0.5) * CELL, y: y0 + h / 2, z: j * CELL, sx: CELL + T, sy: h, sz: T };
}

function Boxes({ boxes, color, roughness = 0.9 }: { boxes: Box[]; color: string; roughness?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    boxes.forEach((b, i) => {
      o.position.set(b.x, b.y, b.z);
      o.scale.set(b.sx, b.sy, b.sz);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [boxes]);
  if (!boxes.length) return null;
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, boxes.length]} frustumCulled={false}>
      <boxGeometry />
      <meshStandardMaterial color={color} roughness={roughness} />
    </instancedMesh>
  );
}

export function Interior({ b, wallColor = "#ece4d8" }: { b: Built; wallColor?: string }) {
  const { full, partial, glass, trims, base } = useMemo(() => {
    const full: Box[] = [];
    const partial: Box[] = [];
    const glass: Box[] = [];
    const trims: Box[] = [];
    for (const e of b.walls) {
      if (b.windows.has(e)) {
        partial.push(edgeBox(e, 0, WIN_LO), edgeBox(e, WIN_HI, WALL_H));
        const g = edgeBox(e, WIN_LO, WIN_HI);
        glass.push({ ...g, sx: g.sx === T ? 0.02 : g.sx - T, sz: g.sz === T ? 0.02 : g.sz - T });
        const sill = edgeBox(e, WIN_LO - 0.03, WIN_LO + 0.03);
        trims.push({ ...sill, sx: sill.sx === T ? 0.22 : sill.sx, sz: sill.sz === T ? 0.22 : sill.sz });
      } else full.push(edgeBox(e, 0, WALL_H));
    }
    for (const e of [...b.doorEdges, ...b.entryEdges]) partial.push(edgeBox(e, DOOR_H, WALL_H));
    // rodapiés: un poco más gruesos que la pared
    const base: Box[] = [];
    for (const e of b.walls) {
      const k = edgeBox(e, 0, 0.1);
      base.push({ ...k, sx: k.sx === T ? T + 0.03 : k.sx, sz: k.sz === T ? T + 0.03 : k.sz });
    }
    return { full, partial, glass, trims, base };
  }, [b]);

  return (
    <group>
      {/* Exterior: césped visible por la puerta */}
      <mesh rotation-x={-Math.PI / 2} position={[b.width / 2, -0.02, b.depth / 2]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial map={grassTex(16)} roughness={1} />
      </mesh>

      {b.layout.rooms.map((r) => (
        <Floor key={r.id} r={r} />
      ))}

      {/* Techo */}
      {b.layout.rooms.map((r) => (
        <mesh key={r.id} rotation-x={Math.PI / 2} position={[r.x + r.w / 2, WALL_H, r.z + r.d / 2]}>
          <planeGeometry args={[r.w, r.d]} />
          <meshStandardMaterial color="#fbfaf7" roughness={1} />
        </mesh>
      ))}

      <Boxes boxes={[...full, ...partial]} color={wallColor} />
      <Boxes boxes={trims} color="#ffffff" roughness={0.6} />
      <Boxes boxes={base} color="#ffffff" roughness={0.5} />
      {glass.map((g, i) => (
        <mesh key={i} position={[g.x, g.y, g.z]} scale={[g.sx, g.sy, g.sz]}>
          <boxGeometry />
          <meshStandardMaterial color="#cfe6f7" emissive="#e6f3ff" emissiveIntensity={1.15} roughness={0.15} />
        </mesh>
      ))}

      {b.layout.rooms.map((r, i) => (
        <group key={r.id}>
          <CeilingLight r={r} />
          <Furniture r={r} sides={doorSides(b, i)} />
        </group>
      ))}
    </group>
  );
}

function Floor({ r }: { r: Room }) {
  const wet = r.kind === "bath" || r.kind === "kitchen" || r.kind === "laundry";
  const map = useMemo(() => {
    const base = wet ? tileTex(1, 1) : woodTex(1, 1);
    const t = base.clone();
    t.needsUpdate = true;
    t.repeat.set(r.w / (wet ? 1.2 : 2.4), r.d / (wet ? 1.2 : 2.4));
    return t;
  }, [r.w, r.d, wet]);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[r.x + r.w / 2, 0.001, r.z + r.d / 2]} receiveShadow>
      <planeGeometry args={[r.w, r.d]} />
      <meshStandardMaterial map={map} roughness={wet ? 0.35 : 0.7} />
    </mesh>
  );
}

function CeilingLight({ r }: { r: Room }) {
  const cx = r.x + r.w / 2;
  const cz = r.z + r.d / 2;
  const area = r.w * r.d;
  return (
    <group position={[cx, WALL_H - 0.02, cz]}>
      <mesh rotation-x={Math.PI / 2}>
        <circleGeometry args={[r.kind === "hall" ? 0.16 : 0.24, 32]} />
        <meshStandardMaterial color="#fff" emissive="#fff3df" emissiveIntensity={2.2} />
      </mesh>
      <pointLight position={[0, -0.25, 0]} intensity={Math.min(14, 3 + area * 0.45)} distance={Math.max(r.w, r.d) * 1.6 + 2} decay={1.6} color="#ffe9cf" />
    </group>
  );
}

/* ---------- Muebles ---------- */

type Anchor = { x: number; z: number; rot: number; len: number; room: Room };

/** Devuelve el centro de una pared libre del cuarto, girado para mirar hacia dentro. */
function anchor(r: Room, sides: Set<Side>, pref: Side[] = ["n", "w", "s", "e"]): Anchor {
  const free = pref.filter((s) => !sides.has(s));
  const s = free[0] ?? pref[0];
  const cx = r.x + r.w / 2;
  const cz = r.z + r.d / 2;
  switch (s) {
    case "n":
      return { x: cx, z: r.z + T / 2, rot: 0, len: r.w, room: r };
    case "s":
      return { x: cx, z: r.z + r.d - T / 2, rot: Math.PI, len: r.w, room: r };
    case "w":
      return { x: r.x + T / 2, z: cz, rot: Math.PI / 2, len: r.d, room: r };
    default:
      return { x: r.x + r.w - T / 2, z: cz, rot: -Math.PI / 2, len: r.d, room: r };
  }
}

const opposite: Record<Side, Side> = { n: "s", s: "n", e: "w", w: "e" };
const sideOf = (rot: number): Side => (rot === 0 ? "n" : rot === Math.PI ? "s" : rot > 0 ? "w" : "e");

function B({ p, s, c, r = 0.8, e }: { p: [number, number, number]; s: [number, number, number]; c: string; r?: number; e?: string }) {
  return (
    <mesh position={p} castShadow receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={e ? 1.4 : 0} />
    </mesh>
  );
}

function Furniture({ r, sides }: { r: Room; sides: Set<Side> }) {
  if (r.kind === "bed") return <Bedroom a={anchor(r, sides)} />;
  if (r.kind === "living") return <Living a={anchor(r, sides, ["w", "e", "s", "n"])} sides={sides} />;
  if (r.kind === "kitchen") return <Kitchen a={anchor(r, sides, ["e", "w", "s", "n"])} />;
  if (r.kind === "bath") return <Bath a={anchor(r, sides, ["n", "s", "w", "e"])} />;
  if (r.kind === "hall") return <Hall r={r} />;
  return null;
}

/** Grupo situado sobre la pared del anclaje: +z local apunta hacia el interior del cuarto. */
function OnWall({ a, children }: { a: Anchor; children: React.ReactNode }) {
  return (
    <group position={[a.x, 0, a.z]} rotation-y={a.rot === 0 ? 0 : a.rot === Math.PI ? Math.PI : a.rot}>
      {children}
    </group>
  );
}

function Bedroom({ a }: { a: Anchor }) {
  const small = a.len < 3;
  const bw = small ? 1.4 : 1.65;
  const room = a.room;
  const depth = sideOf(a.rot) === "n" || sideOf(a.rot) === "s" ? room.d : room.w;
  const bl = Math.min(2.05, depth - 0.9);
  return (
    <OnWall a={a}>
      <B p={[0, 0.22, bl / 2 + 0.06]} s={[bw, 0.32, bl]} c="#e8e2d8" />
      <B p={[0, 0.46, bl / 2 + 0.2]} s={[bw + 0.04, 0.16, bl - 0.3]} c="#c9d3dc" r={1} />
      <B p={[0, 0.5, 0.3]} s={[bw - 0.1, 0.1, 0.5]} c="#ffffff" r={1} />
      <B p={[0, 0.6, 0.06]} s={[bw + 0.1, 1.2, 0.08]} c="#8a6b52" />
      {!small && (
        <>
          {[-1, 1].map((k) => (
            <group key={k} position={[k * (bw / 2 + 0.35), 0, 0.28]}>
              <B p={[0, 0.27, 0]} s={[0.45, 0.54, 0.4]} c="#a88664" />
              <B p={[0, 0.7, 0]} s={[0.16, 0.3, 0.16]} c="#fff6e8" e="#ffd9a0" />
            </group>
          ))}
        </>
      )}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, bl * 0.75]}>
        <planeGeometry args={[bw + 1, 1.4]} />
        <meshStandardMaterial color="#d9cfc0" roughness={1} />
      </mesh>
    </OnWall>
  );
}

function Living({ a, sides }: { a: Anchor; sides: Set<Side> }) {
  const sl = Math.min(2.4, a.len - 1.2);
  const room = a.room;
  const depth = sideOf(a.rot) === "n" || sideOf(a.rot) === "s" ? room.d : room.w;
  const tvFree = !sides.has(opposite[sideOf(a.rot)]);
  return (
    <OnWall a={a}>
      {/* sofá */}
      <B p={[0, 0.22, 0.5]} s={[sl, 0.36, 0.85]} c="#6d7f8a" r={1} />
      <B p={[0, 0.6, 0.16]} s={[sl, 0.5, 0.22]} c="#62737e" r={1} />
      <B p={[-sl / 2 + 0.1, 0.48, 0.5]} s={[0.2, 0.32, 0.85]} c="#62737e" r={1} />
      <B p={[sl / 2 - 0.1, 0.48, 0.5]} s={[0.2, 0.32, 0.85]} c="#62737e" r={1} />
      <B p={[-sl / 4, 0.5, 0.36]} s={[0.4, 0.34, 0.12]} c="#e9dcc5" r={1} />
      {/* mesa de centro y alfombra */}
      <B p={[0, 0.22, 1.55]} s={[1.1, 0.06, 0.6]} c="#9a7454" r={0.5} />
      {[-0.48, 0.48].map((x) => [-0.22, 0.22].map((z) => <B key={`${x}${z}`} p={[x, 0.1, 1.55 + z]} s={[0.04, 0.2, 0.04]} c="#2f2a26" />))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, 1.4]}>
        <planeGeometry args={[sl + 0.4, 2]} />
        <meshStandardMaterial color="#e5dccd" roughness={1} />
      </mesh>
      {/* planta */}
      <group position={[sl / 2 + 0.45, 0, 0.35]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.18, 0.14, 0.44, 20]} />
          <meshStandardMaterial color="#e7e1d6" />
        </mesh>
        <mesh position={[0, 0.85, 0]}>
          <sphereGeometry args={[0.38, 18, 14]} />
          <meshStandardMaterial color="#4f7a45" roughness={1} />
        </mesh>
      </group>
      {/* TV en la pared opuesta */}
      {tvFree && depth > 3 && (
        <group position={[0, 0, depth - T]} rotation-y={Math.PI}>
          <B p={[0, 0.25, 0.22]} s={[1.6, 0.5, 0.4]} c="#7a5d45" />
          <B p={[0, 1.25, 0.04]} s={[1.3, 0.75, 0.05]} c="#0e0f11" r={0.2} />
        </group>
      )}
    </OnWall>
  );
}

function Kitchen({ a }: { a: Anchor }) {
  const run = Math.min(a.len - 0.3, 4.2);
  const room = a.room;
  const depth = sideOf(a.rot) === "n" || sideOf(a.rot) === "s" ? room.d : room.w;
  return (
    <OnWall a={a}>
      <B p={[-0.35, 0.44, 0.33]} s={[run - 0.9, 0.88, 0.6]} c="#f4f2ee" />
      <B p={[-0.35, 0.9, 0.34]} s={[run - 0.88, 0.04, 0.64]} c="#3a3b3e" r={0.25} />
      <B p={[-0.35, 1.85, 0.2]} s={[run - 0.9, 0.7, 0.35]} c="#f4f2ee" />
      <B p={[run / 2 - 0.4, 0.95, 0.36]} s={[0.78, 1.9, 0.68]} c="#cfd3d6" r={0.3} />
      <B p={[-0.6, 0.93, 0.34]} s={[0.5, 0.02, 0.35]} c="#8f9499" r={0.2} />
      <B p={[-0.35, 1.42, 0.06]} s={[run - 0.9, 0.5, 0.02]} c="#e8e3da" r={0.3} />
      {depth > 3 && (
        <group position={[-0.2, 0, Math.min(depth - 1.4, 2.2)]}>
          <B p={[0, 0.74, 0]} s={[1.3, 0.05, 0.8]} c="#a07c5a" r={0.5} />
          <B p={[0, 0.36, 0]} s={[0.1, 0.72, 0.1]} c="#2f2a26" />
          {[-0.45, 0.45].map((x) =>
            [-0.62, 0.62].map((z) => (
              <group key={`${x}${z}`} position={[x, 0, z]}>
                <B p={[0, 0.45, 0]} s={[0.42, 0.05, 0.42]} c="#e9e4da" />
                <B p={[0, 0.22, 0]} s={[0.05, 0.44, 0.05]} c="#2f2a26" />
                <B p={[0, 0.72, z > 0 ? 0.19 : -0.19]} s={[0.42, 0.5, 0.04]} c="#e9e4da" />
              </group>
            )),
          )}
        </group>
      )}
    </OnWall>
  );
}

function Bath({ a }: { a: Anchor }) {
  const room = a.room;
  const w = a.len;
  const depth = sideOf(a.rot) === "n" || sideOf(a.rot) === "s" ? room.d : room.w;
  return (
    <OnWall a={a}>
      <B p={[0, 0.42, 0.28]} s={[Math.min(1, w - 0.6), 0.84, 0.5]} c="#ffffff" r={0.3} />
      <B p={[0, 0.86, 0.3]} s={[0.45, 0.05, 0.34]} c="#e9eef2" r={0.1} />
      <mesh position={[0, 1.55, 0.08]}>
        <boxGeometry args={[Math.min(0.9, w - 0.7), 0.8, 0.02]} />
        <meshStandardMaterial color="#c8d6df" metalness={0.9} roughness={0.08} />
      </mesh>
      {depth > 2 && (
        <group position={[0, 0, depth - 0.95]}>
          <B p={[0, 0.03, 0]} s={[Math.min(1.1, w - 0.3), 0.06, 0.9]} c="#f3f3f1" r={0.4} />
          <mesh position={[0, 1.05, -0.45]}>
            <boxGeometry args={[Math.min(1.1, w - 0.3), 2, 0.02]} />
            <meshStandardMaterial color="#dcebf2" transparent opacity={0.22} roughness={0.05} />
          </mesh>
        </group>
      )}
      <group position={[w / 2 - 0.35, 0, Math.min(depth / 2, 1.1)]}>
        <B p={[0, 0.2, 0]} s={[0.38, 0.4, 0.5]} c="#ffffff" r={0.3} />
        <B p={[0.15, 0.55, 0]} s={[0.12, 0.4, 0.42]} c="#ffffff" r={0.3} />
      </group>
    </OnWall>
  );
}

function Hall({ r }: { r: Room }) {
  const long = r.w >= r.d;
  return (
    <mesh rotation-x={-Math.PI / 2} position={[r.x + r.w / 2, 0.006, r.z + r.d / 2]} rotation-z={long ? 0 : Math.PI / 2}>
      <planeGeometry args={[Math.max(r.w, r.d) - 0.8, Math.min(r.w, r.d) * 0.5]} />
      <meshStandardMaterial color="#c9b9a3" roughness={1} />
    </mesh>
  );
}
