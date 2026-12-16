"use client";

import { LangProvider } from "@/lib/i18n";
import { Smooth } from "@/components/cine/smooth";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider>
      <Smooth />
      {children}
    </LangProvider>
  );
}
