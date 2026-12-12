import type { ReadinessLevel, ReadinessSummary } from "./readiness";

export type DailyRecommendation = {
  title: string;
  ctaLabel: string;
  ctaHref: string;
};

export function getDailyRecommendation(
  summary: ReadinessSummary,
): DailyRecommendation {
  const level: ReadinessLevel = summary.level;
  switch (level) {
    case "no_data":
      return {
        title: "Empieza con 10 preguntas",
        ctaLabel: "Practicar preguntas",
        ctaHref: "/practice",
      };
    case "starting":
      return {
        title: "Haz otra práctica rápida",
        ctaLabel: "Practicar preguntas",
        ctaHref: "/practice",
      };
    case "needs_review":
      return {
        title: "Repasa tus fallos pendientes",
        ctaLabel: "Repasar fallos",
        ctaHref: "/mistakes",
      };
    case "keep_practicing":
      return {
        title: "Sigue practicando por temas",
        ctaLabel: "Practicar por temas",
        ctaHref: "/temas",
      };
    case "try_mock_exam":
      return {
        title: "Haz un simulacro completo",
        ctaLabel: "Hacer simulacro",
        ctaHref: "/test",
      };
  }
}
