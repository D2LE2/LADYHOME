"use client";

import { useEffect, useRef } from "react";
import { properties } from "@/lib/properties";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { labelPos } from "./scene";

/** Etiquetas HTML que siguen a cada casa del plano 3D. */
export function Labels({
  selected,
  hovered,
  onSelect,
  onHover,
}: {
  selected: string | null;
  hovered: string | null;
  onSelect: (s: string) => void;
  onHover: (s: string | null) => void;
}) {
  const { t } = useLang();
  const refs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      refs.current.forEach((el, slug) => {
        const p = labelPos.get(slug);
        if (!p) return;
        el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -100%)`;
        el.style.opacity = p.v ? "1" : "0";
      });
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {properties.map((p) => (
        <button
          key={p.slug}
          ref={(el) => {
            if (el) refs.current.set(p.slug, el);
            else refs.current.delete(p.slug);
          }}
          type="button"
          onClick={() => onSelect(p.slug)}
          onMouseEnter={() => onHover(p.slug)}
          onMouseLeave={() => onHover(null)}
          style={{ opacity: 0 }}
          className={cn(
            "pointer-events-auto absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold shadow-lg backdrop-blur-md transition-[background-color,color,opacity] duration-300 will-change-transform",
            selected === p.slug || hovered === p.slug ? "bg-white text-neutral-900" : "bg-neutral-950/55 text-white",
          )}
        >
          <span className={cn("size-2 rounded-full", p.status === "available" ? "bg-emerald-400" : p.status === "soon" ? "bg-amber-400" : "bg-neutral-400")} />
          {t(p.name)}
        </button>
      ))}
    </div>
  );
}
