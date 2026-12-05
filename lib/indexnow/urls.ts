import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { getAllSeoPageConfigs } from "@/lib/seo/permisoBPages";
import { getStudyPages } from "@/lib/seo/studyPages";
import { PERMISO_B_ELIGIBILITY_SLUG } from "@/lib/permiso-b/content";
import { siteConfig } from "@/lib/site";

export const GUIDE_SLUGS = [
  "como-aprobar-teorico-permiso-b",
  "cuantos-fallos-examen-teorico",
  "cuanto-dura-examen-teorico",
] as const;

export function getTopicIds(): string[] {
  return Array.from(
    new Set(getPublishedQuestions().map((question) => question.topic)),
  ).sort();
}

export function getIndexableUrls(): string[] {
  const base = siteConfig.url;

  return [
    `${base}/`,
    `${base}/practice`,
    ...(JUGAR_PUBLIC_LINKS ? [`${base}/jugar`] : []),
    `${base}/test`,
    ...getAllSeoPageConfigs()
      // Has its own page component and its own entry below: keep one URL only.
      .filter((page) => page.slug !== PERMISO_B_ELIGIBILITY_SLUG)
      .map((page) => `${base}/${page.slug}`),
    `${base}/${PERMISO_B_ELIGIBILITY_SLUG}`,
    ...getStudyPages().map((page) => `${base}/${page.slug}`),
    `${base}/temas`,
    ...getTopicIds().map((topic) => `${base}/temas/${topic}`),
    `${base}/primer-coche`,
    `${base}/guias`,
    ...GUIDE_SLUGS.map((slug) => `${base}/guias/${slug}`),
    `${base}/sobre`,
    `${base}/fuentes`,
    `${base}/llms.txt`,
    `${base}/llms-full.txt`,
  ];
}
