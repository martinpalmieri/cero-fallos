"use client";

import Link from "next/link";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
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
      className="mx-auto flex w-full max-w-lg flex-col gap-6"
      aria-labelledby="practice-summary-heading"
    >
      <header className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
        <h1
          id="practice-summary-heading"
          className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          Resultado de la práctica
        </h1>
        <div className="flex flex-col gap-1">
          <p className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            {correct}/{total} correctas
          </p>
          <p className="text-base text-muted-foreground">
            {wrong} {wrong === 1 ? "fallo" : "fallos"}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Temas a repasar
        </h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sin fallos en esta ronda.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" role="list">
            {weakTopics.map((topic) => (
              <li
                key={topic.topicId}
                className="flex items-baseline justify-between gap-3 text-sm text-foreground"
              >
                <span className="font-medium">{topic.label}</span>
                <span className="shrink-0 text-muted-foreground">
                  {topic.count}{" "}
                  {topic.count === 1 ? "fallo" : "fallos"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Recomendación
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
              Practicar otro bloque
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
              Practicar otro bloque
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
              Practicar otro bloque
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
