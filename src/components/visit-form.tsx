"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { properties } from "@/lib/properties";
import { ui, useLang } from "@/lib/i18n";

export function VisitForm({ preset, dark = false }: { preset?: string; dark?: boolean }) {
  const { t, lang } = useLang();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading");
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try {
      const res = await fetch("/api/visita", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, lang }),
      });
      setState(res.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="flex items-center gap-3 rounded-3xl bg-emerald-50 p-6 text-emerald-900" role="status">
        <span className="grid size-10 place-items-center rounded-full bg-emerald-500 text-white">
          <Check className="size-5" />
        </span>
        <p className="text-[17px] font-medium">{t(ui.sent)}</p>
      </div>
    );

  const field = dark
    ? "h-13 w-full rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-[16px] text-ivory outline-none transition placeholder:text-ivory/30 focus:border-champagne [color-scheme:dark]"
    : "h-13 w-full rounded-2xl border border-neutral-200 bg-white px-4 py-3.5 text-[16px] text-neutral-900 outline-none transition focus:border-neutral-900";
  const lbl = dark ? "grid gap-1.5 text-[13px] font-medium text-ivory/65" : "grid gap-1.5 text-[13px] font-medium text-neutral-600";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className={lbl}>
        {t(ui.name)}
        <input name="name" required minLength={2} autoComplete="name" className={field} />
      </label>
      <label className={lbl}>
        {t(ui.phone)}
        <input name="phone" type="tel" required minLength={7} autoComplete="tel" inputMode="tel" className={field} />
      </label>
      <label className={lbl}>
        {t(ui.email)}
        <input name="email" type="email" autoComplete="email" className={field} />
      </label>
      <label className={lbl}>
        {t(ui.home)}
        <select name="home" defaultValue={preset ?? ""} className={field}>
          <option value="">{t(ui.anyHome)}</option>
          {properties.map((p) => (
            <option key={p.slug} value={p.slug}>
              {t(p.name)}
            </option>
          ))}
        </select>
      </label>
      <label className={`${lbl} sm:col-span-2`}>
        {t(ui.moveIn)}
        <input name="moveIn" type="date" className={field} />
      </label>
      <label className={`${lbl} sm:col-span-2`}>
        {t(ui.message)}
        <textarea name="message" rows={3} maxLength={800} className={`${field} h-auto resize-y`} />
      </label>
      {state === "error" && (
        <p className="text-[14px] text-red-600 sm:col-span-2" role="alert">
          {t(ui.error)}
        </p>
      )}
      <button
        type="submit"
        disabled={state === "loading"}
        className={dark ? "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-champagne text-[16px] font-semibold text-ink transition hover:bg-[#d8bb84] disabled:opacity-60 sm:col-span-2" : "inline-flex h-14 items-center justify-center gap-2 rounded-full bg-neutral-950 text-[16px] font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-60 sm:col-span-2"}
      >
        {state === "loading" ? (
          <>
            <Loader2 className="size-4 animate-spin" /> {t(ui.sending)}
          </>
        ) : (
          t(ui.send)
        )}
      </button>
    </form>
  );
}
