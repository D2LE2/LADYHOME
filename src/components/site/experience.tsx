"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bath, BedDouble, Box, Hand, Minus, Plus, X } from "lucide-react";
import { properties, usd } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { kindLabel, statusLabel } from "./labels";
import { Labels } from "./map-labels";

export { kindLabel, statusLabel };

const Stage = dynamic(() => import("./stage"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-b from-[#dfe8ee] to-[#9fb987]" />,
});

/** Plano 3D interactivo del terreno (360°). En móvil se activa con un toque para no bloquear el scroll. */
export function SiteExperience() {
  const { t } = useLang();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const [touch, setTouch] = useState(false);
  const p = properties.find((x) => x.slug === selected) ?? null;
  const section = useRef<HTMLElement>(null);
  const [mounted, setMounted] = useState(false);
  const [inView, setInView] = useState(false);

  // El 3D solo se monta cerca de la pantalla y deja de dibujar fuera de ella.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setMounted(true);
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)");
    const on = () => setTouch(coarse.matches);
    on();
    coarse.addEventListener("change", on);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => {
      coarse.removeEventListener("change", on);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const interactive = !touch || active;

  return (
    <section ref={section} id="mapa" className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#dfe8ee] text-white">
      <div className={cn("absolute inset-0", !interactive && "pointer-events-none")}>
        {mounted && <Stage selected={selected} hovered={hovered} onSelect={setSelected} onHover={setHovered} running={inView} />}
      </div>

      {mounted && <Labels selected={selected} hovered={hovered} onSelect={(s) => { setActive(true); setSelected(s); }} onHover={setHovered} />}

      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/45 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/55 to-transparent" />

      <div className={cn("pointer-events-none absolute left-5 top-24 max-w-xl transition-all duration-700 sm:left-10 sm:top-28", p && "-translate-y-3 opacity-0")}>
        <p className="label text-white/85">{t(ui.mapKicker)}</p>
        <h2 className="display mt-4 text-[clamp(2.8rem,6vw,5.6rem)] drop-shadow-[0_4px_30px_rgba(0,0,0,0.3)]">{t(ui.mapTitle)}</h2>
        <p className="mt-3 max-w-sm text-[16px] text-white/85">{t(ui.mapSub)}</p>
      </div>

      {touch && !active && (
        <button
          type="button"
          onClick={() => setActive(true)}
          className="absolute left-1/2 top-1/2 inline-flex h-14 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-neutral-950 shadow-2xl"
        >
          <Hand className="size-4" /> {t(ui.mapTitle)}
        </button>
      )}
      {touch && active && (
        <button type="button" onClick={() => setActive(false)} className="absolute right-5 top-24 inline-flex h-11 items-center gap-2 rounded-full bg-black/55 px-4 text-[13px] font-semibold backdrop-blur-md">
          <X className="size-4" /> {t(ui.close)}
        </button>
      )}

      {!touch && (
        <div className="absolute right-8 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          {[
            [-1, Plus],
            [1, Minus],
          ].map(([d, Icon]) => {
            const I = Icon as typeof Plus;
            return (
              <button
                key={d as number}
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent("lh:zoom", { detail: d }))}
                className="grid size-12 place-items-center rounded-full bg-black/45 backdrop-blur-md transition hover:bg-black/65"
                aria-label={d === -1 ? "Acercar" : "Alejar"}
              >
                <I className="size-5" />
              </button>
            );
          })}
        </div>
      )}

      {/* Lista */}
      <div className={cn("absolute inset-x-0 bottom-0 px-5 pb-[max(20px,env(safe-area-inset-bottom))] transition-all duration-500 sm:px-10 sm:pb-8", p && "max-sm:pointer-events-none max-sm:translate-y-6 max-sm:opacity-0")}>
        <ul className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          {properties.map((x) => (
            <li key={x.slug} className="snap-start">
              <button
                type="button"
                onClick={() => {
                  setActive(true);
                  setSelected(x.slug);
                }}
                onMouseEnter={() => setHovered(x.slug)}
                onMouseLeave={() => setHovered(null)}
                className={cn(
                  "flex min-w-[190px] flex-col items-start rounded-2xl px-4 py-3 text-left backdrop-blur-xl transition-all duration-300",
                  selected === x.slug ? "bg-white text-neutral-900" : "bg-black/30 text-white ring-1 ring-white/20 hover:bg-black/45",
                )}
              >
                <span className="flex items-center gap-2 text-[12px] font-medium opacity-80">
                  <span className={cn("size-2 rounded-full", x.status === "available" ? "bg-emerald-400" : x.status === "soon" ? "bg-amber-400" : "bg-neutral-400")} />
                  {t(kindLabel(x))}
                </span>
                <span className="mt-1 text-[16px] font-semibold tracking-[-0.02em]">{t(x.name)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Ficha */}
      <aside
        aria-live="polite"
        className={cn(
          "absolute z-30 text-neutral-900 transition-all duration-500 ease-out",
          "inset-x-3 bottom-[max(12px,env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-auto sm:right-8 sm:top-28 sm:w-[380px]",
          p ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0",
        )}
      >
        {p && (
          <div className="rounded-[26px] bg-white/95 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-neutral-500">
                  <span className={cn("size-2 rounded-full", p.status === "available" ? "bg-emerald-500" : p.status === "soon" ? "bg-amber-500" : "bg-neutral-400")} />
                  {t(statusLabel(p))}
                </p>
                <h3 className="mt-2 text-[28px] font-semibold leading-none tracking-[-0.04em]">{t(p.name)}</h3>
                <p className="mt-1 text-[14px] text-neutral-500">{t(kindLabel(p))} · Davenport, FL</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200" aria-label={t(ui.close)}>
                <X className="size-4" />
              </button>
            </div>
            <div className="mt-5 flex gap-5 text-[14px] text-neutral-700">
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="size-4" /> {p.beds} {t(ui.beds)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Bath className="size-4" /> {p.baths} {p.baths === 1 ? t(ui.bath) : t(ui.baths)}
              </span>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-neutral-600">{t(p.blurb)}</p>
            <p className="mt-4 text-[20px] font-semibold tracking-[-0.03em]">{p.price ? `${usd(p.price)}${t(ui.perMonth)}` : <span className="text-[15px] font-medium text-neutral-500">{t(ui.price)}</span>}</p>
            <div className="mt-6 grid gap-2.5">
              <Link href={`/casa/${p.slug}/tour`} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-neutral-950 text-[15px] font-semibold text-white transition hover:bg-neutral-800">
                <Box className="size-4" /> {t(ui.enter)}
              </Link>
              <Link href={`/casa/${p.slug}`} className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-neutral-100 text-[14px] font-medium hover:bg-neutral-200">
                {t(ui.details)} <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </section>
  );
}
