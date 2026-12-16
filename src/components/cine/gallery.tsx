"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { gsap, MQ, useIsoLayoutEffect } from "@/lib/gsap";
import { grounds } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const layout = [
  "lg:col-span-7 aspect-[16/10]",
  "lg:col-span-5 aspect-[4/5] lg:mt-24",
  "lg:col-span-5 aspect-[4/5]",
  "lg:col-span-7 aspect-[16/11] lg:mt-16",
  "lg:col-span-6 aspect-[4/3]",
  "lg:col-span-6 aspect-[4/3] lg:mt-20",
];

export function Gallery() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.from(q("[data-head] > *"), { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } });
      q("[data-tile]").forEach((tile) => {
        gsap
          .timeline({ scrollTrigger: { trigger: tile, start: "top 88%", once: true } })
          .fromTo(tile, { clipPath: "inset(100% 0% 0% 0% round 22px)" }, { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 1.4, ease: "expo.out" })
          .fromTo(tile.querySelector("img"), { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0);
      });
    });
    mm.add(MQ.desktop, () => {
      q("[data-tile]").forEach((tile, i) => {
        gsap.to(tile.querySelector("[data-par]"), { yPercent: i % 2 ? -8 : 8, ease: "none", scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="galeria" className="bg-ivory py-24 text-ink sm:py-40">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-10">
        <div data-head className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="label text-[#8a6d3b]">{t(ui.galleryKicker)}</p>
            <h2 className="display mt-5 text-[clamp(3rem,8vw,7.5rem)]">
              {t(ui.galleryTitle)}
              <span className="italic text-[#8a6d3b]">.</span>
            </h2>
          </div>
          <p className="max-w-sm text-[17px] leading-relaxed text-ink/60">{t(ui.realPhotos)}</p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          {grounds.map((g, i) => (
            <button
              key={g.src + i}
              type="button"
              data-tile
              onClick={() => setOpen(i)}
              className={cn("group relative overflow-hidden rounded-[22px] bg-neutral-200 text-left", layout[i % layout.length])}
            >
              <div data-par className="absolute inset-[-8%]">
                <Image src={g.src} alt={t(g.alt)} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover transition duration-[1.4s] ease-out group-hover:scale-105" />
              </div>
              <span className="absolute bottom-4 left-4 translate-y-2 rounded-full bg-black/45 px-3.5 py-1.5 text-[12px] font-medium text-white opacity-0 backdrop-blur-md transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                {t(g.alt)}
              </span>
            </button>
          ))}
        </div>
      </div>
      {open !== null && <Lightbox index={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Lightbox({ index, onClose }: { index: number; onClose: () => void }) {
  const { t } = useLang();
  const [i, setI] = useState(index);
  const stage = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  const touch = useRef<number | null>(null);
  const n = grounds.length;

  const go = useCallback(
    (d: number) => {
      dir.current = d;
      setI((v) => (v + d + n) % n);
    },
    [n],
  );

  useEffect(() => {
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [go, onClose]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    gsap.fromTo(el, { xPercent: 12 * dir.current, autoAlpha: 0, scale: 1.04 }, { xPercent: 0, autoAlpha: 1, scale: 1, duration: 0.8, ease: "expo.out" });
  }, [i]);

  const g = grounds[i];
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div ref={stage} className="relative h-[78vh] w-full max-w-6xl">
        <Image src={g.src} alt={t(g.alt)} fill sizes="100vw" className="object-contain" priority />
      </div>
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[14px] text-white/75">
        {i + 1} / {n} · {t(g.alt)}
      </p>
      <button type="button" onClick={onClose} className="absolute right-5 top-5 grid size-12 place-items-center rounded-full bg-white text-neutral-900" aria-label={t(ui.close)}>
        <X className="size-5" />
      </button>
      <button type="button" onClick={() => go(-1)} className="absolute left-4 top-1/2 hidden size-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 sm:grid" aria-label="Anterior">
        <ArrowLeft className="size-5" />
      </button>
      <button type="button" onClick={() => go(1)} className="absolute right-4 top-1/2 hidden size-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur transition hover:bg-white/20 sm:grid" aria-label="Siguiente">
        <ArrowRight className="size-5" />
      </button>
    </div>
  );
}
