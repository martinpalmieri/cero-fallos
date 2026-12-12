"use client";

import Link from "next/link";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { ResultSign } from "@/components/quiz/ResultSign";
import { ShareButton } from "@/components/ShareButton";
import type { PracticeSummaryCta } from "@/lib/analytics/events";
import {
  getMistakeTier,
  getRecommendation,
  getWeakTopics,
  type SessionAnswer,
} from "@/lib/practice/sessionSummary";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";
import { shareUrls } from "@/lib/share/shareUrls";

type PracticeSummaryProps = {
  total: number;
  correct: number;
  wrong: number;
  sessionAnswers: readonly SessionAnswer[];
  onCtaClick: (cta: PracticeSummaryCta) => void;
  onNewPractice: () => void;
};

const secondaryButtonClass = `${secondaryControlClass} w-full`;

export function PracticeSummary({
  total,
  correct,
  wrong,
  sessionAnswers,
  onCtaClick,
  onNewPractice,
}: PracticeSummaryProps) {
  const weakTopics = getWeakTopics(sessionAnswers);
  const tier = getMistakeTier(wrong);
  const recommendation = getRecommendation(wrong);
  const shareText = `Estoy practicando el teórico del permiso B en Cero Fallos. Es rápido y te guarda los fallos.\n${shareUrls.practice}`;
  const percentage = total === 0 ? 0 : Math.round((correct / total) * 100);

  function handleLinkClick(cta: PracticeSummaryCta) {
    onCtaClick(cta);
  }

  function handleNewPracticeClick() {
    onCtaClick("new_practice");
    onNewPractice();
  }

  function handleShareClick() {
    onCtaClick("share");
  }

  return (
    <section
      className="flex flex-col gap-6"
      aria-labelledby="practice-summary-heading"
    >
      <header className={`flex flex-col gap-5 p-5 sm:p-7 ${cardClass}`}>
        <h1 id="practice-summary-heading" className="sr-only">
          Resultado de la práctica
        </h1>
        <ResultSign
          fallos={wrong}
          status={
            wrong === 0
              ? "Sin fallos"
              : wrong <= 2
                ? "Práctica completada"
                : "Sigue practicando"
          }
          tone={wrong === 0 ? "pass" : wrong <= 2 ? "neutral" : "fail"}
        >
          <p className="text-base leading-relaxed text-muted-foreground">
            {correct} {correct === 1 ? "acierto" : "aciertos"} de {total}{" "}
            preguntas · {percentage}&nbsp;% de aciertos
          </p>
        </ResultSign>
      </header>

      <div className={`flex flex-col gap-3 p-5 sm:p-6 ${cardClass}`}>
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Temas a repasar
        </h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sin fallos en esta ronda.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" role="list">
            {weakTopics.map((topic) => (
              <li key={topic.topicId}>
                <Link
                  href={`/temas/${topic.topicId}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-control border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                >
                  <span>{topic.label}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {topic.count} {topic.count === 1 ? "fallo" : "fallos"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={`flex flex-col gap-2 p-5 sm:p-6 ${cardClass}`}>
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Siguiente paso
        </h2>
        <p className="text-sm leading-relaxed text-foreground">
          {recommendation}
        </p>
      </div>

      <div className="flex flex-col gap-2">
        {tier === "strong" ? (
          <>
            <Link
              href="/test"
              onClick={() => handleLinkClick("exam")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Hacer simulacro
            </Link>
            <button
              type="button"
              onClick={handleNewPracticeClick}
              className={secondaryButtonClass}
            >
              Practicar otra vez
            </button>
            {wrong > 0 ? (
              <Link
                href="/mistakes"
                onClick={() => handleLinkClick("review_mistakes")}
                className={secondaryButtonClass}
              >
                Repasar fallos
              </Link>
            ) : null}
          </>
        ) : tier === "moderate" ? (
          <>
            <Link
              href="/mistakes"
              onClick={() => handleLinkClick("review_mistakes")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Repasar fallos
            </Link>
            <button
              type="button"
              onClick={handleNewPracticeClick}
              className={secondaryButtonClass}
            >
              Practicar otra vez
            </button>
            <Link
              href="/test"
              onClick={() => handleLinkClick("exam")}
              className={secondaryButtonClass}
            >
              Hacer simulacro
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/mistakes"
              onClick={() => handleLinkClick("review_mistakes")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Repasar fallos
            </Link>
            <Link
              href="/temas"
              onClick={() => handleLinkClick("topics")}
              className={secondaryButtonClass}
            >
              Practicar por temas
            </Link>
            <button
              type="button"
              onClick={handleNewPracticeClick}
              className={secondaryButtonClass}
            >
              Practicar otra vez
            </button>
          </>
        )}

        <div onClickCapture={handleShareClick}>
          <ShareButton
            shareText={shareText}
            shareUrl={shareUrls.practice}
            source="practice"
            target="practice"
            variant="secondary"
            label="Compartir resultado"
            analytics={{
              correct,
              total,
              wrong,
              passed: wrong <= 1,
            }}
          />
        </div>
      </div>

      <PwaInstallPrompt source="practice_summary" />
    </section>
  );
}
