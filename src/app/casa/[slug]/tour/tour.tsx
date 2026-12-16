"use client";

import { bySlug } from "@/lib/properties";
import { RealTour } from "@/components/tour/real-tour";

/** Recorrido real con fotos del interior. */
export function Tour({ slug }: { slug: string }) {
  return <RealTour property={bySlug(slug)!} />;
}
