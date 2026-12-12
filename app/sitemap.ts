import type { MetadataRoute } from "next";
import { GUIDE_SLUGS, getTopicIds } from "@/lib/indexnow/urls";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { getAllSeoPageConfigs } from "@/lib/seo/permisoBPages";
import { getStudyPages } from "@/lib/seo/studyPages";
import { PERMISO_B_ELIGIBILITY_SLUG } from "@/lib/permiso-b/content";
import { GUIDES_REVIEWED_AT } from "@/lib/foreign-licences/facts";
import { hreflangAlternates } from "@/lib/foreign-licences/registry";
import { allGuideRoutes } from "@/lib/foreign-licences/routes";
import { siteConfig, siteContentLastModified } from "@/lib/site";

/**
 * Page-specific lastmod. /que-se-puede-conducir-con-el-permiso-b has its own
 * page component and its own verification date, so it should not drag the
 * global siteContentLastModified forward for every other URL.
 */
const permisoBEligibilityLastModified = new Date("2026-12-05T00:00:00.000Z");

/** Foreign licence guides: lastmod is the date their official sources were checked. */
const foreignLicenceLastModified = new Date(`${GUIDES_REVIEWED_AT}T00:00:00.000Z`);

function absoluteLanguages(languages: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(languages).map(([lang, path]) => [lang, `${siteConfig.url}${path}`]),
  );
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = siteContentLastModified;
  const topicIds = getTopicIds();

  return [
    {
      url: `${siteConfig.url}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/practice`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...(JUGAR_PUBLIC_LINKS
      ? [
          {
            url: `${siteConfig.url}/jugar`,
            lastModified,
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: `${siteConfig.url}/test`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...getAllSeoPageConfigs()
      // This slug has its own component and its own entry below, with its own
      // lastmod; skipping it here keeps the sitemap free of duplicate URLs.
      .filter((page) => page.slug !== PERMISO_B_ELIGIBILITY_SLUG)
      .map((page) => ({
        url: `${siteConfig.url}/${page.slug}`,
        // A reviewed page reports its own review date, not the site-wide one.
        lastModified: page.reviewedAt
          ? new Date(`${page.reviewedAt}T00:00:00.000Z`)
          : lastModified,
        changeFrequency: "weekly" as const,
        priority: page.sitemapPriority,
      })),
    {
      url: `${siteConfig.url}/${PERMISO_B_ELIGIBILITY_SLUG}`,
      lastModified: permisoBEligibilityLastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...getStudyPages().map((page) => ({
      url: `${siteConfig.url}/${page.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: page.sitemapPriority,
    })),
    {
      url: `${siteConfig.url}/temas`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...topicIds.map((topic) => ({
      url: `${siteConfig.url}/temas/${topic}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteConfig.url}/primer-coche`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/guias`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...GUIDE_SLUGS.map((slug) => ({
      url: `${siteConfig.url}/guias/${slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...allGuideRoutes().map((route) => ({
      url: `${siteConfig.url}${route.path}`,
      lastModified: foreignLicenceLastModified,
      changeFrequency: "monthly" as const,
      priority: route.guide === "hub" ? 0.6 : 0.5,
      alternates: { languages: absoluteLanguages(hreflangAlternates(route.guide)) },
    })),
    {
      url: `${siteConfig.url}/sobre`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/fuentes`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/llms.txt`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/llms-full.txt`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
