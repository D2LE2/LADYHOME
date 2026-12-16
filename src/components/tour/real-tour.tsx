"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/gsap";
import type { Property } from "@/lib/properties";
import { ui, useLang, type T } from "@/lib/i18n";

const NOTES: Record<string, T> = {
  llegada: { es: "Desliza para entrar", en: "Scroll to step inside" },
  sala: { es: "Chimenea eléctrica, TV y alacena. El pasillo lleva a la habitación.", en: "Electric fireplace, TV and pantry. The hallway leads to the bedroom." },
  "sala-2": { es: "Sillones reclinables con mesitas y comedor junto a la ventana.", en: "Recliners with trays and a dining table by the window." },
  cocina: { es: "Estufa de cuatro hornillas, horno, microondas y refrigerador grande.", en: "Four-burner range, oven, microwave and a full-size fridge." },
  bano: { es: "Ducha con mampara, lavamanos de madera y tragaluz.", en: "Glass shower, wood vanity and a skylight." },
  "bano-2": { es: "Inodoro y clóset de blancos.", en: "Toilet and linen closet." },
  habitacion: { es: "Cama grande con repisas a cada lado.", en: "Large bed with shelves on each side." },
  "habitacion-2": { es: "Clóset con puertas de espejo y aire acondicionado.", en: "Mirrored closet and air conditioning." },
  "habitacion-3": { es: "Cómoda de seis gavetas y TV.", en: "Six-drawer dresser and TV." },
};
const L = {
  back: { es: "Volver", en: "Back" },
  inside: { es: "Recorrido por dentro", en: "Inside tour" },
  end: { es: "¿Te gustó?", en: "Like it?" },
  visit: { es: "Pedir una visita", en: "Request a visit" },
} satisfies Record<string, T>;

/**
 * Recorrido por dentro, todo con el scroll:
 * empiezas frente al RV, la cámara entra por la puerta y luego pasa de cuarto en cuarto.
 * Cada foto se muestra completa, grande y nítida; el marco se adapta a su forma.
 */
