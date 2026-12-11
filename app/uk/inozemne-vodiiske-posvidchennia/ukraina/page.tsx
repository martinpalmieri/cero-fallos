import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ForeignLicenceGuide } from "@/components/foreign-licence/ForeignLicenceGuide";
import { buildGuideMetadata } from "@/lib/foreign-licences/metadata";

/**
 * Inter with Cyrillic glyphs, for this page only. It overrides --font-body
 * inside <main lang="uk"> and is not preloaded, so no other page loads it.
 */
const interUkrainian = Inter({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  preload: false,
  variable: "--font-body",
});

/** Ukrainian edition (language code uk) of the Ukraine guide. */
export const metadata: Metadata = buildGuideMetadata("ukraine", "uk");

export default function UkrainianUkraineGuidePage() {
  return <ForeignLicenceGuide guide="ukraine" locale="uk" fontClassName={interUkrainian.variable} />;
}
