"use client";

import { ui, useLang } from "@/lib/i18n";
import { VisitForm } from "./visit-form";
import { Logo } from "./ui/header";

export function HomeSections() {
  const { t } = useLang();
  return (
    <>
      <section className="border-t border-ink/10 bg-[#f7f3ec] text-ink">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-10 sm:py-28">
          <h2 className="display text-[clamp(2.8rem,6vw,5.4rem)]">{t(ui.howTitle)}</h2>
          <ol className="mt-12 grid gap-10 sm:grid-cols-3">
            {[
              [ui.how1, ui.how1d],
              [ui.how2, ui.how2d],
              [ui.how3, ui.how3d],
            ].map(([a, b], i) => (
              <li key={i} className="border-t border-ink/15 pt-6">
                <span className="display text-[28px] italic text-[#9c7a3c]">0{i + 1}</span>
                <p className="display mt-3 text-[38px]">{t(a)}</p>
                <p className="mt-2 max-w-xs text-[16px] leading-relaxed text-ink/60">{t(b)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="visita" className="mx-auto grid max-w-[1600px] gap-12 bg-[#f7f3ec] px-5 py-24 text-ink sm:px-10 sm:py-36 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label text-[#9c7a3c]">{t(ui.contactKicker)}</p>
          <h2 className="display mt-5 text-[clamp(3rem,7vw,6.4rem)]">{t(ui.visitTitle)}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink/65">{t(ui.visitSub)}</p>
        </div>
        <div className="lg:col-span-7">
          <VisitForm />
        </div>
      </section>

      <footer className="border-t border-ink/10 bg-[#f7f3ec] text-ink">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-4 px-5 py-10 text-[13px] text-ink/45 sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <Logo />
          <p>
            Davenport, FL · © Leydi&apos;s Home For Rent. {t(ui.rights)}
          </p>
        </div>
      </footer>
    </>
  );
}
