import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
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
    `${base}/jugar`,
    `${base}/test`,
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
