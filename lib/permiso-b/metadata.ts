import type { Metadata } from "next";
import { buildShareMetadata } from "../seo/shareMetadata";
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

  const sharing = buildShareMetadata({ title: PAGE_META.title, description: PAGE_META.description, path });
  return {
    title: { absolute: PAGE_META.title },
    description: PAGE_META.description,
    alternates: {
      canonical: path,
    },
    ...sharing,
    openGraph: {
      ...sharing.openGraph,
      type: "article",
      modifiedTime: CONTENT_VERIFIED_AT.iso,
    },
  };
}
