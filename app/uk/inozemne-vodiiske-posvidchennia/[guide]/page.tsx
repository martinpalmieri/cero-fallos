import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { ForeignLicenceGuide } from "@/components/foreign-licence/ForeignLicenceGuide";
import { buildGuideMetadata } from "@/lib/foreign-licences/metadata";
import { guideBySlug, guideSlugs } from "@/lib/foreign-licences/routes";

/**
 * Inter with Cyrillic glyphs, for these pages only. It overrides --font-body
 * inside <main lang="uk"> and is not preloaded, so no other page loads it.
 */
const interUkrainian = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  preload: false,
  variable: "--font-body",
});

type PageProps = { params: Promise<{ guide: string }> };

/**
 * Ukrainian editions (language code uk). Only the slugs in the route
 * manifest are generated; anything else under this prefix is a 404.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return guideSlugs("uk").map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guide = guideBySlug("uk", (await params).guide);
  return guide ? buildGuideMetadata(guide, "uk") : {};
}

export default async function UkrainianForeignLicenceGuidePage({ params }: PageProps) {
  const guide = guideBySlug("uk", (await params).guide);
  if (!guide) notFound();
  return <ForeignLicenceGuide guide={guide} locale="uk" fontClassName={interUkrainian.variable} />;
}
