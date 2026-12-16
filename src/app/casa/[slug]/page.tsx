import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { bySlug, properties } from "@/lib/properties";
import { Detail } from "./detail";

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug);
  return { title: p ? `${p.name.es} · ${p.beds} hab / ${p.baths} baños` : "Propiedad" };
}

export default function Page({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={null}>
      <Inner params={params} />
    </Suspense>
  );
}

async function Inner({ params }: { params: Promise<{ slug: string }> }) {
  const p = bySlug((await params).slug);
  if (!p) notFound();
  return <Detail slug={p.slug} />;
}
