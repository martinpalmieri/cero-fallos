import type { MetadataRoute } from "next";
import { GUIDE_SLUGS, getTopicIds } from "@/lib/indexnow/urls";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { getAllSeoPageConfigs } from "@/lib/seo/permisoBPages";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const topicIds = getTopicIds();

  return [
    {
      url: `${siteConfig.url}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/practice`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...(JUGAR_PUBLIC_LINKS
      ? [
          {
            url: `${siteConfig.url}/jugar`,
            lastModified: now,
            changeFrequency: "weekly" as const,
            priority: 0.9,
          },
        ]
      : []),
    {
      url: `${siteConfig.url}/test`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...getAllSeoPageConfigs().map((page) => ({
      url: `${siteConfig.url}/${page.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: page.sitemapPriority,
    })),
    {
      url: `${siteConfig.url}/temas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...topicIds.map((topic) => ({
      url: `${siteConfig.url}/temas/${topic}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteConfig.url}/primer-coche`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/guias`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...GUIDE_SLUGS.map((slug) => ({
      url: `${siteConfig.url}/guias/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: `${siteConfig.url}/sobre`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/fuentes`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/llms.txt`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/llms-full.txt`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
