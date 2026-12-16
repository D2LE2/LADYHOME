"use client";

import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/cn";

export function LangToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useLang();
  return (
    <div
      role="group"
      aria-label="Idioma / Language"
      className={cn(
        "inline-flex h-11 items-center rounded-full p-1 text-[13px] font-semibold backdrop-blur-md",
        dark ? "bg-black/45 text-white" : "bg-white/70 text-neutral-900 ring-1 ring-black/5",
      )}
    >
      {(["es", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            "h-9 rounded-full px-3.5 uppercase transition-colors",
            lang === l ? (dark ? "bg-white text-neutral-900" : "bg-neutral-900 text-white") : "opacity-70 hover:opacity-100",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
