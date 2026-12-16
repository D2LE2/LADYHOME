"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, Footprints, Home as HomeIcon, MapPin, Tag } from "lucide-react";
import { bySlug, properties, usd, type Property } from "@/lib/properties";
import { ui, useLang, type T } from "@/lib/i18n";
import { gsap, MQ, useIsoLayoutEffect } from "@/lib/gsap";
import { cn } from "@/lib/cn";
import { Header } from "@/components/ui/header";
import { Cover } from "@/components/cine/media";
import { Visit, Footer } from "@/components/lux/finale";
import { kindLabel, statusLabel } from "@/components/site/labels";

const GOLD = "text-[#9c7a3c]";
const L = {
  details: { es: "Detalles", en: "Details" },
  type: { es: "Tipo", en: "Type" },
  rooms: { es: "Habitaciones", en: "Bedrooms" },
  bathsT: { es: "Baños", en: "Bathrooms" },
  priceT: { es: "Precio", en: "Price" },
  where: { es: "Ubicación", en: "Location" },
  insideK: { es: "Recorrido real", en: "Real tour" },
  insideT: { es: "Entra y recórrelo por dentro.", en: "Step in and walk through it." },
  insideS: {
    es: "Sala, cocina, baño y habitación, con fotos reales del interior. Solo baja y camina.",
    en: "Living room, kitchen, bathroom and bedroom, from real interior photos. Just scroll and walk.",
  },
  others: { es: "Otros hogares en Leydi's Home", en: "More homes at Leydi's Home" },
  soonNote: {
    es: "Estamos preparando fotos y recorrido de este hogar. Pide una visita y te lo mostramos en persona.",
    en: "Photos and a tour of this home are on the way. Request a visit and we'll show it to you in person.",
  },
} satisfies Record<string, T>;

