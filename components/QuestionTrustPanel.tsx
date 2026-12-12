"use client";

import { useState } from "react";
import {
  reportQuestion,
  type QuestionReportReason,
} from "@/lib/questionReports/localQuestionReports";
import { trackQuestionReported } from "@/lib/analytics/events";
import { submitQuestionReport } from "@/lib/questionReports/submitQuestionReport";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";
import { ExternalLink } from "@/components/ui/ExternalLink";

type QuestionTrustPanelProps = {
  questionId: string;
  topic: string;
  sourceType: string;
  source?: {
    title?: string;
    url?: string;
    page?: number;
    article?: string;
    note?: string;
  };
};

type ReportOption = {
  value: QuestionReportReason;
  label: string;
};

const REPORT_OPTIONS: readonly ReportOption[] = [
  {
    value: "wrong_answer",
    label: "Creo que la respuesta correcta es otra",
  },
  { value: "confusing", label: "La explicación no queda clara" },
  { value: "outdated", label: "Está desactualizada" },
  { value: "typo", label: "Hay un error de ortografía" },
  { value: "other", label: "Otro problema" },
] as const;

const SOURCE_LABELS: Record<string, string> = {
  law: "Basada en normativa",
  manual: "Basada en un manual de estudio",
  own_generated: "Pregunta propia de Cero Fallos",
  dgt_public: "Referencia pública de la DGT",
  public_reference: "Referencia pública",
  licensed: "Contenido con licencia",
};

function getSourceTypeLabel(sourceType: string): string {
  return SOURCE_LABELS[sourceType] ?? "Fuente de referencia";
}

