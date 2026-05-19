import type { MetadataRoute } from "next";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { siteConfig } from "@/lib/site";

const GUIDE_SLUGS = [
  "como-aprobar-teorico-permiso-b",
  "cuantos-fallos-examen-teorico",
  "cuanto-dura-examen-teorico",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const topicIds = Array.from(
    new Set(getPublishedQuestions().map((question) => question.topic)),
  ).sort();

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
    {
      url: `${siteConfig.url}/test`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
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
  ];
}
