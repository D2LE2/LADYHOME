"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight, Bath, BedDouble, Box } from "lucide-react";
import { gsap, MQ, useIsoLayoutEffect } from "@/lib/gsap";
import { properties, usd } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Cover } from "./media";
import { kindLabel, statusLabel } from "../site/labels";

/** Slider de unidades: horizontal fijado en desktop, deslizable en móvil. */
export function Homes() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.desktop, () => {
      const track = q("[data-track]")[0] as HTMLElement;
      const slides = q("[data-slide]");
      const dist = () => track.scrollWidth - window.innerWidth;
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
      });
      slides.forEach((s) => {
        const media = s.querySelector("[data-media]");
        const copy = s.querySelectorAll("[data-copy] > *");
        gsap.fromTo(media, { xPercent: -12, scale: 1.15 }, { xPercent: 12, scale: 1.02, ease: "none", scrollTrigger: { trigger: s, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        gsap.fromTo(s.querySelector("[data-frame]"), { clipPath: "inset(8% 10% 8% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "power2.out", scrollTrigger: { trigger: s, containerAnimation: tween, start: "left 90%", end: "left 30%", scrub: true } });
        gsap.from(copy, { y: 50, autoAlpha: 0, stagger: 0.06, ease: "power3.out", scrollTrigger: { trigger: s, containerAnimation: tween, start: "left 70%", end: "left 25%", scrub: true } });
      });
      gsap.fromTo(q("[data-progress]"), { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: true } });
    });
    mm.add(MQ.mobile, () => {
      gsap.from(q("[data-head] > *"), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="casas" className="relative overflow-hidden bg-[#0d0e0f] text-white lg:h-[100svh]">
      <div data-head className="px-5 pt-24 sm:px-10 lg:absolute lg:left-0 lg:top-0 lg:z-10 lg:pt-28">
        <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-white/55">02 — {t(ui.homesKicker)}</p>
        <h2 className="mt-3 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-none tracking-[-0.045em] lg:hidden">{t(ui.homesTitle)}</h2>
      </div>

      <div
        data-track
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-16 sm:px-10 lg:mt-0 lg:h-full lg:snap-none lg:gap-0 lg:overflow-visible lg:p-0 lg:will-change-transform"
      >
        <div className="hidden h-full w-[38vw] shrink-0 flex-col justify-end px-10 pb-20 lg:flex">
          <h2 className="text-[clamp(3rem,6vw,6.4rem)] font-semibold leading-[0.9] tracking-[-0.055em]">
            {t(ui.homesTitle)}
            <span className="mt-3 block font-serif text-[0.7em] font-normal italic tracking-[-0.02em] text-[#ffd2c4]">Davenport, FL</span>
          </h2>
          <p className="mt-8 max-w-sm text-[17px] leading-relaxed text-white/65">{t(ui.homesSub)}</p>
        </div>

        {properties.map((p, i) => (
          <article key={p.slug} data-slide className="w-[86vw] shrink-0 snap-center sm:w-[70vw] lg:flex lg:h-full lg:w-[92vw] lg:items-center lg:gap-12 lg:px-10">
            <Link href={`/casa/${p.slug}`} data-frame className="group relative block aspect-[4/5] overflow-hidden rounded-[24px] sm:aspect-[4/3] lg:aspect-auto lg:h-[74vh] lg:w-[58vw] lg:shrink-0 lg:rounded-[28px]">
              <div data-media className="absolute inset-[-6%] will-change-transform">
                <Cover p={p} sizes="(min-width:1024px) 58vw, 86vw" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/10" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-black/40 px-3.5 py-2 text-[12px] font-semibold backdrop-blur-md">
                <span className={cn("size-2 rounded-full", p.status === "available" ? "bg-emerald-400" : p.status === "soon" ? "bg-amber-400" : "bg-neutral-400")} />
                {t(statusLabel(p))}
              </span>
              <span className="absolute bottom-5 right-5 grid size-14 place-items-center rounded-full bg-white text-neutral-950 transition-transform duration-500 group-hover:rotate-45 lg:size-16">
                <ArrowUpRight className="size-6" />
              </span>
              <p className="absolute bottom-5 left-5 text-[13px] font-semibold tabular-nums text-white/80 lg:hidden">
                0{i + 1} / 0{properties.length}
              </p>
            </Link>

            <div data-copy className="mt-5 lg:mt-0 lg:max-w-[26rem]">
              <p className="hidden text-[13px] font-semibold tabular-nums text-white/45 lg:block">
                0{i + 1} / 0{properties.length}
              </p>
              <p className="mt-2 text-[13px] font-medium uppercase tracking-[0.2em] text-white/55">{t(kindLabel(p))}</p>
              <h3 className="mt-2 text-[clamp(2.2rem,4.6vw,4.6rem)] font-semibold leading-[0.92] tracking-[-0.05em]">{t(p.name)}</h3>
              <div className="mt-5 flex gap-6 text-[15px] text-white/80">
                <span className="inline-flex items-center gap-2">
                  <BedDouble className="size-4" /> {p.beds} {t(ui.beds)}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Bath className="size-4" /> {p.baths} {p.baths === 1 ? t(ui.bath) : t(ui.baths)}
                </span>
              </div>
              <p className="mt-5 text-[16px] leading-relaxed text-white/65">{t(p.blurb)}</p>
              <p className="mt-5 text-[20px] font-semibold">{p.price ? `${usd(p.price)}${t(ui.perMonth)}` : <span className="text-[15px] font-medium text-white/55">{t(ui.price)}</span>}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`/casa/${p.slug}`} className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-semibold text-neutral-950 transition hover:scale-[1.03]">
                  {t(ui.viewInside)} <ArrowUpRight className="size-4" />
                </Link>
                <Link href={`/casa/${p.slug}/tour`} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 px-6 text-[14px] font-semibold transition hover:bg-white/10">
                  <Box className="size-4" /> 3D
                </Link>
              </div>
            </div>
          </article>
        ))}
        <div className="hidden w-[8vw] shrink-0 lg:block" />
      </div>

      <div className="absolute inset-x-10 bottom-10 hidden h-px bg-white/15 lg:block" aria-hidden>
        <div data-progress className="h-full origin-left bg-white" />
      </div>
    </section>
  );
}