function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function QuestionTrustPanel({
  questionId,
  topic,
  sourceType,
  source,
}: QuestionTrustPanelProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [reason, setReason] = useState<QuestionReportReason>("wrong_answer");
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sourceTypeLabel = getSourceTypeLabel(sourceType);
  const sourceTitle = source?.title?.trim();
  const sourceArticle = source?.article?.trim();
  const sourcePage = source?.page;
  const sourceUrl = source?.url?.trim();
  const showSafeUrl = sourceUrl && isSafeExternalUrl(sourceUrl);

  const noteRequirement =
    reason === "wrong_answer" || reason === "outdated"
      ? ("required" as const)
      : ("optional" as const);

  const noteLabel =
    reason === "wrong_answer"
      ? "¿Qué respuesta crees que es correcta y por qué?"
      : reason === "outdated"
        ? "¿Qué cambió o qué dato está desactualizado?"
        : reason === "typo"
          ? "¿Qué error viste?"
          : "Nota (opcional)";

  const notePlaceholder =
    reason === "wrong_answer"
      ? "Por ejemplo, indica qué opción consideras correcta y por qué."
      : reason === "outdated"
        ? "Por ejemplo, indica qué norma ha cambiado y dónde lo has consultado."
        : reason === "typo"
          ? "Por ejemplo, indica dónde falta una tilde o una palabra."
          : "Añade una nota opcional";

  function handleOpenForm() {
    setIsFormOpen(true);
    setSubmitted(false);
    setSuccessMessage("");
    setNoteError(null);
  }

  function handleCancel() {
    setIsFormOpen(false);
    setReason("wrong_answer");
    setNote("");
    setNoteError(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const trimmedValue = note.trim();
    if (noteRequirement === "required") {
      if (trimmedValue.length < 8) {
        setNoteError(
          reason === "wrong_answer"
            ? "Escribe qué respuesta crees que es correcta para poder revisarlo."
            : "Añade una nota breve sobre qué ha cambiado o qué dato está desactualizado.",
        );
        return;
      }
    }

    setIsSubmitting(true);
    setNoteError(null);

    const trimmedNote = trimmedValue ? trimmedValue : undefined;
    const pageUrl =
      typeof window !== "undefined" ? window.location.pathname : undefined;

    const result = await submitQuestionReport({
      questionId,
      reason,
      note: trimmedNote,
      sourceType,
      sourceTitle: source?.title,
      pageUrl,
    });

    if (!result.ok && result.code === "rate_limited") {
      setSuccessMessage(
        "No hemos podido enviar el aviso porque se han hecho varios intentos en poco tiempo. Inténtalo más tarde.",
      );
      setIsFormOpen(false);
      setReason("wrong_answer");
      setNote("");
      setSubmitted(true);
      setIsSubmitting(false);
      return;
    }

    if (!result.ok && result.code === "invalid_report") {
      setNoteError(
        "Revisa el motivo y añade algún detalle sobre el problema para que podamos comprobarlo.",
      );
      setIsSubmitting(false);
      return;
    }

    if (result.ok && result.remote) {
      trackQuestionReported({
        questionId,
        topic,
        reason,
        saved: "remote",
      });
      setSuccessMessage("Gracias. Revisaremos la pregunta.");
    } else {
      reportQuestion({
        questionId,
        reason,
        note: trimmedNote,
      });
      trackQuestionReported({
        questionId,
        topic,
        reason,
        saved: "local",
      });
      setSuccessMessage(
        "No hemos podido enviar el aviso. Para que podamos revisarlo, vuelve a enviarlo más tarde.",
      );
    }

    setIsFormOpen(false);
    setReason("wrong_answer");
    setNote("");
    setSubmitted(true);
    setIsSubmitting(false);
  }

  return (
    <section
      aria-label="Fuente y aviso de error en la pregunta"
      className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground"
    >
      <div className="flex flex-col gap-1">
        <p>
          <span className="font-semibold text-foreground">Fuente: </span>
          {sourceTitle ?? sourceTypeLabel}
        </p>
        {sourceTitle ? (
          <p>
            <span className="font-medium text-foreground">Tipo: </span>
            {sourceTypeLabel}
          </p>
        ) : null}
        {sourceArticle ? (
          <p>
            <span className="font-medium text-foreground">Artículo: </span>
            {sourceArticle}
          </p>
        ) : null}
        {typeof sourcePage === "number" ? (
          <p>
            <span className="font-medium text-foreground">Página: </span>
            {sourcePage}
          </p>
        ) : null}
        {showSafeUrl ? (
          <p>
            <ExternalLink
              href={sourceUrl}
              className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-2 hover:decoration-foreground"
            >
              Ver fuente
            </ExternalLink>
          </p>
        ) : null}
      </div>

      <p className="leading-relaxed">
        Esta explicación es orientativa.
      </p>

      {submitted ? (
        <p
          role="status"
          aria-live="polite"
          className="rounded-lg border border-success bg-success-soft px-3 py-2 text-success"
        >
          {successMessage}
        </p>
      ) : isFormOpen ? (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground"
        >
          <h3 className="font-heading text-base font-semibold text-foreground">
            Avisar de un posible error
          </h3>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Motivo
            </span>
            <select
              value={reason}
              onChange={(event) =>
                setReason(event.target.value as QuestionReportReason)
              }
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
            >
              {REPORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {noteLabel}
              {noteRequirement === "required" ? (
                <span className="ml-2 font-normal normal-case text-muted-foreground">
                  (obligatoria)
                </span>
              ) : null}
            </span>
            <textarea
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                if (noteError) setNoteError(null);
              }}
              placeholder={notePlaceholder}
              rows={3}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20"
            />
            {noteError ? (
              <p className="text-xs font-medium text-danger">{noteError}</p>
            ) : null}
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`${primaryButtonBaseClass} cursor-pointer px-4 py-2 text-xs`}
            >
              {isSubmitting ? "Enviando…" : "Enviar aviso"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="cursor-pointer rounded-control border border-border bg-surface px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted/50"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div>
          <button
            type="button"
            onClick={handleOpenForm}
            className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
          >
            Avisar de un posible error
          </button>
        </div>
      )}
    </section>
  );
}
