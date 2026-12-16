"use client";

import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import { useState } from "react";
import { SiteScene } from "./scene";

export default function Stage(props: {
  selected: string | null;
  hovered: string | null;
  onSelect: (s: string | null) => void;
  onHover: (s: string | null) => void;
  running?: boolean;
}) {
  const { running = true, ...rest } = props;
  const [shadows] = useState(
    () => window.matchMedia("(min-width: 768px) and (pointer: fine)").matches && (navigator.hardwareConcurrency ?? 8) > 4,
  );
  return (
    <div className="absolute inset-0">
      <Canvas
        frameloop={running ? "always" : "never"}
        shadows={shadows}
        dpr={[1, 1.75]}
        camera={{ position: [70, 55, 80], fov: 40, near: 0.5, far: 600 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <SiteScene {...rest} shadows={shadows} />
        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  );
}
