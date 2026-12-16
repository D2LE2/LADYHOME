import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { bySlug, properties } from "@/lib/properties";
import { Tour } from "./tour";

export function generateStaticParams() {
  return properties.filter((p) => p.interior?.length).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = bySlug((await params).slug);
  return { title: p ? `Recorrido real · ${p.name.es}` : "Recorrido real" };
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
  if (!p.interior?.length) redirect(`/casa/${p.slug}`);
  return <Tour slug={p.slug} />;
}
