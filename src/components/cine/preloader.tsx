"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { ui, useLang } from "@/lib/i18n";

/** Cortina inicial: precarga el video del hero y los primeros fotogramas del recorrido. */
export function Preloader() {
  const { t } = useLang();
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    document.documentElement.style.overflow = "hidden";
    window.__lenis?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p = { v: 0 };
    let target = 0;
    let done = false;
    const bump = (n: number) => (target = Math.max(target, n));

    const imgs = Array.from({ length: 8 }, (_, i) => {
      const im = new Image();
      im.src = `/media/seq/f${String(i + 1).padStart(3, "0")}.webp`;
      return im.decode().catch(() => {}).then(() => bump(target + 6));
    });
    const onVideo = () => bump(100);
    window.addEventListener("lh:hero-ready", onVideo);
    Promise.all(imgs).then(() => bump(60));
    const cap = window.setTimeout(() => bump(100), 4200);

    const counter = () => {
      p.v += (target - p.v) * Math.min(1, 0.08 * gsap.ticker.deltaRatio());
      if (target >= 100 && p.v > 97) p.v = 100;
      if (num.current) num.current.textContent = String(Math.round(p.v)).padStart(2, "0");
      if (bar.current) bar.current.style.transform = `scaleX(${p.v / 100})`;
      if (!done && p.v > 99.2) {
        done = true;
        finish();
      }
    };
    gsap.ticker.add(counter);

    function finish() {
      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = "";
          window.__lenis?.start();
          setGone(true);
        },
      });
      tl.to(el!.querySelectorAll("[data-pl]"), { yPercent: -120, opacity: 0, duration: reduce ? 0.01 : 0.7, ease: "expo.in", stagger: 0.05 })
        .add(() => window.dispatchEvent(new Event("lh:intro")), reduce ? 0 : 0.55)
        .to(el, { clipPath: "inset(0 0 100% 0)", duration: reduce ? 0.01 : 1.1, ease: "expo.inOut" }, reduce ? 0 : 0.45);
    }

    return () => {
      window.clearTimeout(cap);
      window.removeEventListener("lh:hero-ready", onVideo);
      gsap.ticker.remove(counter);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (gone) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink text-ivory" style={{ clipPath: "inset(0 0 0% 0)" }}>
      <div className="overflow-hidden">
        <p data-pl className="label text-ivory/50">
          Davenport · Florida
        </p>
      </div>
      <div className="mt-6 overflow-hidden">
        <p data-pl className="display text-[clamp(3.4rem,10vw,8rem)]">
          Leydi&apos;s <span className="italic text-champagne">Home</span>
        </p>
      </div>
      <div data-pl className="mt-10 flex w-[min(60vw,320px)] items-center gap-4">
        <span className="relative h-px flex-1 overflow-hidden bg-ivory/15">
          <span ref={bar} className="absolute inset-y-0 left-0 w-full origin-left scale-x-0 bg-champagne" />
        </span>
        <span ref={num} className="w-10 text-right text-[12px] tabular-nums text-ivory/60">
          00
        </span>
      </div>
      <p data-pl className="label absolute bottom-10 text-ivory/35">
        {t(ui.loading)}
      </p>
    </div>
  );
}
