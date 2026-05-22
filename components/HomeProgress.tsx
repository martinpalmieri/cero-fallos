"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { IconCheckCircle } from "@/lib/ui/icons";
import { primaryButtonBaseClass, secondaryLinkClass } from "@/lib/ui/buttonClasses";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress/localProgress";
import {
  getReadinessSummary,
  type ReadinessSummary,
} from "@/lib/progress/readiness";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";

type HomeProgressProps = {
  questions: readonly Question[];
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

export function HomeProgress({ questions }: HomeProgressProps) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
  // `useSyncExternalStore` with a static client/server pair gives us a
  // hydration-safe boolean: `false` on the server and during the first client
  // render, then `true` after hydration.
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const summary: ReadinessSummary = getReadinessSummary({
    progress: hydrated ? progress : {},
    questions,
    getTopicLabel,
  });

  const accuracyLabel =
    summary.accuracy === null ? "—" : `${summary.accuracy}%`;
  const showWeakTopicsBlock = hydrated && summary.level !== "no_data";
  const isEmptyState = summary.level === "no_data";

  return (
    <div className="flex flex-col gap-6 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
      <div className="flex flex-col gap-3">
        <span className="badge inline-flex w-fit items-center rounded-full bg-muted px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-foreground">
          Tu preparación
        </span>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
          {isEmptyState ? (
            <span
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-warning-soft text-foreground"
              aria-hidden
            >
              <IconCheckCircle className="h-6 w-6" />
            </span>
          ) : null}
          <div className="flex flex-col gap-2">
            <h2 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
              {summary.title}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {summary.message}
            </p>
          </div>
        </div>
      </div>

      {!isEmptyState ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Preparación
            </span>
            <span className="stat-number font-heading text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
              {summary.score}
              <span className="text-base font-medium text-muted-foreground">
                /100
              </span>
            </span>
          </div>
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={summary.score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Estado de preparación"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500"
              style={{ width: `${summary.score}%` }}
            />
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Este cálculo es orientativo y se basa solo en tus respuestas en este
            dispositivo.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-accent-soft px-5 py-4">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Responde unas preguntas y verás aquí tu precisión, temas débiles y
            puntuación de preparación.
          </p>
        </div>
      )}

      <dl
        className={`grid grid-cols-2 gap-3 sm:grid-cols-4 ${isEmptyState ? "opacity-70" : ""}`}
      >
        <Metric label="Preguntas vistas" value={summary.answeredQuestions} />
        <Metric label="Intentos" value={summary.totalAttempts} />
        <Metric label="Precisión" value={accuracyLabel} />
        <Metric label="Para repasar" value={summary.mistakeQuestions} />
      </dl>

      {showWeakTopicsBlock ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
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
                  <Link
                    href={`/temas/${weak.topic}`}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-danger/40 hover:bg-danger/5"
                  >
                    <span>{weak.label}</span>
                    <span className="tabular-nums text-danger">
                      · {weak.accuracy}%
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
        <Link
          href={summary.primaryAction.href}
          className={`${primaryButtonBaseClass} w-full sm:w-auto`}
        >
          {summary.primaryAction.label}
        </Link>
        {summary.secondaryAction ? (
          <Link href={summary.secondaryAction.href} className={secondaryLinkClass}>
            {summary.secondaryAction.label}
          </Link>
        ) : null}
      </div>

      <p className="rounded-xl border border-border bg-background px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Cero Fallos no sustituye a una autoescuela ni garantiza el aprobado. Te
        ayuda a practicar, detectar fallos y medir tu preparación.
      </p>
    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-background px-4 py-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="stat-number text-2xl font-extrabold tabular-nums tracking-tight text-foreground">
        {value}
      </dd>
    </div>
  );
}