export function Detail({ slug }: { slug: string }) {
  const { t } = useLang();
  const p = bySlug(slug)!;
  const root = useRef<HTMLDivElement>(null);
  const hasTour = !!p.interior?.length;
  const tourHref = `/casa/${p.slug}/tour`;

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-hero-media]"), { scale: 1.18, duration: 2.4 }, 0)
        .from(q("[data-line] > span"), { yPercent: 115, duration: 1.4, stagger: 0.08 }, 0.15)
        .from(q("[data-fade]"), { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.07, ease: "power3.out" }, 0.6);
      gsap.to(q("[data-hero-media]"), { yPercent: 14, ease: "none", scrollTrigger: { trigger: q("[data-hero]")[0], start: "top top", end: "bottom top", scrub: true } });
      q("[data-reveal]").forEach((r) =>
        gsap.from(r, { y: 60, autoAlpha: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: r, start: "top 86%", once: true } }),
      );
      const inside = q("[data-inside-img]")[0];
      if (inside) gsap.fromTo(inside, { scale: 1.2 }, { scale: 1, ease: "none", scrollTrigger: { trigger: inside, start: "top bottom", end: "bottom top", scrub: 1 } });
    });
    return () => mm.revert();
  }, [slug]);

  const facts: [typeof BedDouble, T, string][] = [
    [HomeIcon, L.type, t(kindLabel(p))],
    [BedDouble, L.rooms, String(p.beds)],
    [Bath, L.bathsT, String(p.baths)],
    [Tag, L.priceT, p.price ? `${usd(p.price)}${t(ui.perMonth)}` : t(ui.price)],
    [MapPin, L.where, "Davenport, FL"],
  ];
  const others = properties.filter((o) => o.slug !== p.slug && (o.photos.length || o.video)).slice(0, 3);
  const insideImg = p.interior?.find((s) => s.id === "sala-2")?.src ?? p.interior?.[1]?.src;

  return (
    <div ref={root}>
      <Header overlay />
      <section data-hero className="relative h-[100svh] min-h-[600px] overflow-hidden bg-[#0d0e0f] text-white">
        <div data-hero-media className="absolute inset-0 will-change-transform">
          {p.video || p.photos.length ? (
            <Cover p={p} sizes="100vw" priority />
          ) : (
            <Image src="/media/fotos/terreno-3.webp" alt={t(ui.realPhotos)} fill sizes="100vw" priority className="object-cover" />
          )}
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/0 to-black/75" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1600px] flex-col justify-end px-5 pb-10 sm:px-10 sm:pb-14">
          <Link data-fade href="/#casas" className="mb-auto mt-24 inline-flex w-fit items-center gap-2 text-[14px] font-medium text-white/85 hover:text-white sm:mt-28">
            <ArrowLeft className="size-4" /> {t(ui.back)}
          </Link>
          <p data-fade className="label flex items-center gap-2 text-white/85">
            <span className={cn("size-2 rounded-full", p.status === "available" ? "bg-emerald-400" : p.status === "soon" ? "bg-amber-400" : "bg-neutral-400")} />
            {t(statusLabel(p))} · {t(kindLabel(p))} · Davenport, FL
          </p>
          <h1 className="display mt-5 text-[clamp(3.4rem,11vw,10rem)]">
            <span className="line" data-line>
              <span>{t(p.name)}</span>
            </span>
          </h1>
          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div data-fade className="flex flex-wrap gap-6 text-[16px] text-white/85">
              <span className="inline-flex items-center gap-2">
                <BedDouble className="size-5" /> {p.beds} {t(ui.beds)}
              </span>
              <span className="inline-flex items-center gap-2">
                <Bath className="size-5" /> {p.baths} {p.baths === 1 ? t(ui.bath) : t(ui.baths)}
              </span>
              <span className="font-semibold text-white">{p.price ? `${usd(p.price)}${t(ui.perMonth)}` : t(ui.price)}</span>
            </div>
            <div data-fade className="flex flex-col gap-3 sm:flex-row">
              {hasTour && (
                <Link href={tourHref} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-neutral-950 transition hover:scale-[1.03]">
                  <Footprints className="size-4" /> {t(ui.enterReal)}
                </Link>
              )}
              <a
                href="#visita"
                className={cn(
                  "inline-flex h-14 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold transition",
                  hasTour ? "border border-white/40 backdrop-blur-sm hover:bg-white hover:text-neutral-950" : "bg-white text-neutral-950 hover:scale-[1.03]",
                )}
              >
                {t(ui.requestVisit)} <ArrowDown className="size-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <main className="bg-[#f7f3ec] text-ink">
        <section className="mx-auto grid max-w-[1500px] gap-14 px-5 py-24 sm:px-10 lg:grid-cols-12 lg:py-32">
          <div data-reveal className="lg:col-span-7">
            <p className={cn("label", GOLD)}>{t(kindLabel(p))} · Leydi&apos;s Home</p>
            <p className="display mt-6 text-[clamp(2.2rem,3.8vw,3.8rem)] leading-[1.06]">{t(p.blurb)}</p>
            {p.status === "soon" && <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-ink/60">{t(L.soonNote)}</p>}
          </div>
          <dl data-reveal className="self-end lg:col-span-5">
            <p className="label mb-4 text-ink/45">{t(L.details)}</p>
            {facts.map(([Icon, k, v]) => (
              <div key={k.es} className="flex items-center justify-between gap-6 border-t border-ink/10 py-4 last:border-b">
                <dt className="inline-flex items-center gap-3 text-[15px] text-ink/55">
                  <Icon className="size-4 text-[#9c7a3c]" /> {t(k)}
                </dt>
                <dd className="text-right text-[16px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {hasTour && insideImg && (
          <section className="px-5 pb-24 sm:px-10 lg:pb-32">
            <Link href={tourHref} data-reveal className="group relative mx-auto block h-[78svh] min-h-[480px] max-w-[1500px] overflow-hidden rounded-[32px] bg-ink text-ivory">
              <div data-inside-img className="absolute inset-0">
                <Image src={insideImg} alt="" fill sizes="100vw" className="object-cover transition duration-[1.6s] group-hover:scale-[1.04]" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,9,0.15)_30%,rgba(10,10,9,0.78)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-6 p-7 sm:p-12 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <p className="label text-[#e3c98f]">{t(L.insideK)}</p>
                  <p className="display mt-4 text-[clamp(2.4rem,5vw,4.8rem)]">{t(L.insideT)}</p>
                  <p className="mt-4 max-w-lg text-[17px] text-ivory/80">{t(L.insideS)}</p>
                </div>
                <span className="inline-flex h-16 w-fit items-center gap-4 rounded-full bg-ivory pl-7 pr-2 text-[16px] font-semibold text-ink">
                  {t(ui.enterReal)}
                  <span className="grid size-12 place-items-center rounded-full bg-ink text-ivory transition-transform duration-500 group-hover:rotate-45">
                    <ArrowUpRight className="size-5" />
                  </span>
                </span>
              </div>
            </Link>
          </section>
        )}

        {p.photos.length > 0 && <Slideshow p={p} />}

        {others.length > 0 && (
          <section className="mx-auto max-w-[1500px] px-5 py-24 sm:px-10 lg:py-32">
            <h2 data-reveal className="display text-[clamp(2.4rem,4.4vw,4.2rem)]">{t(L.others)}</h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {others.map((o) => {
                const src = o.video ? `/media/video/${o.video}.jpg` : o.photos[0]?.src;
                return (
                  <Link key={o.slug} href={`/casa/${o.slug}`} data-reveal className="group block">
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-[24px] bg-[#e9e2d6]">
                      {src && <Image src={src} alt={t(o.name)} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition duration-[1.2s] group-hover:scale-[1.06]" />}
                    </span>
                    <span className="mt-4 flex items-center justify-between gap-4">
                      <span>
                        <span className="display block text-[28px]">{t(o.name)}</span>
                        <span className="text-[14px] text-ink/55">
                          {t(kindLabel(o))} · {o.beds} {t(ui.beds)} · {o.baths} {o.baths === 1 ? t(ui.bath) : t(ui.baths)}
                        </span>
                      </span>
                      <span className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/15 transition group-hover:bg-ink group-hover:text-ivory">
                        <ArrowUpRight className="size-5" />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <Visit preset={p.slug} />
      </main>
      <Footer />
    </div>
  );
}

/** Galería: fundido con zoom lento, flechas, deslizar y miniaturas. Fotos completas, sin recortes. */
function Slideshow({ p }: { p: Property }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const n = p.photos.length;
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const touch = useRef<number | null>(null);
  const go = useCallback((d: number) => setI((v) => (v + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2) return;
    const id = window.setInterval(() => go(1), 6500);
    return () => window.clearInterval(id);
  }, [go, n, i]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    layers.current.forEach((el, k) => {
      if (!el) return;
      if (k === i) {
        gsap.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: reduce ? 0 : 1.2, ease: "power2.inOut", zIndex: 2 });
        gsap.fromTo(el.querySelectorAll("img")[1], { scale: 1.06 }, { scale: 1, duration: reduce ? 0 : 6.5, ease: "none" });
      } else gsap.to(el, { autoAlpha: 0, duration: reduce ? 0 : 1.2, delay: reduce ? 0 : 0.2, zIndex: 1 });
    });
  }, [i]);

  return (
    <section data-reveal className="mx-auto max-w-[1500px] px-5 sm:px-10">
      <div className="flex items-end justify-between gap-6 pb-6">
        <div>
          <p className={cn("label", GOLD)}>{t(ui.photos)}</p>
          <p className="display mt-3 text-[clamp(1.6rem,2.6vw,2.4rem)] italic" aria-live="polite">
            {p.photos[i].alt ? t(p.photos[i].alt!) : t(p.name)}
          </p>
        </div>
        {n > 1 && (
          <div className="flex shrink-0 items-center gap-3">
            <span className="mr-2 hidden text-[14px] tabular-nums text-ink/55 sm:inline">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(-1)} className="grid size-12 place-items-center rounded-full border border-ink/15 transition hover:bg-ink hover:text-ivory" aria-label="Anterior">
              <ArrowLeft className="size-5" />
            </button>
            <button type="button" onClick={() => go(1)} className="grid size-12 place-items-center rounded-full bg-ink text-ivory transition hover:scale-105" aria-label="Siguiente">
              <ArrowRight className="size-5" />
            </button>
          </div>
        )}
      </div>
      <div
        className="relative h-[72svh] min-h-[420px] overflow-hidden rounded-[32px] bg-[#1b1c1d]"
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current === null) return;
          const dx = e.changedTouches[0].clientX - touch.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        {p.photos.map((ph, k) => (
          <div key={ph.src} ref={(el) => void (layers.current[k] = el)} className={cn("absolute inset-0", k !== 0 && "invisible opacity-0")}>
            <Image src={ph.src.replace(".webp", "-sm.webp")} alt="" aria-hidden fill sizes="30vw" className="scale-125 object-cover opacity-70 blur-3xl saturate-150" />
            <Image src={ph.src} alt={ph.alt ? t(ph.alt) : t(p.name)} fill sizes="(min-width:1500px) 1500px, 100vw" className="object-contain will-change-transform" priority={k === 0} />
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2 pt-5">
          {p.photos.map((ph, k) => (
            <button key={ph.src} type="button" onClick={() => setI(k)} className={cn("relative h-16 w-24 shrink-0 overflow-hidden rounded-xl transition-opacity sm:h-20 sm:w-32", k === i ? "opacity-100 ring-2 ring-ink ring-offset-2 ring-offset-[#f7f3ec]" : "opacity-50 hover:opacity-80")} aria-label={`${k + 1}`}>
              <Image src={ph.src.replace(".webp", "-sm.webp")} alt="" fill sizes="128px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
