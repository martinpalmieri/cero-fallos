import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";
import { GUIDES_REVIEWED_AT } from "./facts";
import { hreflangAlternates, requireEdition } from "./registry";
import { guideLocales, guidePath } from "./routes";
import { GUIDE_UI } from "./ui";
import type { GuideId, GuideLocale } from "./types";

/**
 * Per-edition metadata: self-canonical, reciprocal hreflang (only editions
 * that exist, x-default → Spanish) and locale-specific Open Graph. Relative
 * URLs resolve against the root layout's metadataBase (www.cerofallos.es).
 */
/** Path of the edition's Open Graph image (app/og/foreign-licence). */
export function guideOgImagePath(guide: GuideId, locale: GuideLocale): string {
  return `/og/foreign-licence/${locale}/${guide}`;
}

export function buildGuideMetadata(guide: GuideId, locale: GuideLocale): Metadata {
  const edition = requireEdition(guide, locale);
  const path = guidePath(guide, locale) as string;
  const alternateLocale = guideLocales(guide)
    .filter((other) => other !== locale)
    .map((other) => GUIDE_UI[other].openGraphLocale);
  const image = {
    url: guideOgImagePath(guide, locale),
    width: 1200,
    height: 630,
    type: "image/png",
    alt: edition.title,
  };

  return {
    title: { absolute: `${edition.title} | ${siteConfig.name}` },
    description: edition.description,
    alternates: {
      canonical: path,
      languages: hreflangAlternates(guide),
    },
    openGraph: {
      type: "article",
      locale: GUIDE_UI[locale].openGraphLocale,
      alternateLocale,
      siteName: siteConfig.name,
      title: edition.title,
      description: edition.description,
      url: path,
      modifiedTime: GUIDES_REVIEWED_AT,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: edition.title,
      description: edition.description,
      images: [image],
    },
  };
}
