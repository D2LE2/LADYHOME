"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ui, useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { LangToggle } from "./lang-toggle";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5 transition-colors duration-500", light ? "text-white" : "text-neutral-950")} aria-label="Leydi's Home">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <path d="M4 15.5 16 5l12 10.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M8 13.5V27h16V13.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="16" cy="19.5" r="3" fill="#c9a96e" className="origin-center transition-transform duration-500 group-hover:scale-125" />
      </svg>
      <span className="flex flex-col gap-1 leading-none">
        <span className="font-serif text-[22px] font-normal tracking-[-0.01em]">Leydi&apos;s Home</span>
        <span className={cn("text-[10px] font-semibold uppercase tracking-[0.26em] transition-colors duration-500", light ? "text-white/65" : "text-neutral-500")}>For Rent</span>
      </span>
    </Link>
  );
}

/** Cabecera fija: transparente sobre el video, sólida al bajar. */
export function Header({ overlay = false }: { overlay?: boolean }) {
  const { t } = useLang();
  const [solid, setSolid] = useState(!overlay);
  useEffect(() => {
    if (!overlay) return;
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [overlay]);
  const light = overlay;
  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500",
        solid ? (overlay ? "border-b border-white/10 bg-[#0b0b0a]/45 backdrop-blur-xl" : "bg-[#fbf8f4]/80 shadow-[0_1px_0_rgba(0,0,0,0.06)] backdrop-blur-xl") : "bg-transparent",
      )}
    >
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-5 py-4 sm:px-10 sm:py-5">
        <Logo light={light} />
        <nav className={cn("label hidden items-center gap-9 lg:flex", light ? "text-white/80" : "text-neutral-700")}>
          <Link href="/#casas" className="transition-opacity hover:opacity-60">
            {t(ui.homesKicker)}
          </Link>
          <Link href="/#visita" className="transition-opacity hover:opacity-60">
            {t(ui.requestVisit)}
          </Link>
          <Link href="/#galeria" className="transition-opacity hover:opacity-60">
            {t(ui.galleryKicker)}
          </Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <LangToggle dark={light} />
          <Link
            href="/#visita"
            className={cn(
              "hidden h-11 items-center rounded-full px-5 text-[14px] font-semibold transition sm:inline-flex",
              light ? "border border-white/30 text-white hover:bg-white hover:text-neutral-950" : "bg-neutral-950 text-white hover:bg-neutral-800",
            )}
          >
            {t(ui.requestVisit)}
          </Link>
        </div>
      </div>
    </header>
  );
}
