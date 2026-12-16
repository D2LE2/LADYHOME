"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { gsap, MQ, useIsoLayoutEffect } from "@/lib/gsap";
import { ui, useLang } from "@/lib/i18n";

export function Hero() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // Elige la calidad del video según la pantalla.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    v.src = small ? "/media/video/terreno-720.mp4" : "/media/video/terreno.mp4";
    const ready = () => window.dispatchEvent(new Event("lh:hero-ready"));
    v.addEventListener("canplaythrough", ready, { once: true });
    v.play().catch(() => {});
    return () => v.removeEventListener("canplaythrough", ready);
  }, []);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.set(q("[data-line] > span"), { yPercent: 115 });
      gsap.set(q("[data-fade]"), { autoAlpha: 0, y: 24 });
      gsap.set(q("[data-media]"), { scale: 1.18 });
      const intro = () => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(q("[data-media]"), { scale: 1.04, duration: 2.6 }, 0)
          .to(q("[data-line] > span"), { yPercent: 0, duration: 1.5, stagger: 0.1 }, 0.15)
          .to(q("[data-fade]"), { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.08, ease: "power3.out" }, 0.7);
      };
      window.addEventListener("lh:intro", intro, { once: true });

      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
        .to(q("[data-media]"), { yPercent: 18, scale: 1.16, ease: "none" }, 0)
        .to(q("[data-copy]"), { yPercent: -40, autoAlpha: 0, ease: "none" }, 0)
        .to(q("[data-shade]"), { opacity: 0.85, ease: "none" }, 0);
      return () => window.removeEventListener("lh:intro", intro);
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[600px] overflow-hidden bg-[#0d0e0f] text-white">
      <div data-media className="absolute inset-0 will-change-transform">
        <video ref={video} muted loop playsInline autoPlay preload="auto" poster="/media/video/terreno.jpg" className="size-full object-cover" aria-label="Video del terreno" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/10 to-black/70" />
      <div data-shade aria-hidden className="absolute inset-0 bg-black opacity-0" />

      <div data-copy className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-10 sm:px-10 sm:pb-14">
        <p data-fade className="mb-5 text-[12px] font-semibold uppercase tracking-[0.3em] text-white/75">
          {t(ui.forRent)}
        </p>
        <h1 className="text-[clamp(3.2rem,11vw,10.5rem)] font-semibold leading-[0.88] tracking-[-0.055em]">
          <span className="line" data-line>
            <span>{t(ui.heroA)}</span>
          </span>
          <span className="line" data-line>
            <span className="font-serif font-normal italic tracking-[-0.025em] text-[#ffd2c4]">{t(ui.heroB)}</span>
          </span>
        </h1>
        <div className="mt-8 flex flex-col gap-8 lg:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p data-fade className="max-w-md text-[16px] leading-relaxed text-white/85 sm:text-[18px]">
            {t(ui.heroSub2)}
          </p>
          <div data-fade className="flex flex-col gap-3 sm:flex-row">
            <a href="#llegada" className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-neutral-950 transition hover:scale-[1.03]">
              {t(ui.ctaWalk)} <ArrowDown className="size-4" />
            </a>
            <Link href="#casas" className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-white/35 px-7 text-[15px] font-semibold backdrop-blur-sm transition hover:bg-white hover:text-neutral-950">
              {t(ui.ctaHomes)} <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>

      <div data-fade className="absolute right-6 top-1/2 z-10 hidden -translate-y-1/2 flex-col items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-white/60 lg:flex [writing-mode:vertical-rl]">
        {t(ui.scroll)}
        <span className="relative h-14 w-px overflow-hidden bg-white/20">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.2s_ease-in-out_infinite] bg-white" />
        </span>
      </div>
    </section>
  );
}
