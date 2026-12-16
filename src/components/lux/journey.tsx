"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/gsap";
import { ui, useLang, type T } from "@/lib/i18n";
import { cn } from "@/lib/cn";

/** Secuencias reales (video estabilizado, fotograma a fotograma). */
export const FRAMES = 120;
const SEQS = {
  walk: { n: FRAMES, src: (i: number) => `/media/seq/f${String(i + 1).padStart(3, "0")}.webp` },
  pan: { n: 115, src: (i: number) => `/media/pan/p${String(i + 1).padStart(3, "0")}.webp` },
};
type SeqName = keyof typeof SEQS;

/** Dibuja una secuencia en un canvas, a pantalla completa (cover), sin mezclar fotogramas. */
function useSequence(name: SeqName, canvas: React.RefObject<HTMLCanvasElement | null>) {
  const imgs = useRef<HTMLImageElement[]>([]);
  const last = useRef(-1);
  const step = useRef(1);
  const floor = useRef(name === "walk" ? 40 : 0);

  const draw = (f: number, force = false) => {
    const c = canvas.current;
    if (!c) return;
    const { n } = SEQS[name];
    const s = step.current;
    let i = Math.max(0, Math.min(n - 1, Math.round(f / s) * s));
    if (i === last.current && !force) return;
    // si el fotograma aún no cargó, usar el más cercano que sí (sin bajar del mínimo)
    const ok = (k: number) => imgs.current[k]?.complete && imgs.current[k].naturalWidth;
    if (!ok(i)) {
      let best = -1;
      for (let d = s; d < n && best < 0; d += s) {
        if (i - d >= floor.current && ok(i - d)) best = i - d;
        else if (i + d < n && ok(i + d)) best = i + d;
      }
      if (best < 0) return;
      i = best;
    }
    const img = imgs.current[i];
    if (!img?.complete || !img.naturalWidth) return;
    last.current = i;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const cw = c.width;
    const ch = c.height;
    const k = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * k;
    const h = img.naturalHeight * k;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  };

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    step.current = mobile ? 2 : 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
      draw(Math.max(0, last.current), true);
    };
    resize();
    window.addEventListener("resize", resize);
    const { n, src } = SEQS[name];
    // carga progresiva: primero cada 8º fotograma (para poder hacer scroll de inmediato), luego el resto
    const order: number[] = [];
    for (const gap of [8, 4, 2, 1]) for (let i = 0; i < n; i += gap) if (!order.includes(i) && i % step.current === 0) order.push(i);
    if (name === "walk") order.sort((a, b) => Number(a < 40) - Number(b < 40));
    let cancelled = false;
    let k = 0;
    const next = () => {
      if (cancelled || k >= order.length) return;
      const i = order[k++];
      const im = new Image();
      im.decoding = "async";
      im.onload = im.onerror = () => {
        if (i === 0) draw(0, true);
        next();
      };
      im.src = src(i);
      imgs.current[i] = im;
    };
    for (let p = 0; p < 6; p++) next();
    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return draw;
}

const CAPS: T[] = [
  { es: "Llegas por el camino de grava.", en: "You arrive along the gravel drive." },
  { es: "Robles centenarios. Palmas. Silencio.", en: "Century oaks. Palms. Quiet." },
  { es: "Un terreno abierto, solo para quienes viven aquí.", en: "Open grounds, only for those who live here." },
];

/**
 * La experiencia principal, 100 % con imágenes reales:
 * 1) el terreno en video a pantalla completa con el nombre,
 * 2) al bajar entras caminando desde el camino de grava,
 * 3) "Bienvenido a Leydi's Home",
 * 4) giras la mirada: panorámica real de todo el terreno, guiada por el scroll.
 */
