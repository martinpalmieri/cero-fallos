"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
  type QuestionProgressMap,
} from "@/lib/progress/localProgress";

type ProgressState =
  | "empty"
  | "has_mistakes"
  | "ready_for_exam"
  | "keep_practicing";

type ProgressMetrics = {
  answeredQuestions: number;
  totalCorrect: number;
  totalWrong: number;
  totalAttempts: number;
  accuracy: number | null;
  mistakeQuestions: number;
  lastAnsweredAt: string | null;
};

type CtaCopy = {
  title: string;
  copy: string;
  ctaLabel: string;
  href: string;
};

const EMPTY_METRICS: ProgressMetrics = {
  answeredQuestions: 0,
  totalCorrect: 0,
  totalWrong: 0,
  totalAttempts: 0,
  accuracy: null,
  mistakeQuestions: 0,
  lastAnsweredAt: null,
};

const CTA_BY_STATE: Record<ProgressState, CtaCopy> = {
  empty: {
    title: "Todavía no hay progreso guardado.",
    copy: "Empezá con una práctica rápida para que Cero Fallos detecte qué temas te cuestan.",
    ctaLabel: "Practicar preguntas",
    href: "/practice",
  },
  has_mistakes: {
    title: "Tenés preguntas para repasar.",
    copy: "Volvé sobre los fallos antes de hacer otro simulacro.",
    ctaLabel: "Repasar fallos",
    href: "/mistakes",
  },
  ready_for_exam: {
    title: "Buen ritmo. Probá un simulacro completo.",
    copy: "Tu precisión viene bien. Medite ahora con 30 preguntas y 30 minutos.",
    ctaLabel: "Hacer simulacro",
    href: "/test",
  },
  keep_practicing: {
    title: "Seguí practicando.",
    copy: "Cuantas más preguntas respondas, mejor va a ser tu lista de repaso.",
    ctaLabel: "Practicar preguntas",
    href: "/practice",
  },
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

function computeMetrics(progress: QuestionProgressMap): ProgressMetrics {
  const rows = Object.values(progress);
  if (rows.length === 0) return EMPTY_METRICS;

  let totalCorrect = 0;
  let totalWrong = 0;
  let mistakeQuestions = 0;
  let lastAnsweredAt: string | null = null;

  for (const row of rows) {
    totalCorrect += row.timesCorrect;
    totalWrong += row.timesWrong;
    if (row.timesWrong > 0) mistakeQuestions += 1;
    if (!lastAnsweredAt || row.lastAnsweredAt > lastAnsweredAt) {
      lastAnsweredAt = row.lastAnsweredAt;
    }
  }

  const totalAttempts = totalCorrect + totalWrong;
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  return {
    answeredQuestions: rows.length,
    totalCorrect,
    totalWrong,
    totalAttempts,
    accuracy,
    mistakeQuestions,
    lastAnsweredAt,
  };
}

function deriveState(metrics: ProgressMetrics): ProgressState {
  if (metrics.totalAttempts === 0) return "empty";
  if (metrics.mistakeQuestions > 0) return "has_mistakes";
  if (
    metrics.totalAttempts >= 20 &&
    metrics.accuracy !== null &&
    metrics.accuracy >= 85
  ) {
    return "ready_for_exam";
  }
  return "keep_practicing";
}

function formatLastAnsweredAt(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function HomeProgress() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const metrics = hydrated ? computeMetrics(progress) : EMPTY_METRICS;
  const state = deriveState(metrics);
  const cta = CTA_BY_STATE[state];

  const accuracyLabel =
    metrics.accuracy === null ? "—" : `${metrics.accuracy}%`;
  const lastAnsweredLabel = hydrated
    ? formatLastAnsweredAt(metrics.lastAnsweredAt)
    : null;

  return (
    <div className="flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-col gap-3">
        <span className="inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-foreground">
          Tu progreso
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-2xl font-semibold leading-tight text-foreground sm:text-3xl">
            {cta.title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {cta.copy}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Metric label="Preguntas vistas" value={metrics.answeredQuestions} />
        <Metric label="Intentos" value={metrics.totalAttempts} />
        <Metric label="Precisión" value={accuracyLabel} />
        <Metric label="Para repasar" value={metrics.mistakeQuestions} />
      </dl>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href={cta.href}
          className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
        >
          {cta.ctaLabel}
        </Link>
        {lastAnsweredLabel ? (
          <p className="text-xs text-muted-foreground sm:text-sm">
            Última práctica: {lastAnsweredLabel}
          </p>
        ) : null}
      </div>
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
      <dd className="text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </dd>
    </div>
  );
}