export function RealTour({ property }: { property: Property }) {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);
  const scenes = property.interior ?? [];
  const n = scenes.length;

  // precarga: primero la llegada y la sala, luego el resto
  useEffect(() => {
    scenes.forEach((s, i) => {
      const im = new Image();
      im.fetchPriority = i < 2 ? "high" : "low";
      im.src = s.src;
    });
  }, [scenes]);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || !n) return;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const imgs = q("[data-img]") as HTMLImageElement[];
      const texts = q("[data-txt]") as HTMLElement[];
      const frame = (q("[data-frame]") as HTMLElement[])[0];
      const dots = q("[data-dot]") as HTMLElement[];

      /** Tamaño y posición del marco para una foto (vertical u horizontal). */
      const box = (i: number) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const im = imgs[i];
        const ar = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0.75;
        if (i === 0) return { left: 0, top: 0, width: vw, height: vh, borderRadius: 0 };
        const mobile = vw < 900;
        const maxW = mobile ? vw - 24 : vw * 0.6;
        const maxH = mobile ? vh * 0.58 : vh - 140;
        let h = maxH;
        let w = h * ar;
        if (w > maxW) {
          w = maxW;
          h = w / ar;
        }
        const left = mobile ? (vw - w) / 2 : vw - w - Math.max(40, vw * 0.05);
        const top = mobile ? 84 : (vh - h) / 2 + 28;
        return { left, top, width: w, height: h, borderRadius: 26 };
      };

      gsap.set(frame, box(0));
      gsap.set(imgs, { autoAlpha: 0 });
      gsap.set(imgs[0], { autoAlpha: 1 });
      gsap.set(texts, { autoAlpha: 0 });
      gsap.fromTo(q("[data-intro] [data-r]"), { yPercent: 110 }, { yPercent: 0, duration: 1.6, stagger: 0.08, ease: "expo.out", delay: 0.2 });
      gsap.fromTo(imgs[0], { scale: 1.18 }, { scale: 1.04, duration: 2.8, ease: "expo.out" });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => `+=${window.innerHeight * 1.25 * n}`,
          scrub: reduce ? true : 1.3,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          snap: { snapTo: (v: number) => Math.round(v * (n - 1)) / (n - 1), duration: { min: 0.5, max: 1.1 }, delay: 0.15, ease: "power2.inOut" },
          onUpdate: (self) => {
            const k = Math.round(self.progress * (n - 1));
            dots.forEach((d, i) => (d.dataset.on = i === k ? "1" : i < k ? "2" : "0"));
          },
        },
      });

      for (let i = 0; i < n - 1; i++) {
        const at = i;
        const a = imgs[i];
        const b = imgs[i + 1];
        if (i === 0) {
          // entrar: la cámara avanza hacia la puerta del RV
          tl.to(a, { scale: 2.4, transformOrigin: "47% 44%", duration: 0.75, ease: "power2.in" }, at)
            .to(q("[data-intro]"), { autoAlpha: 0, y: -40, duration: 0.3 }, at)
            .to(a, { autoAlpha: 0, duration: 0.25 }, at + 0.55);
        } else {
          // caminar dentro: leve avance hacia el fondo del cuarto y fundido al siguiente
          tl.to(a, { scale: 1.12, duration: 0.7, ease: "power1.in" }, at).to(a, { autoAlpha: 0, duration: 0.3 }, at + 0.55);
        }
        tl.to(
          frame,
          {
            left: () => box(i + 1).left,
            top: () => box(i + 1).top,
            width: () => box(i + 1).width,
            height: () => box(i + 1).height,
            borderRadius: 26,
            duration: 0.45,
            ease: "power2.inOut",
          },
          at + 0.5,
        )
          .fromTo(b, { autoAlpha: 0, scale: 1.1 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "power2.out" }, at + 0.55)
          .to(texts[i], { autoAlpha: 0, y: -30, duration: 0.2 }, at + 0.45)
          .fromTo(texts[i + 1], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, at + 0.7);
      }
      tl.to({}, { duration: 0.001 }, n - 1);

      // cuando las fotos terminan de cargar, recalcular el marco con su forma real
      imgs.forEach((im) => im.complete || im.addEventListener("load", () => ScrollTrigger.refresh(), { once: true }));
    }, el);

    window.scrollTo(0, 0);
    return () => ctx.revert();
  }, [n, lang]);

  if (!n) return null;
  return (
    <>
      <section ref={root} className="relative h-screen overflow-hidden bg-[#f7f3ec] text-ink">
        {/* marco de la foto: pantalla completa afuera, se adapta a cada cuarto adentro */}
        <div data-frame className="absolute left-0 top-0 h-screen w-screen overflow-hidden bg-[#e9e2d6] shadow-[0_50px_120px_-40px_rgba(40,30,15,0.55)]">
          {scenes.map((s, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={s.id}
              data-img
              src={s.src}
              alt={t(s.room)}
              decoding="async"
              className="absolute inset-0 size-full object-cover will-change-transform"
              style={{ opacity: i === 0 ? 1 : 0 }}
            />
          ))}
          <div data-intro className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end bg-[linear-gradient(180deg,rgba(10,10,9,0.25)_0%,transparent_30%,transparent_55%,rgba(10,10,9,0.6)_100%)] pb-[12vh] text-center text-ivory">
            <p className="overflow-hidden">
              <span data-r className="label block text-ivory/85">
                {t(L.inside)}
              </span>
            </p>
            <h1 className="display mt-4 overflow-hidden pb-[0.1em] text-[clamp(4rem,11vw,11rem)] leading-[0.9] drop-shadow-[0_10px_40px_rgba(0,0,0,0.45)]">
              <span data-r className="block">
                {t(property.name)}
              </span>
            </h1>
            <p className="mt-6 overflow-hidden">
              <span data-r className="flex items-center gap-3 text-[14px] text-ivory/85">
                <span className="relative h-10 w-px overflow-hidden bg-ivory/30">
                  <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.4s_ease-in-out_infinite] bg-ivory" />
                </span>
                {t(NOTES.llegada)}
              </span>
            </p>
          </div>
        </div>

        {/* texto de cada cuarto (a la izquierda en escritorio, debajo en celular) */}
        {scenes.map((s, i) =>
          i === 0 ? (
            <div key={s.id} data-txt aria-hidden />
          ) : (
            <div key={s.id} className="pointer-events-none absolute bottom-8 left-5 right-5 lg:bottom-auto lg:left-[6vw] lg:right-auto lg:top-1/2 lg:max-w-[28vw] lg:-translate-y-1/2">
              <div data-txt>
                <p className="label text-[#9c7a3c]">
                  {String(i).padStart(2, "0")} / {String(n - 1).padStart(2, "0")} · {t(property.name)}
                </p>
                <h2 className="display mt-5 text-[clamp(2.6rem,5vw,5.4rem)] leading-[0.95]">{t(s.room)}</h2>
                {NOTES[s.id] && <p className="mt-5 max-w-sm text-[17px] leading-relaxed text-ink/60">{t(NOTES[s.id])}</p>}
              </div>
            </div>
          ),
        )}

        {/* barra superior mínima */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-10">
          <Link href={`/casa/${property.slug}`} className="inline-flex h-11 items-center gap-2 rounded-full bg-white/85 px-4 text-[14px] font-semibold text-ink shadow-sm backdrop-blur-xl transition hover:bg-white">
            <ArrowLeft className="size-4" /> {t(L.back)}
          </Link>
          <Link href="/#visita" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-semibold text-ivory transition hover:bg-black">
            {t(ui.requestVisit)}
          </Link>
        </div>

        {/* progreso: un punto por cuarto */}
        <div className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 lg:flex" aria-hidden>
          {scenes.map((s, i) => (
            <span key={s.id} data-dot data-on={i === 0 ? "1" : "0"} className="h-1.5 w-1.5 rounded-full bg-ink/20 transition-all duration-500 data-[on='1']:w-8 data-[on='1']:bg-[#9c7a3c] data-[on='2']:bg-ink/50" />
          ))}
        </div>
      </section>

      {/* cierre */}
      <section className="bg-[#f7f3ec] px-5 pb-28 pt-10 text-center text-ink sm:px-10">
        <p className="label text-[#9c7a3c]">{t(property.name)}</p>
        <h2 className="display mt-4 text-[clamp(3rem,7vw,6.4rem)]">{t(L.end)}</h2>
        <Link href="/#visita" className="mt-8 inline-flex h-14 items-center gap-2 rounded-full bg-ink px-8 text-[15px] font-semibold text-ivory transition hover:bg-black">
          {t(L.visit)} <ArrowUpRight className="size-4" />
        </Link>
      </section>
    </>
  );
}
