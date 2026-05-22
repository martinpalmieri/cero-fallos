"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress/localProgress";
import {
  getReadinessSummary,
  type ReadinessLevel,
  type ReadinessSummary,
} from "@/lib/progress/readiness";
import {
  getStreakServerSnapshot,
  getStreakSnapshot,
  subscribeStreak,
} from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";

type DailyRecommendationProps = {
  questions: readonly Question[];
};

type RecommendationCopy = {
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
};

function subscribeNoop(): () => void {
  return () => {};
}

function getTrue(): boolean {
  return true;
}

function getFalse(): boolean {
  return false;
}

function buildRecommendation(summary: ReadinessSummary): RecommendationCopy {
  const level: ReadinessLevel = summary.level;
  switch (level) {
    case "no_data":
      return {
        title: "Empieza con 10 preguntas",
        message:
          "Haz una práctica rápida para que la app empiece a detectar tus fallos.",
        ctaLabel: "Practicar preguntas",
        ctaHref: "/practice",
      };
    case "starting":
      return {
        title: "Haz otra práctica rápida",
        message:
          "Todavía hay pocos datos. Suma algunas preguntas más antes de hacer un simulacro completo.",
        ctaLabel: "Practicar preguntas",
        ctaHref: "/practice",
      };
    case "needs_review":
      return {
        title: "Hoy toca repasar fallos",
        message:
          "Tienes errores repetidos. Corrígelos antes de volver al simulacro.",
        ctaLabel: "Repasar fallos",
        ctaHref: "/mistakes",
      };
    case "keep_practicing": {
      const weakest = summary.weakTopics[0];
      const message = weakest
        ? `Empieza por ${weakest.label}.`
        : "Sigue practicando temas hasta sostener buenos resultados.";
      return {
        title: "Refuerza un tema débil",
        message,
        ctaLabel: "Practicar por temas",
        ctaHref: "/temas",
      };
    }
    case "exam_ready":
      return {
        title: "Haz un simulacro completo",
        message:
          "Tu preparación va bien. Mídete con 30 preguntas y sin feedback hasta el final.",
        ctaLabel: "Hacer simulacro",
        ctaHref: "/test",
      };
  }
}

export function DailyRecommendation({ questions }: DailyRecommendationProps) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
  const streak = useSyncExternalStore(
    subscribeStreak,
    getStreakSnapshot,
    getStreakServerSnapshot,
  );
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const summary = getReadinessSummary({
    progress: hydrated ? progress : {},
    questions,
    getTopicLabel,
  });

  const recommendation = buildRecommendation(summary);

  const currentStreakLabel =
    !hydrated || streak.currentStreak === 0
      ? "Racha actual: todavía sin empezar"
      : `Racha actual: ${streak.currentStreak} ${
          streak.currentStreak === 1 ? "día" : "días"
        }`;

  const longestStreakLabel = hydrated && streak.longestStreak > 0
    ? `Mejor racha: ${streak.longestStreak} ${
        streak.longestStreak === 1 ? "día" : "días"
      }`
    : null;

  return (
    <div className="flex flex-col gap-5 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="flex flex-col gap-3">
        <span className="badge inline-flex w-fit items-center rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-foreground">
          Sesión recomendada
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
            {recommendation.title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {recommendation.message}
          </p>
        </div>
      </div>

      <div>
        <Link
          href={recommendation.ctaHref}
          className="inline-flex min-h-11 w-fit items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover"
        >
          {recommendation.ctaLabel}
        </Link>
      </div>

      <dl className="flex flex-col gap-1 rounded-xl border border-border bg-background px-4 py-3 text-sm text-muted-foreground">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-xs font-semibold uppercase tracking-wide">
            Constancia
          </dt>
          <dd className="tabular-nums text-foreground">
            {currentStreakLabel}
          </dd>
        </div>
        {longestStreakLabel ? (
          <p className="text-xs leading-relaxed">{longestStreakLabel}</p>
        ) : null}
      </dl>
    </div>
  );
}
