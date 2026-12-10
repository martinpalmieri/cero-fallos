import Link from "next/link";
import { ResultSign } from "@/components/quiz/ResultSign";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";
import type { MistakesCta } from "@/lib/analytics/events";

type MistakesReviewSummaryProps = {
  corrected: number;
  stillPending: number;
  onCtaClick: (cta: MistakesCta, href?: string) => void;
  onRetryPending: () => void;
};

const secondaryButtonClass = `${secondaryControlClass} w-full`;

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
      <header className={`flex flex-col gap-5 p-5 sm:p-7 ${cardClass}`}>
        <h1 id="mistakes-review-summary-heading" className="sr-only">
          Repaso terminado
        </h1>
        <ResultSign
          fallos={stillPending}
          status={allResolved ? "Cola limpia" : "Sigue repasando"}
          tone={allResolved ? "pass" : "neutral"}
        >
          <p className="text-base leading-relaxed text-muted-foreground">
            {corrected} {corrected === 1 ? "corregida" : "corregidas"} en esta
            sesión
            {allResolved
              ? "."
              : ` · ${stillPending} ${stillPending === 1 ? "sigue pendiente" : "siguen pendientes"}.`}
          </p>
        </ResultSign>
      </header>

      <div className="flex flex-col gap-2">
        {allResolved ? (
          <>
            <Link
              href="/test"
              onClick={() => onCtaClick("exam", "/test")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Hacer simulacro
            </Link>
            <Link
              href="/practice"
              onClick={() => onCtaClick("practice", "/practice")}
              className={secondaryButtonClass}
            >
              Seguir practicando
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
              onClick={() => onCtaClick("topics", "/temas")}
              className={secondaryButtonClass}
            >
              Practicar por temas
            </Link>
            <Link
              href="/test"
              onClick={() => onCtaClick("exam", "/test")}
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