export function Journey() {
  const { t, lang } = useLang();
  const introDone = useRef(false);
  const root = useRef<HTMLElement>(null);
  const walkC = useRef<HTMLCanvasElement>(null);
  const panC = useRef<HTMLCanvasElement>(null);
  const drawWalk = useSequence("walk", walkC);
  const drawPan = useSequence("pan", panC);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 1023px)").matches;

    const ctx = gsap.context(() => {
      if (!introDone.current) {
        gsap.set(q("[data-char]"), { yPercent: 120, opacity: 0 });
        gsap.set(q("[data-in]"), { opacity: 0, y: 20 });
        gsap.set(q("[data-window]"), { autoAlpha: 0 });
        gsap.set(q("[data-heroimg]"), { scale: 1.18 });
      } else {
        gsap.set(q("[data-heroimg]"), { scale: 1.04 });
      }
      gsap.set(q("[data-wchar]"), { yPercent: 120, opacity: 0 });
      gsap.set(q("[data-win]"), { autoAlpha: 0, y: 16 });
      gsap.set(q("[data-cap]"), { autoAlpha: 0 });
      gsap.set(q("[data-pancap]"), { autoAlpha: 0 });
      gsap.set(q("[data-end]"), { autoAlpha: 0, y: 30 });

      // Entrada: tu propiedad aparece desde el primer instante, abriéndose como una ventana
      let introTl: gsap.core.Timeline | null = null;
      const intro = () => {
        if (introDone.current) return;
        introDone.current = true;
        introTl = gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(q("[data-window]"), { autoAlpha: 1, duration: 1.6, ease: "power2.out" }, 0)
          .to(q("[data-heroimg]"), { scale: 1.04, duration: 4, ease: "power3.out" }, 0)
          .to(q("[data-char]"), { yPercent: 0, opacity: 1, duration: 1.9, stagger: 0.05 }, 0.5)
          .to(q("[data-in]"), { opacity: 1, y: 0, duration: 1.4, stagger: 0.12, ease: "power3.out" }, 1.2);
      };

      const tags = el.querySelector<HTMLElement>("[data-pantag]");
      const TAGS: [number, number, T][] = [
        [6, 43, { es: "Casa Beige · RV 5th Wheel", en: "Beige Home · 5th Wheel RV" }],
        [44, 77, { es: "Mobile Home", en: "Mobile Home" }],
        [78, 115, { es: "RV Eagle", en: "Eagle RV" }],
      ];
      let lastTag = "";
      const tagPan = (f: number) => {
        if (!tags) return;
        const hit = TAGS.find(([a, b]) => f >= a && f < b);
        const txt = hit ? hit[2][lang] : "";
        if (txt !== lastTag) {
          lastTag = txt;
          const sp = tags.querySelector("span");
          if (txt && sp) sp.textContent = txt;
          gsap.to(tags, { autoAlpha: txt ? 1 : 0, y: txt ? 0 : 12, duration: 0.5, ease: "power2.out", overwrite: true });
        }
      };
      const W_START = 44;
      const walk = { f: W_START };
      const pan = { f: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: mobile ? "+=1300%" : "+=1800%",
          scrub: reduce ? true : 1.6,
          pin: true,
          anticipatePin: 1,
          refreshPriority: 10,
          onUpdate: (self) => {
            if (self.progress > 0.001 && introTl?.isActive()) introTl.progress(1);
          },
        },
      });
      tl.to(q("[data-bar]"), { scaleX: 1, duration: 11.4 }, 0)
        // 1) la ventana se abre a pantalla completa y el nombre sube
        // 1) el nombre sube y se desvanece; la cámara avanza suavemente hacia el terreno
        .to(q("[data-heroveil]"), { opacity: 0, duration: 0.9, ease: "power1.inOut" }, 0)
        .to(q("[data-heroimg]"), { scale: 1.16, duration: 1.5, ease: "power1.in" }, 0)
        .to(q("[data-heroimg]"), { autoAlpha: 0, filter: "blur(10px)", duration: 0.32, ease: "power1.in" }, 1.15)
        .to(q("[data-titlewrap]"), { yPercent: -30, opacity: 0, duration: 0.8, ease: "power2.in" }, 0)
        .to(q("[data-cue]"), { autoAlpha: 0, duration: 0.3 }, 0)
        .fromTo(q("[data-shade]"), { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.8)
        // 2) caminata real desde la entrada, lenta para disfrutarla
        .to(walk, { f: FRAMES - 1, duration: 4.8, onUpdate: () => drawWalk(walk.f) }, 1.3);
      drawWalk(W_START, true);
      q("[data-cap]").forEach((c: Element, i: number) => {
        const at = 1.9 + i * 1.45;
        tl.fromTo(c, { autoAlpha: 0, y: 46, filter: "blur(12px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.45, ease: "power3.out" }, at).to(
          c,
          { autoAlpha: 0, y: -36, filter: "blur(10px)", duration: 0.4, ease: "power2.in" },
          at + 0.9,
        );
      });
      // 3) bienvenida
      tl.to(q("[data-veil]"), { opacity: 1, duration: 0.5 }, 6.0)
        .to(q("[data-wchar]"), { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.025, ease: "power4.out" }, 6.1)
        .to(q("[data-win]"), { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.1, ease: "power3.out" }, 6.35)
        .fromTo(q("[data-wline]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power2.inOut" }, 6.4)
        .to(q("[data-welcome]"), { autoAlpha: 0, scale: 1.05, filter: "blur(12px)", duration: 0.35, ease: "power2.in" }, 7.0)
        // 4) panorámica real: giras la mirada por todo el terreno
        .fromTo(q("[data-pan]"), { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: "power2.out" }, 7.3)
        .to(q("[data-veil]"), { opacity: 0, duration: 0.6 }, 7.3)
        .to(pan, { f: SEQS.pan.n - 1, duration: 3.8, onUpdate: () => { drawPan(pan.f); tagPan(pan.f); } }, 7.4)
        .fromTo(q("[data-pancap]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out" }, 7.75)
        .to(q("[data-pancap]"), { autoAlpha: 0, y: -30, duration: 0.35 }, 8.65)
        .to(q("[data-pan]"), { scale: 1.05, duration: 3.8 }, 7.4)
        .to(q("[data-end]"), { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out" }, 11.1)
        .to({}, { duration: 0.3 });

      // la propiedad aparece en cuanto su primera imagen está lista (sin pantalla de carga)
      const first = new Image();
      first.src = "/media/fotos/hero.webp";
      first.decode().catch(() => {}).finally(() => requestAnimationFrame(() => { drawWalk(W_START, true); intro(); }));
    }, el);
    // las secciones de abajo deben recalcular su posición después de esta (fijada)
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert();
    };
    // al cambiar de idioma las letras se vuelven a crear: rehacer la animación
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const split = (s: string, attr: string) =>
    s.split(" ").map((w, wi, all) => (
      <span key={wi} aria-hidden className={cn("inline-block whitespace-nowrap", wi < all.length - 1 && "mr-[0.24em]")}>
        {w.split("").map((ch, i) => (
          <span key={i} {...{ [attr]: true }} className="inline-block will-change-transform">
            {ch}
          </span>
        ))}
      </span>
    ));

  const title = "Leydi's Home";
  return (
    <section ref={root} className="relative h-screen overflow-hidden bg-[#f7f3ec] text-ink">
      {/* La propiedad real, en una ventana que se abre */}
      <div data-window className="absolute inset-0 overflow-hidden" style={{ opacity: 0 }}>
        <canvas ref={walkC} data-walk className="absolute inset-0 size-full will-change-transform" aria-label={t(ui.realPhotos)} />
        {/* la foto más bonita del terreno abre la experiencia */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img data-heroimg src="/media/fotos/hero.webp" alt={t(ui.realPhotos)} className="absolute inset-0 size-full object-cover will-change-transform" />
        <canvas ref={panC} data-pan className="invisible absolute inset-0 size-full will-change-transform" aria-hidden />
        {/* velo claro bajo el nombre: modo claro y legible sobre el cielo */}
        <div data-heroveil aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(247,243,236,0.96)_0%,rgba(247,243,236,0.82)_26%,rgba(247,243,236,0.25)_46%,rgba(247,243,236,0)_60%)]" />
        <div data-shade aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,9,0.35)_0%,rgba(10,10,9,0)_26%,rgba(10,10,9,0)_55%,rgba(10,10,9,0.55)_100%)] opacity-0" />
        <div data-veil aria-hidden className="pointer-events-none absolute inset-0 bg-[rgba(12,11,10,0.5)] opacity-0" />
      </div>

      {/* Nombre sobre fondo claro */}
      <div data-titlewrap className="pointer-events-none absolute inset-x-0 top-0 z-[1] flex h-[46%] flex-col items-center justify-end px-5 pb-[2vh] text-center">
        <p data-in className="label text-[#9c7a3c]">
          {t(ui.luxKicker)}
        </p>
        <h1 className="display mt-4 overflow-hidden pb-[0.12em] text-[clamp(3.6rem,10.5vw,11rem)] leading-[0.9]" aria-label={title}>
          <span className="mr-[0.22em] inline-block">{split("Leydi's", "data-char")}</span>
          <span className="italic text-[#b08d4f]">{split("Home", "data-char")}</span>
        </h1>
        <p data-in className="mt-2 font-serif text-[clamp(1.1rem,1.8vw,1.6rem)] font-light italic text-ink/60">
          {t(ui.luxSub)}
        </p>
      </div>

      <div data-cue className="pointer-events-none absolute inset-x-0 bottom-[1.5vh] z-10 flex flex-col items-center gap-3 text-ivory">
        <span className="label text-ivory/90 drop-shadow">{t(ui.scrollStart)}</span>
        <span className="relative h-12 w-px overflow-hidden bg-ivory/25">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[cue_2.4s_ease-in-out_infinite] bg-ivory" />
        </span>
      </div>

      {/* Frases de la caminata */}
      <div className="text-ivory pointer-events-none absolute inset-x-0 bottom-[14vh] flex justify-center px-6 text-center">
        <div className="relative h-[2.6em] w-full max-w-5xl text-[clamp(2rem,5vw,4.6rem)]">
          {CAPS.map((c, i) => (
            <p key={i} data-cap className="display absolute inset-x-0 bottom-0 italic drop-shadow-[0_8px_30px_rgba(0,0,0,0.55)]">
              {t(c)}
            </p>
          ))}
        </div>
      </div>

      {/* Bienvenida */}
      <div data-welcome className="text-ivory pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
        <p data-win className="label text-champagne">
          {t(ui.welcomeKicker)}
        </p>
        <h2 className="display mt-6 text-[clamp(2.8rem,9vw,9rem)] leading-[0.92]" aria-label={`${t(ui.welcomeA)} ${t(ui.brand)}`}>
          <span className="block overflow-hidden pb-[0.06em] italic text-ivory/85">{split(t(ui.welcomeA), "data-wchar")}</span>
          <span className="block overflow-hidden pb-[0.1em]">{split(t(ui.brand), "data-wchar")}</span>
        </h2>
        <span data-wline aria-hidden className="mt-8 block h-px w-44 origin-center bg-champagne" />
        <p data-win className="mt-6 max-w-md font-serif text-[clamp(1.1rem,2vw,1.5rem)] font-light italic text-ivory/90">
          {t(ui.welcomeSub)}
        </p>
      </div>

      {/* Panorámica */}
      <div data-pancap className="text-ivory pointer-events-none absolute inset-x-0 bottom-[13vh] px-6 text-center">
        <p className="label text-champagne">360°</p>
        <p className="display mt-3 text-[clamp(2rem,5vw,4.6rem)] italic drop-shadow-[0_8px_30px_rgba(0,0,0,0.55)]">{t(ui.panCap)}</p>
      </div>

      {/* nombre del hogar mientras la vista gira y pasa frente a él */}
      <div data-pantag className="pointer-events-none invisible absolute left-1/2 top-[18vh] -translate-x-1/2 opacity-0">
        <span className="glass block whitespace-nowrap rounded-full px-6 py-3 text-[15px] font-semibold tracking-wide text-ivory">·</span>
      </div>

      {/* Cierre */}
      <div data-end className="text-ivory absolute inset-x-0 bottom-10 flex flex-col items-center gap-5 px-5 text-center sm:bottom-14">
        <p className="display text-[clamp(2.6rem,6vw,5.6rem)] italic drop-shadow-[0_8px_30px_rgba(0,0,0,0.55)]">{t(ui.chapEnd)}</p>
        <Link href="#casas" className="inline-flex h-12 items-center gap-2 rounded-full bg-ivory px-7 text-[14px] font-semibold text-ink transition hover:bg-white">
          {t(ui.seeAll)} <ArrowDown className="size-4" />
        </Link>
      </div>

      {/* progreso */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-10 h-[2px] bg-ink/10">
        <div data-bar className="h-full origin-left scale-x-0 bg-champagne" />
      </div>
    </section>
  );
}
