"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { gsap, MQ, useIsoLayoutEffect } from "@/lib/gsap";
import { grounds, properties } from "@/lib/properties";
import { ui, useLang, type T } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { statusLabel } from "../site/labels";
import { Logo } from "../ui/header";

const GOLD = "text-[#9c7a3c]";
const P = (n: string) => `/media/fotos/${n}.webp`;
const PS = (n: string) => `/media/fotos/${n}-sm.webp`;

/* ───────────────────────── 1 · Manifiesto ───────────────────────── */

const MANIFESTO: T = {
  es: "Cinco hogares. Un solo terreno privado en Davenport. Robles centenarios, palmas, silencio — y un dueño que responde.",
  en: "Five homes. One private estate in Davenport. Century oaks, palms, quiet — and an owner who answers.",
};

/** Frase grande que se ilumina palabra por palabra mientras bajas, con fotos reales flotando alrededor. */
export function Manifesto() {
  const { t, lang } = useLang();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(q("[data-w]"), { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: q("[data-text]")[0], start: "top 78%", end: "bottom 45%", scrub: 1.2 } });
      q("[data-float]").forEach((f: Element, i: number) => {
        gsap.fromTo(f, { yPercent: i % 2 ? 14 : 6 }, { yPercent: i % 2 ? -14 : -6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.4 } });
        gsap.fromTo(f, { clipPath: "inset(100% 0 0 0 round 18px)" }, { clipPath: "inset(0% 0 0 0 round 18px)", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: f, start: "top 92%", once: true } });
      });
    });
    return () => mm.revert();
  }, [lang]);

  return (
    <section ref={root} className="relative overflow-hidden bg-[#f7f3ec] px-5 py-[16vh] text-ink sm:px-10">
      <div className="mx-auto grid max-w-[1500px] items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className={cn("label", GOLD)}>Leydi&apos;s Home · Davenport, FL</p>
          <p data-text className="display mt-8 text-[clamp(2.4rem,4.6vw,5.2rem)] leading-[1.04]">
            {t(MANIFESTO)
              .split(" ")
              .map((w, i) => (
                <span key={i} data-w className={cn("inline-block pr-[0.25em]", /palmas|palms|robles|oaks|responde|answers/i.test(w) && "italic text-[#9c7a3c]")}>
                  {w}
                </span>
              ))}
          </p>
          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/10 pt-8 sm:flex sm:gap-x-12">
            {[
              [String(properties.length), { es: "hogares", en: "homes" }],
              [String(properties.filter((p) => p.status === "available").length), { es: "disponibles hoy", en: "available today" }],
              ["1", { es: "dueño que responde", en: "owner who answers" }],
            ].map(([n, l], i) => (
              <div key={i}>
                <p className="display text-[clamp(2.6rem,4vw,3.8rem)] leading-none">{n as string}</p>
                <p className="mt-2 text-[14px] text-ink/55">{t(l as T)}</p>
              </div>
            ))}
          </div>
        </div>
        {/* mosaico compacto de fotos reales */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
          {[
            ["trailer-1", "aspect-[4/5]"],
            ["terreno-2", "aspect-[4/5] mt-[18%]"],
            ["mobile-frente", "aspect-[4/5] -mt-[18%]"],
            ["fondo", "aspect-[4/5]"],
          ].map(([n, c], i) => (
            <div key={n} data-float className={cn("relative overflow-hidden rounded-[20px] shadow-[0_30px_70px_-30px_rgba(40,30,15,0.5)]", c)} style={{ zIndex: 4 - i }}>
              <Image src={PS(n)} alt="" fill sizes="(min-width:1024px) 20vw, 45vw" className="object-cover" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 2 · Galería con zoom ───────────────────────── */

const ZOOM = ["trailer-1", "mobile-frente", "terreno-2", "terreno-3", "fondo", "trailer-3"];
const ZOOM_POS = [
  "left-[3%] top-[26%] w-[18vw] aspect-[4/5]",
  "right-[4%] top-[24%] w-[17vw] aspect-[4/5]",
  "left-[6%] bottom-[6%] w-[24vw] aspect-[4/3]",
  "right-[6%] bottom-[8%] w-[24vw] aspect-[4/3]",
  "left-[24%] bottom-[4%] w-[11vw] aspect-square",
  "right-[30%] bottom-[2%] w-[13vw] aspect-square",
];

/** Fijada: una foto central se agranda hasta llenar la pantalla mientras las demás se abren hacia los lados. */
export function ZoomGallery() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: el, start: "top top", end: "+=260%", scrub: 1.6, pin: true, anticipatePin: 1 } });
      tl.fromTo(q("[data-center]"), { width: "34vw", height: "42vh", borderRadius: 26 }, { width: "100vw", height: "100vh", borderRadius: 0, duration: 1, ease: "power2.inOut" }, 0)
        .fromTo(q("[data-center] img"), { scale: 1 }, { scale: 1.12, duration: 1.2, ease: "power1.inOut" }, 0)
        .to(q("[data-head]"), { autoAlpha: 0, y: -60, duration: 0.35 }, 0);
      q("[data-around]").forEach((a: Element, i: number) => {
        // las fotos de alrededor se recogen hacia el centro: avanzamos hacia las casas
        const b = a as HTMLElement;
        const cx = el.clientWidth / 2 - (b.offsetLeft + b.offsetWidth / 2);
        const cy = el.clientHeight / 2 - (b.offsetTop + b.offsetHeight / 2);
        tl.to(a, { x: cx * 0.7, y: cy * 0.7, scale: 0.55, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 0.02 + i * 0.03);
      });
      tl.fromTo(q("[data-over]"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power3.out" }, 0.85).to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="galeria" className="relative h-screen overflow-hidden bg-[#f7f3ec] text-ink">
      <div data-head className="absolute inset-x-0 top-[13vh] z-10 text-center">
        <p className={cn("label", GOLD)}>{t(ui.galleryKicker)}</p>
        <h2 className="display mt-4 text-[clamp(2.8rem,6vw,6rem)]">
          {t(ui.galleryTitle)}
          <span className="italic text-[#9c7a3c]">.</span>
        </h2>
      </div>
      {ZOOM.map((n, i) => (
        <div key={n} data-around className={cn("absolute hidden overflow-hidden rounded-[20px] shadow-[0_40px_80px_-30px_rgba(40,30,15,0.5)] md:block", ZOOM_POS[i])}>
          <Image src={PS(n)} alt="" fill sizes="25vw" className="object-cover" />
        </div>
      ))}
      <div className="absolute inset-0 flex items-center justify-center pt-[10vh] max-md:pt-0">
        <div data-center className="relative h-[42vh] w-[34vw] overflow-hidden rounded-[26px] shadow-[0_50px_100px_-30px_rgba(40,30,15,0.55)] max-md:h-[60vh] max-md:w-[88vw]">
          <Image src={P("fondo")} alt={t(grounds[1].alt)} fill sizes="100vw" className="origin-[50%_58%] object-cover object-[50%_62%]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(10,10,9,0.55)_100%)]" />
          <div data-over className="absolute inset-x-0 bottom-[10vh] px-6 text-center text-ivory">
            <p className="label text-ivory/80">Davenport, Florida</p>
            <p className="display mt-3 text-[clamp(2.4rem,6vw,6rem)] italic drop-shadow-[0_8px_30px_rgba(0,0,0,0.5)]">{t(ui.zoomCap)}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 3 · Cinta de fotos ───────────────────────── */

/** Dos cintas de fotos reales que se deslizan en sentidos opuestos al ritmo del scroll. */
export function Marquee() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(q("[data-row='a']"), { xPercent: 0 }, { xPercent: -30, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.5 } });
      gsap.fromTo(q("[data-row='b']"), { xPercent: -30 }, { xPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.5 } });
    });
    return () => mm.revert();
  }, []);
  const a = ["terreno-2", "trailer-1", "mobile-frente", "terreno-3", "trailer-2", "fondo", "terreno-1", "mobile-lateral"];
  const b = ["trailer-3", "terreno-1", "mobile-lateral", "fondo", "terreno-2", "trailer-1", "mobile-frente", "terreno-3"];
  const row = (list: string[], k: string) => (
    <div data-row={k} className="flex w-max gap-5 will-change-transform">
      {[...list, ...list].map((n, i) => (
        <div key={i} className={cn("relative h-[30vh] shrink-0 overflow-hidden rounded-[18px] max-md:h-[22vh]", i % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]")}>
          <Image src={PS(n)} alt="" fill sizes="30vw" className="object-cover transition duration-700 hover:scale-105" />
        </div>
      ))}
    </div>
  );
  return (
    <section ref={root} aria-hidden className="space-y-5 overflow-hidden bg-[#f7f3ec] py-16">
      {row(a, "a")}
      {row(b, "b")}
    </section>
  );
}

