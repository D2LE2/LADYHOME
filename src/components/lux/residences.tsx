"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Bath, BedDouble } from "lucide-react";
import { gsap, MQ, ScrollTrigger, useIsoLayoutEffect } from "@/lib/gsap";
import { properties, usd, type Property } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Framed } from "../cine/media";
import { kindLabel, statusLabel } from "../site/labels";

const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];

/** Cada residencia con fotos o video es un capítulo: la imagen se abre de ventana a pantalla completa. */
export function Residences() {
  const { t } = useLang();
  const featured = properties.filter((p) => p.photos.length > 0 || p.video);
  const soon = properties.filter((p) => !(p.photos.length > 0 || p.video));

  return (
    <section id="casas" className="relative bg-[#f7f3ec] text-ink">
      <Rail items={featured} />

      {soon.length > 0 && (
        <div className="mx-auto max-w-[1600px] px-5 pb-28 pt-10 sm:px-10">
          <p className="label text-ink/50">{t(ui.comingSoon)}</p>
          <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
            {soon.map((p) => (
              <li key={p.slug}>
                <Link href={`/casa/${p.slug}`} className="group flex items-center justify-between gap-6 py-6 transition-colors hover:text-[#9c7a3c]">
                  <span className="display text-[clamp(2rem,4vw,3.4rem)]">{t(p.name)}</span>
                  <span className="flex items-center gap-6 text-[14px] text-ink/60">
                    <span className="hidden sm:inline">
                      {t(kindLabel(p))} · {p.beds} {t(ui.beds)} · {p.baths} {p.baths === 1 ? t(ui.bath) : t(ui.baths)}
                    </span>
                    <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

/**
 * Recorrido horizontal: al bajar, las residencias pasan de lado como si giraras por el terreno.
 * Cada una se ve completa (sin recortes) y un clic lleva a su página.
 */
function Rail({ items }: { items: Property[] }) {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useIsoLayoutEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr) return;
    const q = gsap.utils.selector(el);
    const n = items.length;
    const mm = gsap.matchMedia();
    mm.add(MQ.desktop, () => {
      const dist = () => tr.scrollWidth - window.innerWidth;
      const move = gsap.to(tr, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.3 * (n - 1)}`,
          scrub: 1.4,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // cada hogar se detiene centrado en pantalla
          snap: { snapTo: (v: number) => Math.round(v * (n - 1)) / (n - 1), inertia: false, duration: { min: 0.4, max: 1 }, delay: 0.1, ease: "power3.inOut" },
          onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
        },
      });
      stRef.current = move.scrollTrigger ?? null;
      q("[data-slide]").forEach((sl: Element) => {
        const s = gsap.utils.selector(sl);
        gsap.fromTo(s("[data-media]"), { scale: 0.88, rotateY: -12, opacity: 0.5 }, { scale: 1, rotateY: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: sl, containerAnimation: move, start: "left 100%", end: "left 30%", scrub: true } });
        gsap.fromTo(s("[data-l]"), { yPercent: 110 }, { yPercent: 0, stagger: 0.02, ease: "power3.out", scrollTrigger: { trigger: sl, containerAnimation: move, start: "left 75%", end: "left 20%", scrub: true } });
        gsap.fromTo(s("[data-info]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: "power2.out", scrollTrigger: { trigger: sl, containerAnimation: move, start: "left 65%", end: "left 15%", scrub: true } });
      });
    });
    return () => mm.revert();
  }, [items.length]);

  /** Lleva el scroll exactamente al hogar elegido. */
  const goTo = (i: number) => {
    const st = stRef.current;
    if (!st) return document.getElementById(`hogar-${items[i].slug}`)?.scrollIntoView({ behavior: "smooth" });
    const y = st.start + (st.end - st.start) * (i / (items.length - 1));
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={root} className="relative h-screen overflow-hidden bg-[#f7f3ec] max-lg:h-auto">
      {/* índice de hogares: un clic te lleva justo a cada uno */}
      <nav className="absolute inset-x-0 top-[84px] z-10 flex justify-center px-5 max-lg:hidden">
        <ol className="flex items-center gap-1 rounded-full bg-white/70 p-1.5 shadow-[0_10px_40px_-20px_rgba(40,30,15,0.4)] ring-1 ring-black/5 backdrop-blur-xl">
          {items.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => goTo(i)}
                className={cn("rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-500", active === i ? "bg-ink text-ivory" : "text-ink/60 hover:text-ink")}
              >
                {t(p.name)}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div ref={track} className="flex h-full w-max will-change-transform max-lg:w-full max-lg:flex-col">
        {items.map((p, i) => {
          const name = t(p.name);
          return (
            <article key={p.slug} id={`hogar-${p.slug}`} data-slide className="relative flex h-screen w-screen shrink-0 items-center justify-center px-5 pt-24 sm:px-10 lg:pt-28 [perspective:1600px] max-lg:h-auto max-lg:py-16">
              <Link
                href={p.interior?.length ? `/casa/${p.slug}/tour` : `/casa/${p.slug}`}
                className="group mx-auto grid w-full max-w-[1500px] items-center gap-8 lg:grid-cols-12 lg:gap-14"
              >
                <div data-media className="relative aspect-video w-full overflow-hidden rounded-[30px] shadow-[0_50px_100px_-40px_rgba(40,30,15,0.45)] ring-1 ring-black/5 will-change-transform lg:col-span-8">
                  <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03]">
                    <Framed p={p} />
                  </div>
                  <span className="label absolute left-5 top-5 rounded-full bg-black/45 px-3 py-1.5 text-ivory/90 backdrop-blur-md">{t(ui.realBadge)}</span>
                  <span className="absolute bottom-5 right-5 grid size-14 place-items-center rounded-full bg-ivory text-ink shadow-xl transition-transform duration-500 group-hover:scale-110">
                    <ArrowUpRight className="size-5 transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                </div>
                <div className="lg:col-span-4">
                  <p className="label text-[#9c7a3c]">
                    {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {t(kindLabel(p))}
                  </p>
                  <h3 className="display mt-4 pb-[0.08em] text-[clamp(2.8rem,4.8vw,5.6rem)] leading-[0.95]" aria-label={name}>
                    {name.split(" ").map((w, wi) => (
                      <span key={wi} aria-hidden className="mr-[0.22em] inline-block overflow-hidden whitespace-nowrap pb-[0.08em] align-bottom">
                        {w.split("").map((ch, k) => (
                          <span key={k} data-l className="inline-block">
                            {ch}
                          </span>
                        ))}
                      </span>
                    ))}
                  </h3>
                  <div data-info>
                    <p className="mt-5 flex items-center gap-2 text-[13px] text-ink/80">
                      <span className={cn("size-1.5 rounded-full", p.status === "available" ? "bg-emerald-500" : "bg-amber-500")} /> {t(statusLabel(p))}
                    </p>
                    <p className="mt-4 max-w-md text-[16px] leading-relaxed text-ink/70">{t(p.blurb)}</p>
                    <div className="mt-6 flex items-center gap-6 border-y border-ink/12 py-5 text-[14px] text-ink/85">
                      <span className="inline-flex items-center gap-2">
                        <BedDouble className="size-4" strokeWidth={1.5} /> {p.beds} {t(ui.beds)}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Bath className="size-4" strokeWidth={1.5} /> {p.baths} {p.baths === 1 ? t(ui.bath) : t(ui.baths)}
                      </span>
                      <span className="ml-auto font-serif text-[19px] italic">{p.price ? `${usd(p.price)}${t(ui.perMonth)}` : t(ui.price)}</span>
                    </div>
                    <span className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-ink px-7 text-[14px] font-semibold text-ivory transition group-hover:bg-black">
                      {p.interior?.length ? t(ui.enterReal) : t(ui.viewHome)} <ArrowUpRight className="size-4" />
                    </span>
                  </div>
                </div>
              </Link>
            </article>
          );
        })}
      </div>
      <div aria-hidden className="absolute inset-x-5 bottom-6 h-px bg-ink/12 sm:inset-x-10 max-lg:hidden">
        <div className="h-full origin-left bg-[#9c7a3c] transition-transform duration-700" style={{ transform: `scaleX(${(active + 1) / items.length})` }} />
      </div>
    </div>
  );
}
