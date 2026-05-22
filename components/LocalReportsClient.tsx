"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  clearQuestionReports,
  getQuestionReportsServerSnapshot,
  getQuestionReportsSnapshot,
  subscribeQuestionReports,
  type QuestionReport,
  type QuestionReportReason,
} from "@/lib/questionReports/localQuestionReports";

type QuestionRef = {
  id: string;
  question: string;
  topicLabel: string;
  sourceType: string;
  source?: {
    title?: string;
    url?: string;
    page?: number;
    article?: string;
    note?: string;
  };
};

type LocalReportsClientProps = {
  questions: readonly QuestionRef[];
};

const REASON_LABELS: Record<QuestionReportReason, string> = {
  wrong_answer: "La respuesta correcta parece incorrecta",
  confusing: "La explicación no queda clara",
  typo: "Hay un error de ortografía",
  outdated: "La pregunta está mal redactada",
  other: "Otro problema",
};

const SOURCE_LABELS: Record<string, string> = {
  law: "Basada en normativa",
  manual: "Basada en manual de estudio",
  own_generated: "Pregunta propia de Cero Fallos",
  dgt_public: "Referencia pública DGT",
  public_reference: "Referencia pública",
  licensed: "Contenido licenciado",
};

function getSourceTypeLabel(sourceType: string): string {
  return SOURCE_LABELS[sourceType] ?? "Fuente revisable";
}

function getReasonLabel(reason: QuestionReportReason): string {
  return REASON_LABELS[reason] ?? reason;
}

function formatDate(iso: string): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString("es-ES");
  } catch {
    return iso;
  }
}

function subscribeNoop(): () => void {
  return () => {};
}

function getTrue(): boolean {
  return true;
}

function getFalse(): boolean {
  return false;
}

export function LocalReportsClient({ questions }: LocalReportsClientProps) {
  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);
  const reports = useSyncExternalStore(
    subscribeQuestionReports,
    getQuestionReportsSnapshot,
    getQuestionReportsServerSnapshot,
  );

  const questionById = useMemo(
    () => new Map(questions.map((q) => [q.id, q] as const)),
    [questions],
  );

  const entries = Object.entries(reports);
  const totalReports = entries.reduce(
    (sum, [, list]) => sum + list.length,
    0,
  );
  const totalQuestions = entries.length;

  function handleClear() {
    const confirmed = window.confirm(
      "¿Borrar todos los reportes locales? Esta acción no se puede deshacer.",
    );
    if (!confirmed) return;
    clearQuestionReports();
  }

  if (!hydrated) {
    return (
      <p className="text-sm text-muted-foreground">Cargando reportes…</p>
    );
  }

  if (totalReports === 0) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6">
        <p className="font-heading text-2xl font-semibold text-foreground">
          No hay reportes locales.
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Cuando marques una pregunta desde la práctica, repaso o simulacro,
          aparecerá aquí.
        </p>
      </div>
    );
  }

  const sortedEntries = entries
    .map(
      ([questionId, list]) =>
        [questionId, [...list].sort(sortByCreatedAtDesc)] as const,
    )
    .sort(([, a], [, b]) => {
      const aMax = a[0]?.createdAt ?? "";
      const bMax = b[0]?.createdAt ?? "";
      return bMax.localeCompare(aMax);
    });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
        <div className="flex flex-col text-sm">
          <span className="font-semibold text-foreground">
            {totalReports} {totalReports === 1 ? "reporte" : "reportes"}
          </span>
          <span className="text-muted-foreground">
            {totalQuestions}{" "}
            {totalQuestions === 1 ? "pregunta marcada" : "preguntas marcadas"}
          </span>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="cursor-pointer rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger"
        >
          Borrar todos
        </button>
      </div>

      <ul className="flex flex-col gap-4">
        {sortedEntries.map(([questionId, list]) => {
          const question = questionById.get(questionId);
          const sourceTypeLabel = question
            ? getSourceTypeLabel(question.sourceType)
            : null;

          return (
            <li
              key={questionId}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6"
            >
              <div className="flex flex-col gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {question?.topicLabel ?? "Pregunta desconocida"}
                </p>
                <p className="font-medium leading-relaxed text-foreground">
                  {question?.question ?? `ID: ${questionId}`}
                </p>
                <p className="text-xs text-muted-foreground">
                  questionId:{" "}
                  <code className="font-mono">{questionId}</code>
                </p>
              </div>

              {question ? (
                <div className="flex flex-col gap-1 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
                  <p>
                    <span className="font-semibold text-foreground">
                      Fuente:{" "}
                    </span>
                    {question.source?.title ?? sourceTypeLabel}
                  </p>
                  {question.source?.title ? (
                    <p>
                      <span className="font-medium text-foreground">
                        Tipo:{" "}
                      </span>
                      {sourceTypeLabel}
                    </p>
                  ) : null}
                  {question.source?.article ? (
                    <p>
                      <span className="font-medium text-foreground">
                        Artículo:{" "}
                      </span>
                      {question.source.article}
                    </p>
                  ) : null}
                  {typeof question.source?.page === "number" ? (
                    <p>
                      <span className="font-medium text-foreground">
                        Página:{" "}
                      </span>
                      {question.source.page}
                    </p>
                  ) : null}
                  {question.source?.note ? (
                    <p>
                      <span className="font-medium text-foreground">
                        Nota fuente:{" "}
                      </span>
                      {question.source.note}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <ul className="flex flex-col gap-2">
                {list.map((report) => (
                  <li
                    key={report.id}
                    className="flex flex-col gap-1 rounded-xl border border-border bg-background px-4 py-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {getReasonLabel(report.reason)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(report.createdAt)}
                      </span>
                    </div>
                    {report.note ? (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {report.note}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function sortByCreatedAtDesc(a: QuestionReport, b: QuestionReport): number {
  return b.createdAt.localeCompare(a.createdAt);
}
