import Link from "next/link";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";
import type { MistakesCta } from "@/lib/analytics/events";

type MistakesReviewSummaryProps = {
  corrected: number;
  stillPending: number;
  onCtaClick: (cta: MistakesCta) => void;
  onRetryPending: () => void;
};

const secondaryButtonClass = `${secondaryControlClass} w-full sm:w-auto`;

export function MistakesReviewSummary({
  corrected,
  stillPending,
  onCtaClick,
  onRetryPending,
}: MistakesReviewSummaryProps) {
  const allResolved = stillPending === 0;

  return (
    <section
      className="flex flex-col gap-6"
      aria-labelledby="mistakes-review-summary-heading"
    >
      <header className="flex flex-col gap-2 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
        <h1
          id="mistakes-review-summary-heading"
          className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          Repaso terminado
        </h1>
        <p className="text-base text-foreground">
          {corrected} {corrected === 1 ? "corregida" : "corregidas"}
        </p>
        <p className="text-sm text-muted-foreground">
          {stillPending}{" "}
          {stillPending === 1 ? "todavía pendiente" : "todavía pendientes"}
        </p>
      </header>

      <div className="flex flex-col gap-2">
        {allResolved ? (
          <>
            <Link
              href="/test"
              onClick={() => onCtaClick("exam")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Hacer simulacro
            </Link>
            <Link
              href="/practice"
              onClick={() => onCtaClick("practice")}
              className={secondaryButtonClass}
            >
              Practicar preguntas
            </Link>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onCtaClick("retry_pending");
                onRetryPending();
              }}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Repetir fallos pendientes
            </button>
            <Link
              href="/temas"
              onClick={() => onCtaClick("topics")}
              className={secondaryButtonClass}
            >
              Practicar por temas
            </Link>
            <Link
              href="/test"
              onClick={() => onCtaClick("exam")}
              className={secondaryButtonClass}
            >
              Hacer simulacro
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
