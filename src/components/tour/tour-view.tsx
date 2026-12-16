"use client";

import Link from "next/link";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Camera, Map as MapIcon, X } from "lucide-react";
import { build, type Built } from "@/lib/layout";
import { Walker } from "@/lib/walker";
import type { Property } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { Interior } from "./interior";
import { LangToggle } from "../ui/lang-toggle";

const EYE = 1.62;

function Player({ walker, onRoom }: { walker: Walker; onRoom: (i: number) => void }) {
  const { camera } = useThree();
  const last = useRef(-2);
  useFrame((_, dt) => {
    walker.update(dt);
    camera.position.set(walker.x, EYE + Math.sin(walker.bob) * 0.025, walker.z);
    camera.rotation.set(walker.pitch, walker.yaw, 0, "YXZ");
    const r = walker.room();
    if (r !== last.current) {
      last.current = r;
      onRoom(r);
    }
  });
  return null;
}

export function TourView({ property }: { property: Property }) {
  const { t } = useLang();
  const b = useMemo(() => build(property.layout), [property.layout]);
  const [walker] = useState(() => new Walker(b));
  const [room, setRoom] = useState(-1);
  const [photo, setPhoto] = useState<string | null>(null);
  const [mapOpen, setMapOpen] = useState(true);
  const [touch, setTouch] = useState(false);
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const on = () => setTouch(coarse.matches);
    on();
    coarse.addEventListener("change", on);
    return () => coarse.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "shift", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        walker.press(k);
        if (k.startsWith("arrow")) e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => walker.release(e.key.toLowerCase());
    const blur = () => walker.clearKeys();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [walker]);

  // Arrastrar para mirar (ratón o dedo), en la superficie del lienzo.
  useEffect(() => {
    const el = surface.current;
    if (!el) return;
    let id: number | null = null;
    let lx = 0;
    let ly = 0;
    const down = (e: PointerEvent) => {
      id = e.pointerId;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const moveH = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      walker.addLook(e.clientX - lx, e.clientY - ly);
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId === id) id = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", moveH);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", moveH);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [walker]);

  const current = room >= 0 ? b.layout.rooms[room] : null;
  const roomPhotos = current ? property.photos.filter((p) => p.room === current.id) : [];

  return (
    <div className="fixed inset-0 bg-[#cfe3f2] text-white">
      <div ref={surface} className="absolute inset-0 touch-none select-none">
        <Canvas dpr={[1, 1.75]} camera={{ fov: 72, near: 0.05, far: 200 }} gl={{ antialias: true }}>
          <color attach="background" args={["#cfe3f2"]} />
          <hemisphereLight args={["#ffffff", "#c9b79e", 0.9]} />
          <ambientLight intensity={0.35} />
          <Suspense fallback={null}>
            <Interior b={b} />
          </Suspense>
          <Player walker={walker} onRoom={setRoom} />
        </Canvas>
      </div>

      {/* Barra superior */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 sm:p-6">
        <Link
          href={`/casa/${property.slug}`}
          className="pointer-events-auto inline-flex h-11 items-center gap-2 rounded-full bg-black/45 px-4 text-[14px] font-medium backdrop-blur-md transition hover:bg-black/60"
        >
          <ArrowLeft className="size-4" /> {t(ui.back)}
        </Link>
        <div className="flex flex-col items-center text-center">
          <p className="rounded-full bg-black/45 px-4 py-1.5 text-[12px] uppercase tracking-[0.16em] text-white/75 backdrop-blur-md">{t(property.name)}</p>
          <p className="mt-1.5 text-[11px] text-white/70 drop-shadow">{t(ui.approxTour)}</p>
          <p className="mt-2 rounded-full bg-black/45 px-5 py-1.5 text-[20px] font-semibold tracking-[-0.02em] backdrop-blur-md sm:text-[24px]" aria-live="polite">
            {current ? t(current.name) : t(ui.outside)}
          </p>
        </div>
        <div className="pointer-events-auto">
          <LangToggle dark />
        </div>
      </div>

      {/* Foto real del cuarto */}
      {roomPhotos.length > 0 && (
        <button
          type="button"
          onClick={() => setPhoto(roomPhotos[0].src)}
          className="absolute left-1/2 top-28 inline-flex h-11 -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-medium text-neutral-900 shadow-xl sm:top-32"
        >
          <Camera className="size-4" /> {t(ui.seePhoto)}
        </button>
      )}

      {/* Minimapa */}
      <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6">
        {mapOpen ? (
          <Minimap b={b} walker={walker} room={room} onGo={(x, z) => walker.goTo(x, z)} onClose={() => setMapOpen(false)} />
        ) : (
          <button type="button" onClick={() => setMapOpen(true)} className="grid size-12 place-items-center rounded-full bg-black/50 backdrop-blur-md" aria-label="Mapa">
            <MapIcon className="size-5" />
          </button>
        )}
      </div>

      {touch ? (
        <Joystick walker={walker} />
      ) : (
        <p className="pointer-events-none absolute bottom-6 left-6 rounded-full bg-black/45 px-4 py-2 text-[13px] text-white/85 backdrop-blur-md">{t(ui.tourHintDesk)}</p>
      )}
      {touch && (
        <p className="pointer-events-none absolute inset-x-0 bottom-44 text-center text-[12px] text-white/80 drop-shadow">{t(ui.tourHintTouch)}</p>
      )}

      {photo && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/80 p-4 backdrop-blur" onClick={() => setPhoto(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl" />
          <button type="button" className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white text-neutral-900" aria-label={t(ui.close)}>
            <X className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}

function Minimap({ b, walker, room, onGo, onClose }: { b: Built; walker: Walker; room: number; onGo: (x: number, z: number) => void; onClose: () => void }) {
  const { t } = useLang();
  const dot = useRef<SVGGElement>(null);
  const max = 190;
  const k = max / Math.max(b.width, b.depth);
  const w = b.width * k;
  const h = b.depth * k;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      dot.current?.setAttribute("transform", `translate(${walker.x * k} ${walker.z * k}) rotate(${(-walker.yaw * 180) / Math.PI})`);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [walker, k]);

  return (
    <div className="rounded-2xl bg-black/55 p-3 shadow-2xl backdrop-blur-md">
      <div className="mb-2 flex items-center justify-between gap-6">
        <span className="text-[11px] uppercase tracking-[0.16em] text-white/60">{t(ui.goTo)}</span>
        <button type="button" onClick={onClose} className="text-white/60 hover:text-white" aria-label={t(ui.close)}>
          <X className="size-4" />
        </button>
      </div>
      <svg width={w} height={h} viewBox={`-2 -2 ${w + 4} ${h + 4}`} className="block">
        {b.layout.rooms.map((r, i) => (
          <g key={r.id} onClick={() => onGo(r.x + r.w / 2, r.z + r.d / 2)} className="cursor-pointer">
            <rect
              x={r.x * k}
              y={r.z * k}
              width={r.w * k}
              height={r.d * k}
              rx={2}
              fill={i === room ? "#e8553e" : "rgba(255,255,255,0.14)"}
              stroke="rgba(255,255,255,0.55)"
              strokeWidth={1}
            >
              <title>{t(r.name)}</title>
            </rect>
          </g>
        ))}
        <g ref={dot} pointerEvents="none">
          <path d="M0 -9 L5 3 L0 0 L-5 3 Z" fill="#fff" />
        </g>
      </svg>
    </div>
  );
}

function Joystick({ walker }: { walker: Walker }) {
  const base = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = base.current;
    if (!el) return;
    let id: number | null = null;
    const R = 52;
    const set = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      let x = e.clientX - (r.left + r.width / 2);
      let y = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(x, y);
      if (d > R) {
        x = (x / d) * R;
        y = (y / d) * R;
      }
      walker.setJoy(x / R, y / R);
      if (knob.current) knob.current.style.transform = `translate(${x}px, ${y}px)`;
    };
    const down = (e: PointerEvent) => {
      e.stopPropagation();
      id = e.pointerId;
      el.setPointerCapture(e.pointerId);
      set(e);
    };
    const mv = (e: PointerEvent) => e.pointerId === id && set(e);
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      walker.setJoy(0, 0);
      if (knob.current) knob.current.style.transform = "";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", mv);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", mv);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [walker]);
  return (
    <div
      ref={base}
      className="absolute bottom-[max(24px,env(safe-area-inset-bottom))] left-6 grid size-32 touch-none place-items-center rounded-full border border-white/30 bg-black/35 backdrop-blur-md"
      aria-label="Joystick"
    >
      <div ref={knob} className="size-14 rounded-full bg-white/90 shadow-lg transition-transform duration-75" />
    </div>
  );
}
