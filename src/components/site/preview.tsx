"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, OrbitControls, Sky } from "@react-three/drei";
import type { Property } from "@/lib/properties";
import { PropertyBody } from "./models";
import { facade } from "./scene";

export default function Preview({ p }: { p: Property }) {
  const f = facade(p);
  const d = f.size * 1.15 + 4;
  return (
    <Canvas shadows dpr={[1, 1.75]} camera={{ position: [f.nx * d * 0.8 + d * 0.5, d * 0.45, f.nz * d * 0.8 + d * 0.3], fov: 35 }}>
      <Sky sunPosition={[60, 12, 40]} turbidity={6} rayleigh={2} />
      <hemisphereLight args={["#ffe7c8", "#6e8a52", 0.9]} />
      <directionalLight position={[20, 18, 14]} intensity={2.4} color="#ffd8ad" castShadow shadow-mapSize={[1024, 1024]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#86a861" roughness={1} />
      </mesh>
      <group rotation-y={p.rot}>
        <PropertyBody p={p} />
      </group>
      <ContactShadows position={[0, 0.02, 0]} opacity={0.35} scale={f.size * 2} blur={2.4} far={6} />
      <OrbitControls target={[0, 1.5, 0]} enablePan={false} minDistance={f.size * 0.6} maxDistance={f.size * 2.5} maxPolarAngle={Math.PI / 2.1} autoRotate autoRotateSpeed={0.6} />
    </Canvas>
  );
}
