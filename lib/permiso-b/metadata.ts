import type { Metadata } from "next";
import {
  CONTENT_VERIFIED_AT,
  PAGE_META,
  PERMISO_B_ELIGIBILITY_SLUG,
} from "./content";

/**
 * /que-se-puede-conducir-con-el-permiso-b is rendered by a dedicated page
 * component instead of the generic SeoLandingPage, so it also owns its own
 * metadata. URL, canonical and title stay in one place.
 */
export function isPermisoBEligibilitySlug(slug: string): boolean {
  return slug === PERMISO_B_ELIGIBILITY_SLUG;
}

export function buildPermisoBEligibilityMetadata(): Metadata {
  const path = `/${PERMISO_B_ELIGIBILITY_SLUG}`;

  return {
    title: { absolute: PAGE_META.title },
    description: PAGE_META.description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "article",
      locale: "es_ES",
      title: PAGE_META.title,
      description: PAGE_META.description,
      url: path,
      modifiedTime: CONTENT_VERIFIED_AT.iso,
    },
    twitter: {
      card: "summary_large_image",
      title: PAGE_META.title,
      description: PAGE_META.description,
    },
  };
}