/* ───────────────────────── 4 · Pasos ───────────────────────── */

export function Steps() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      q("[data-step]").forEach((s: Element) => {
        const k = gsap.utils.selector(s);
        gsap
          .timeline({ scrollTrigger: { trigger: s, start: "top 80%", once: true } })
          .fromTo(k("[data-num]"), { yPercent: 100 }, { yPercent: 0, duration: 1.4, ease: "expo.out" })
          .fromTo(k("[data-rule]"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0.1)
          .fromTo(k("[data-copy] > *"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out" }, 0.35);
      });
    });
    return () => mm.revert();
  }, []);
  const steps = [
    [ui.how1, ui.how1d],
    [ui.how2, ui.how2d],
    [ui.how3, ui.how3d],
  ];
  return (
    <section ref={root} className="bg-[#f7f3ec] px-5 py-[16vh] text-ink sm:px-10">
      <div className="mx-auto grid max-w-[1500px] gap-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[22vh]">
            <p className={cn("label", GOLD)}>{t(ui.howKicker)}</p>
            <h2 className="display mt-5 text-[clamp(3rem,6vw,6rem)]">{t(ui.howTitle)}</h2>
          </div>
        </div>
        <ol className="lg:col-span-8">
          {steps.map(([a, b], i) => (
            <li key={i} data-step className="grid grid-cols-[auto_1fr] items-end gap-6 py-10 sm:gap-12">
              <span className="overflow-hidden">
                <span data-num className="display block text-[clamp(6rem,14vw,13rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1.2px_#9c7a3c]">
                  0{i + 1}
                </span>
              </span>
              <div>
                <span data-rule className="block h-px w-full origin-left bg-ink/15" />
                <div data-copy className="pt-6">
                  <p className="display text-[clamp(2.2rem,3.6vw,3.6rem)]">{t(a)}</p>
                  <p className="mt-3 max-w-md text-[17px] leading-relaxed text-ink/60">{t(b)}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── 5 · Visita ───────────────────────── */

function LuxeForm({ preset = "" }: { preset?: string }) {
  const { t, lang } = useLang();
  const [home, setHome] = useState(preset);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/visita", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, home, lang }) });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
        <span className="grid size-16 place-items-center rounded-full bg-ink text-ivory">
          <Check className="size-7" />
        </span>
        <p className="display mt-6 text-[clamp(2.2rem,3.4vw,3rem)]">{t(ui.sent)}</p>
      </div>
    );

  const field =
    "peer w-full border-0 border-b border-ink/15 bg-transparent px-0 pb-2.5 pt-6 text-[17px] text-ink outline-none transition-colors placeholder:text-transparent focus:border-ink";
  const floating = "pointer-events-none absolute left-0 top-6 text-[16px] text-ink/45 transition-all duration-300 peer-focus:top-0 peer-focus:text-[12px] peer-focus:text-[#9c7a3c] peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-[12px]";
  const thumb = (p: (typeof properties)[number]) => (p.video ? `/media/video/${p.video}.jpg` : p.photos[0]?.src);

  return (
    <form onSubmit={onSubmit} className="grid min-w-0 gap-7">
      <fieldset className="min-w-0">
        <legend className="label text-ink/55">{t(ui.pickHome)}</legend>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {properties.map((p) => {
            const on = home === p.slug;
            const src = thumb(p);
            return (
              <button
                key={p.slug}
                type="button"
                onClick={() => setHome(on ? "" : p.slug)}
                aria-pressed={on}
                className={cn("group min-w-0 text-left transition", on ? "opacity-100" : "opacity-80 hover:opacity-100")}
              >
                <span className={cn("relative block aspect-[4/3] overflow-hidden rounded-2xl ring-2 ring-offset-2 ring-offset-white transition-all", on ? "ring-ink" : "ring-transparent")}>
                  {src ? (
                    <Image src={src} alt="" fill sizes="140px" className="object-cover transition duration-700 group-hover:scale-110" />
                  ) : (
                    <span className="grid size-full place-items-center bg-[#efe8dc] font-serif text-[28px] italic text-[#9c7a3c]">LH</span>
                  )}
                  {on && (
                    <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-ink text-ivory">
                      <Check className="size-3.5" />
                    </span>
                  )}
                </span>
                <span className="mt-2 block truncate text-[13px] font-semibold leading-tight text-ink">{t(p.name)}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-ink/50">
                  <span className={cn("size-1.5 rounded-full", p.status === "available" ? "bg-emerald-500" : "bg-amber-500")} />
                  {t(statusLabel(p))}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        <label className="relative block">
          <input name="name" required minLength={2} autoComplete="name" placeholder=" " className={field} />
          <span className={floating}>{t(ui.name)}</span>
        </label>
        <label className="relative block">
          <input name="phone" type="tel" required minLength={7} autoComplete="tel" inputMode="tel" placeholder=" " className={field} />
          <span className={floating}>{t(ui.phone)}</span>
        </label>
        <label className="relative block">
          <input name="email" type="email" autoComplete="email" placeholder=" " className={field} />
          <span className={floating}>{t(ui.email)}</span>
        </label>
        <label className="relative block">
          <input name="moveIn" type="date" className={cn(field, "pt-6 text-ink/80")} />
          <span className="pointer-events-none absolute left-0 top-0 text-[12px] text-ink/45">{t(ui.moveIn)}</span>
        </label>
        <label className="relative block sm:col-span-2">
          <textarea name="message" rows={2} maxLength={800} placeholder=" " className={cn(field, "resize-none")} />
          <span className={floating}>{t(ui.message)}</span>
        </label>
      </div>

      {state === "error" && (
        <p className="text-[14px] text-red-600" role="alert">
          {t(ui.error)}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "loading"}
        className="group inline-flex h-16 items-center justify-between rounded-full bg-ink pl-8 pr-2 text-[16px] font-semibold text-ivory transition hover:bg-black disabled:opacity-60"
      >
        {state === "loading" ? (
          <span className="inline-flex items-center gap-2">
            <Loader2 className="size-4 animate-spin" /> {t(ui.sending)}
          </span>
        ) : (
          t(ui.send)
        )}
        <span className="grid size-12 place-items-center rounded-full bg-ivory text-ink transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="size-5" />
        </span>
      </button>
    </form>
  );
}

export function Visit({ preset }: { preset?: string } = {}) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(q("[data-bg]"), { scale: 1.25, yPercent: -8 }, { scale: 1.05, yPercent: 8, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1.2 } });
      gsap.fromTo(q("[data-card]"), { y: 120, autoAlpha: 0, rotateX: 8 }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
      gsap.from(q("[data-vin] > *"), { autoAlpha: 0, y: 40, stagger: 0.1, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 60%", once: true } });
    });
    return () => mm.revert();
  }, []);
  const perks: T[] = [
    { es: "Visita privada, a tu hora", en: "Private viewing, on your schedule" },
    { es: "Te respondemos el mismo día", en: "We reply the same day" },
    { es: "Sin compromiso", en: "No commitment" },
  ];
  return (
    <section ref={root} id="visita" className="relative overflow-hidden bg-ink px-5 py-[14vh] text-ivory sm:px-10 [perspective:1400px]">
      <div data-bg className="absolute inset-0">
        <Image src={P("terreno-3")} alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(100deg,rgba(10,10,9,0.82)_0%,rgba(10,10,9,0.55)_45%,rgba(10,10,9,0.25)_100%)]" />
      <div className="relative mx-auto grid max-w-[1500px] items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div data-vin className="min-w-0 lg:col-span-4">
          <p className="label text-[#e3c98f]">{t(ui.contactKicker)}</p>
          <h2 className="display mt-5 text-[clamp(3rem,5vw,5.6rem)]">{t(ui.visitTitle)}</h2>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-ivory/75">{t(ui.visitSub)}</p>
          <ul className="mt-10 grid gap-4">
            {perks.map((k, i) => (
              <li key={i} className="flex items-center gap-4 text-[16px] text-ivory/90">
                <span className="grid size-8 place-items-center rounded-full border border-[#e3c98f]/60 text-[#e3c98f]">
                  <Check className="size-4" />
                </span>
                {t(k)}
              </li>
            ))}
          </ul>
        </div>
        <div data-card className="min-w-0 rounded-[32px] bg-white p-6 text-ink shadow-[0_60px_120px_-40px_rgba(0,0,0,0.6)] sm:p-10 lg:col-span-8">
          <LuxeForm preset={preset} />
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 6 · Pie con firma gigante ───────────────────────── */

export function Footer() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      gsap.fromTo(q("[data-big] span"), { yPercent: 105 }, { yPercent: 0, stagger: 0.04, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "bottom bottom", scrub: 1.2 } });
    });
    return () => mm.revert();
  }, []);
  return (
    <footer ref={root} className="overflow-hidden bg-ink text-ivory">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-10 px-5 pt-20 sm:px-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Logo light />
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-ivory/55">{t(ui.footerLine)}</p>
        </div>
        <nav className="flex flex-wrap gap-x-10 gap-y-3 text-[15px] text-ivory/75">
          {properties.map((p) => (
            <Link key={p.slug} href={`/casa/${p.slug}`} className="group inline-flex items-center gap-1.5 transition hover:text-[#c9a96e]">
              {t(p.name)} <ArrowUpRight className="size-3.5 opacity-50 transition group-hover:rotate-45" />
            </Link>
          ))}
        </nav>
      </div>
      <p data-big aria-hidden className="display mt-12 flex overflow-hidden whitespace-nowrap px-3 pb-[0.06em] text-[14.6vw] leading-[0.8] text-ivory">
        {"Leydi's Home".split("").map((c, i) => (
          <span key={i} className={cn("inline-block", i >= 8 && "italic text-[#c9a96e]")}>
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </p>
      <div className="mx-auto flex max-w-[1600px] flex-col gap-2 px-5 py-8 text-[13px] text-ivory/40 sm:flex-row sm:justify-between sm:px-10">
        <p>Davenport, FL · © Leydi&apos;s Home For Rent. {t(ui.rights)}</p>
        <p>{t(ui.realPhotos)}</p>
      </div>
    </footer>
  );
}
