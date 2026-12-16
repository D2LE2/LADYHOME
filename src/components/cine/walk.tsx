"use client";

import { useEffect, useRef } from "react";
import { gsap, useIsoLayoutEffect } from "@/lib/gsap";
import { ui, useLang } from "@/lib/i18n";

const FRAMES = 58;
const src = (i: number) => `/media/seq/f${String(i + 1).padStart(3, "0")}.webp`;

/** Recorrido controlado por el scroll: fotogramas reales caminando por el terreno. */
export function Walk() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<HTMLImageElement[]>([]);
  const state = useRef({ f: 0, drawn: -1 });

  // Carga progresiva de los fotogramas.
  useEffect(() => {
    const list: HTMLImageElement[] = [];
    for (let i = 0; i < FRAMES; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = src(i);
      list.push(im);
    }
    imgs.current = list;
    list[0].onload = () => draw(0, true);
  }, []);

  function draw(f: number, force = false) {
    const c = canvas.current;
    if (!c) return;
    if (!force && Math.abs(f - state.current.drawn) < 0.01) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = c.clientWidth;
    const h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    const i0 = Math.max(0, Math.min(FRAMES - 1, Math.floor(f)));
    const i1 = Math.min(FRAMES - 1, i0 + 1);
    const a = f - i0;
    const paint = (im: HTMLImageElement | undefined, alpha: number) => {
      if (!im || !im.complete || !im.naturalWidth) return false;
      const s = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight);
      const dw = im.naturalWidth * s;
      const dh = im.naturalHeight * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
      return true;
    };
    if (!paint(imgs.current[i0], 1)) {
      // si aún no cargó, usa el más cercano disponible
      for (let k = i0 - 1; k >= 0; k--) if (paint(imgs.current[k], 1)) break;
    }
    if (a > 0.02) paint(imgs.current[i1], a);
    ctx.globalAlpha = 1;
    state.current.drawn = f;
  }

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    const caps = q("[data-cap]");

    const ctx = gsap.context(() => {
      gsap.set(caps, { autoAlpha: 0 });
      gsap.set(caps[0], { autoAlpha: 1 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: mobile ? "+=220%" : "+=320%",
          scrub: reduce ? true : 0.6,
          pin: true,
          anticipatePin: 1,
        },
      });
      const p = state.current;
      tl.to(p, { f: FRAMES - 1, duration: 3, onUpdate: () => draw(p.f) }, 0)
        .fromTo(q("canvas"), { scale: 1.02 }, { scale: 1.14, duration: 3 }, 0)
        .fromTo(q("[data-bar]"), { scaleY: 0 }, { scaleY: 1, duration: 3 }, 0);
      caps.forEach((c, i) => {
        if (i > 0) {
          tl.to(caps[i - 1], { autoAlpha: 0, y: -30, duration: 0.25 }, i * 0.95)
            .fromTo(c, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i * 0.95 + 0.15);
        }
      });
    }, el);

    const onResize = () => draw(state.current.f, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, []);

  const caps = [ui.walk1, ui.walk2, ui.walk3];

  return (
    <section ref={root} id="llegada" className="relative h-screen overflow-hidden bg-[#0d0e0f] text-white">
      <canvas ref={canvas} className="absolute inset-0 size-full will-change-transform" aria-label={t(ui.realPhotos)} />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.55)_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />

      <div className="absolute left-5 top-24 sm:left-10 sm:top-28">
        <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-white/70">01 — {t(ui.walkKicker)}</p>
      </div>

      <div className="absolute inset-x-5 bottom-12 sm:inset-x-10 sm:bottom-16">
        <div className="relative h-[7.5rem] sm:h-[11rem]">
          {caps.map((c, i) => (
            <p key={i} data-cap className="absolute bottom-0 left-0 max-w-[18ch] text-[clamp(2rem,6vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
              {t(c)}
            </p>
          ))}
        </div>
      </div>

      <div className="absolute bottom-16 right-6 hidden h-40 w-px bg-white/20 sm:block" aria-hidden>
        <div data-bar className="h-full w-full origin-top bg-white" />
      </div>
    </section>
  );
}
