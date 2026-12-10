"use client";

import { TrackedLink } from "@/components/analytics/TrackedLink";
import { useSyncExternalStore } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { StatItem } from "@/components/ui/StatItem";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress/localProgress";
import {
  getReadinessSummary,
  type ReadinessAction,
  type ReadinessQuestion,
} from "@/lib/progress/readiness";
import { getDailyRecommendation } from "@/lib/progress/recommendation";
import {
  getStreakServerSnapshot,
  getStreakSnapshot,
  subscribeStreak,
} from "@/lib/progress/streak";
import { getTopicLabel } from "@/lib/questions/topics";
import { cardClass, pageContainerClass } from "@/lib/ui/layout";

type HomePreparationProps = {
  questions: readonly ReadinessQuestion[];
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

function formatDays(days: number): string {
  return `${days} ${days === 1 ? "día" : "días"}`;
}

export function HomePreparation({ questions }: HomePreparationProps) {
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
  // `false` on the server and during hydration, `true` afterwards, so the
  // first client render matches the server HTML.
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const summary = getReadinessSummary({
    progress: hydrated ? progress : {},
    questions,
    getTopicLabel,
  });
  const recommendation = getDailyRecommendation(summary);
  const secondaryAction: ReadinessAction | undefined = [
    summary.primaryAction,
    summary.secondaryAction,
  ].find((action) => action && action.href !== recommendation.ctaHref);

  const isEmpty = summary.level === "no_data";
  const currentStreak = hydrated ? streak.currentStreak : 0;
  const longestStreak = hydrated ? streak.longestStreak : 0;

  return (
    <section
      id="progreso"
      aria-labelledby="progreso-heading"
      className="scroll-mt-20 py-10 sm:py-14"
    >
      <div className={pageContainerClass}>
        <div className={`p-5 sm:p-8 ${cardClass}`}>
          <div className="flex flex-col gap-3">
            <Eyebrow>Tu preparación</Eyebrow>
            <h2
              id="progreso-heading"
              className="font-heading text-2xl font-extrabold leading-tight tracking-[-0.025em] text-foreground sm:text-[2rem]"
            >
              {summary.title}
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
              {summary.message}
            </p>
          </div>

          <div className="mt-6 grid gap-6 border-t border-border pt-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-10">
            <div className="flex items-center gap-4">
              <ProgressRing
                value={isEmpty ? 0 : summary.score}
                className="h-20 w-20 sm:h-24 sm:w-24"
              />
              <p className="flex flex-col gap-1">
                <span className="stat-number font-heading text-5xl font-extrabold leading-none tracking-tight text-foreground">
                  {isEmpty ? "—" : `${summary.score}%`}
                </span>
                <span className="text-sm font-medium text-muted-foreground">
                  de preparación
                </span>
              </p>
            </div>

            <dl
              className={`grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-border ${isEmpty ? "opacity-60" : ""}`}
            >
              <StatItem
                className="sm:px-5 sm:first:pl-0"
                label="Preguntas vistas"
                value={summary.answeredQuestions}
              />
              <StatItem
                className="sm:px-5"
                label="Aciertos"
                value={summary.accuracy === null ? "—" : `${summary.accuracy}%`}
                hint={
                  summary.totalAttempts > 0
                    ? `${summary.totalCorrect} de ${summary.totalAttempts} respuestas`
                    : undefined
                }
              />
              <StatItem
                className="sm:px-5"
                label="Preguntas falladas"
                value={summary.mistakeQuestions}
              />
              <StatItem
                className="sm:px-5"
                label="Racha"
                value={formatDays(currentStreak)}
                hint={
                  longestStreak > 0
                    ? `Mejor racha: ${formatDays(longestStreak)}`
                    : undefined
                }
              />
            </dl>
          </div>

          {!isEmpty ? (
            <div className="mt-6 flex flex-col gap-3 border-t border-border pt-6">
              <h3 className="text-sm font-bold text-foreground">
                Temas a reforzar
              </h3>
              {summary.weakTopics.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No hay temas débiles claros por ahora.
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {summary.weakTopics.map((weak) => (
                    <li key={weak.topic}>
                      <TrackedLink
                        href={`/temas/${weak.topic}`}
                        track={{ kind: "recommendation", recommendationType: "weak_topic" }}
                        className="inline-flex min-h-11 items-center gap-2 rounded-control border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                      >
                        <span
                          aria-hidden
                          className="h-2 w-2 shrink-0 rounded-full bg-danger"
                        />
                        {weak.label}
                        <span className="stat-number font-medium text-muted-foreground">
                          {weak.accuracy}% aciertos
                        </span>
                      </TrackedLink>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}

          <div className="mt-6 flex flex-col gap-4 rounded-xl bg-muted p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="flex flex-col gap-0.5">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                Siguiente paso
              </span>
              <span className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                {recommendation.title}
              </span>
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <ButtonLink
                href={recommendation.ctaHref}
                track={{ kind: "recommendation", recommendationType: "daily_primary" }}
              >
                {recommendation.ctaLabel}
              </ButtonLink>
              {secondaryAction ? (
                <ButtonLink
                  href={secondaryAction.href}
                  variant="secondary"
                  track={{ kind: "recommendation", recommendationType: "daily_secondary" }}
                >
                  {secondaryAction.label}
                </ButtonLink>
              ) : null}
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Cálculo orientativo con tus respuestas en este dispositivo, sin
            registro. Cero Fallos no sustituye a una autoescuela ni garantiza el
            aprobado: te ayuda a practicar, detectar fallos y medir tu
            preparación.
          </p>
        </div>
      </div>
    </section>
  );
}
