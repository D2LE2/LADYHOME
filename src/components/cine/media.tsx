"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Property } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";

/** Video real en bucle, solo se reproduce cuando está visible. */
export function LoopVideo({ name, className, label }: { name: string; className?: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = `/media/video/${name}${small ? "-720" : ""}.mp4`;
          if (!reduce) v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "300px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [name]);
  return <video ref={ref} muted loop playsInline preload="none" poster={`/media/video/${name}.jpg`} aria-label={label} className={cn("size-full object-cover", className)} />;
}

/** Portada de una propiedad: video, foto o un fondo elegante si aún no hay fotos. */
export function Cover({ p, sizes, className, priority }: { p: Property; sizes: string; className?: string; priority?: boolean }) {
  const { t } = useLang();
  if (p.video) return <LoopVideo name={p.video} label={t(p.name)} className={className} />;
  if (p.photos[0])
    return <Image src={p.photos[0].src} alt={p.photos[0].alt ? t(p.photos[0].alt) : t(p.name)} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} />;
  return (
    <div className={cn("grid size-full place-items-center bg-[radial-gradient(120%_90%_at_30%_20%,#3a3d40,#141516)]", className)}>
      <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-white/45">{t(ui.noPhotosYet)}</p>
    </div>
  );
}

/** Medio completo, sin recortes: el original entero al centro y una versión difuminada llenando el fondo. */
export function Framed({ p, className }: { p: Property; className?: string }) {
  const { t } = useLang();
  const bg = p.video ? `/media/video/${p.video}.jpg` : p.photos[0]?.src;
  return (
    <div className={cn("relative size-full overflow-hidden", className)}>
      {bg && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={bg} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-3xl saturate-150" />
      )}
      <div aria-hidden className="absolute inset-0 bg-black/25" />
      <div className="absolute inset-0">
        {p.video ? (
          <LoopVideo name={p.video} label={t(p.name)} className="!object-contain" />
        ) : p.photos[0] ? (
          <Image src={p.photos[0].src} alt={p.photos[0].alt ? t(p.photos[0].alt) : t(p.name)} fill sizes="100vw" className="object-contain" />
        ) : null}
      </div>
    </div>
  );
}
