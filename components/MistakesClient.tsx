"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { MistakesReviewSummary } from "@/components/MistakesReviewSummary";
import { MistakesSummary } from "@/components/MistakesSummary";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  answerOptionCorrectBadgeClass,
  answerOptionCorrectClass,
  answerOptionCorrectRevealClass,
  answerOptionDefaultBadgeClass,
  answerOptionDefaultClass,
  answerOptionDimmedClass,
  answerOptionWrongBadgeClass,
  answerOptionWrongClass,
} from "@/lib/ui/answerOptionStyles";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";
import { IconRefresh } from "@/lib/ui/icons";
import {
  trackMistakesCtaClicked,
  trackMistakesCleared,
  trackMistakesOpened,
  trackMistakesReviewAnswered,
  trackMistakesReviewCompleted,
  trackMistakesReviewStarted,
  type MistakesCta,
} from "@/lib/analytics/events";
import {
  buildPendingQuestionList,
  computeMistakeSummary,
  computeWeakTopics,
} from "@/lib/mistakes/mistakeSummary";
import {
  countPendingMistakes,
  countResolvedMistakes,
  getPendingQuestionIds,
  getProgressServerSnapshot,
  getProgressSnapshot,
  recordMistakeReviewAnswer,
  resetProgress,
  subscribeProgress,
  type QuestionProgressMap,
} from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { MISTAKES_BOTTOM_LINKS } from "@/lib/seo/internalLinks";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type AnswerId = "A" | "B" | "C";

type MistakeAnswer = {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
  isCorrect: boolean;
};

type ViewMode = "dashboard" | "review" | "review_summary";

async function fetchQuestionsByIds(ids: string[]): Promise<Question[]> {
  const response = await fetch("/api/questions/by-ids", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });

  if (!response.ok) {
    throw new Error("fetch_failed");
  }

  const data: unknown = await response.json();
  if (
    !data ||
    typeof data !== "object" ||
    !("ok" in data) ||
    (data as { ok: unknown }).ok !== true ||
    !("questions" in data) ||
    !Array.isArray((data as { questions: unknown }).questions)
  ) {
    throw new Error("invalid_response");
  }

  return (data as { questions: Question[] }).questions;
}

function getAnswerText(question: Question, answerId: AnswerId): string {
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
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

function buildQuestionTopicMap(
  questions: readonly Question[],
): Map<string, string> {
  return new Map(questions.map((q) => [q.id, q.topic] as const));
}

function buildReviewQuestions(
  questions: readonly Question[],
  progress: QuestionProgressMap,
): Question[] {
  const questionById = new Map(questions.map((q) => [q.id, q] as const));
  const orderedIds = buildPendingQuestionList(questions, progress);
  return orderedIds
    .map((id) => questionById.get(id))
    .filter((q): q is Question => Boolean(q));
}

export function MistakesClient() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );

  const hydrated = useSyncExternalStore(subscribeNoop, getTrue, getFalse);

  const pendingIds = useMemo(
    () => getPendingQuestionIds(progress),
    [progress],
  );

  const summary = useMemo(
    () => computeMistakeSummary(progress),
    [progress],
  );

  const [fetchedQuestions, setFetchedQuestions] = useState<Question[] | null>(
    null,
  );
  const [loadError, setLoadError] = useState(false);
  const fetchStartedRef = useRef(false);

  const questionTopicById = useMemo(() => {
    if (!fetchedQuestions) return new Map<string, string>();
    return buildQuestionTopicMap(fetchedQuestions);
  }, [fetchedQuestions]);

  const summaryWithTopics = useMemo(
    () => computeMistakeSummary(progress, questionTopicById),
    [progress, questionTopicById],
  );

  const weakTopics = useMemo(() => {
    if (questionTopicById.size === 0) return [];
    return computeWeakTopics(progress, questionTopicById);
  }, [progress, questionTopicById]);

  useEffect(() => {
    if (!hydrated || pendingIds.length === 0 || fetchStartedRef.current) {
      return;
    }

    fetchStartedRef.current = true;

    let cancelled = false;

    fetchQuestionsByIds(pendingIds)
      .then((questions) => {
        if (!cancelled) {
          setFetchedQuestions(questions);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, pendingIds]);

  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [reviewQuestions, setReviewQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<MistakeAnswer[]>([]);

  const openedTrackedRef = useRef(false);
  const reviewCompletedTrackedRef = useRef(false);

  useEffect(() => {
    if (!hydrated || openedTrackedRef.current) return;
    if (summary.pendingCount > 0 && fetchedQuestions === null) return;

    openedTrackedRef.current = true;
    trackMistakesOpened({
      pendingCount: summaryWithTopics.pendingCount,
      topicCount: summaryWithTopics.topicCount,
      resolvedCount: summary.resolvedCount,
    });
  }, [hydrated, summary, summaryWithTopics, fetchedQuestions]);

  const startReview = useCallback(
    (cta?: MistakesCta) => {
      if (!fetchedQuestions || pendingIds.length === 0) return;

      const queue = buildReviewQuestions(fetchedQuestions, progress);
      if (queue.length === 0) return;

      if (cta) {
        trackMistakesCtaClicked({
          cta,
          pendingCount: summary.pendingCount,
        });
      }

      trackMistakesReviewStarted({
        pendingCount: queue.length,
        topicCount: summaryWithTopics.topicCount,
      });

      reviewCompletedTrackedRef.current = false;
      setReviewQuestions(queue);
      setCurrentIndex(0);
      setAnswers([]);
      setViewMode("review");
    },
    [
      fetchedQuestions,
      pendingIds.length,
      progress,
      summary.pendingCount,
      summaryWithTopics.topicCount,
    ],
  );

  const currentQuestion = reviewQuestions[currentIndex];
  const questionCount = reviewQuestions.length;

  const answerByQuestionId = useMemo(() => {
    const map = new Map<string, MistakeAnswer>();
    for (const answer of answers) {
      map.set(answer.questionId, answer);
    }
    return map;
  }, [answers]);

  const currentAnswer = currentQuestion
    ? answerByQuestionId.get(currentQuestion.id)
    : undefined;
  const hasAnswered = Boolean(currentAnswer);
  const isLastQuestion = currentIndex === questionCount - 1;

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (viewMode !== "review" || !hasAnswered || !nextButtonRef.current) {
      return;
    }
    nextButtonRef.current.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
    nextButtonRef.current.focus({ preventScroll: true });
  }, [viewMode, hasAnswered, currentIndex]);

  function selectAnswer(answerId: AnswerId) {
    if (!currentQuestion || hasAnswered) return;

    const isCorrect = answerId === currentQuestion.correctAnswerId;

    setAnswers((current) => [
      ...current,
      {
        questionId: currentQuestion.id,
        selectedAnswerId: answerId,
        correctAnswerId: currentQuestion.correctAnswerId,
        isCorrect,
      },
    ]);

    recordMistakeReviewAnswer({
      questionId: currentQuestion.id,
      selectedAnswerId: answerId,
      correctAnswerId: currentQuestion.correctAnswerId,
    });
    recordPracticeDay();

    const pendingCountAfter = countPendingMistakes(getProgressSnapshot());
    trackMistakesReviewAnswered({
      questionId: currentQuestion.id,
      topicId: currentQuestion.topic,
      wasCorrect: isCorrect,
      pendingCountAfter,
    });
  }

  function finishReview() {
    const corrected = answers.filter((a) => a.isCorrect).length;
    const stillPending = countPendingMistakes(getProgressSnapshot());

    if (!reviewCompletedTrackedRef.current) {
      reviewCompletedTrackedRef.current = true;
      trackMistakesReviewCompleted({
        reviewed: answers.length,
        corrected,
        stillPending,
      });
    }

    setViewMode("review_summary");
  }

  function goNext() {
    if (!hasAnswered) return;

    if (isLastQuestion) {
      finishReview();
      return;
    }

    setCurrentIndex((index) => index + 1);
  }

  function handleCtaClick(cta: MistakesCta) {
    trackMistakesCtaClicked({
      cta,
      pendingCount: countPendingMistakes(getProgressSnapshot()),
    });
  }

  function handleRetryPending() {
    startReview();
  }

  function handleResetProgress() {
    const confirmed = window.confirm(
      "¿Seguro que quieres borrar tus fallos guardados?",
    );
    if (!confirmed) return;

    trackMistakesCleared({
      pendingCountBefore: countPendingMistakes(progress),
      resolvedCountBefore: countResolvedMistakes(progress),
    });

    resetProgress();
    fetchStartedRef.current = false;
    setFetchedQuestions(null);
    setReviewQuestions([]);
    setAnswers([]);
    setCurrentIndex(0);
    setViewMode("dashboard");
  }

  const isLoadingQuestions =
    hydrated &&
    summary.pendingCount > 0 &&
    fetchedQuestions === null &&
    !loadError;

  if (!hydrated || isLoadingQuestions) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-4 pb-12 pt-4`}>
          <p className="text-sm text-muted-foreground">
            {hydrated ? "Cargando tus fallos..." : "Cargando repaso…"}
          </p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-4 pb-12 pt-4`}>
          <p className="text-sm text-muted-foreground">
            No hemos podido cargar tus fallos. Inténtalo de nuevo.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className={`${primaryButtonBaseClass} w-full sm:w-auto`}
          >
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  if (viewMode === "review_summary") {
    const corrected = answers.filter((a) => a.isCorrect).length;
    const stillPending = countPendingMistakes(progress);

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <MistakesReviewSummary
            corrected={corrected}
            stillPending={stillPending}
            onCtaClick={handleCtaClick}
            onRetryPending={handleRetryPending}
          />
          <InternalLinksSection
            {...MISTAKES_BOTTOM_LINKS}
            sourcePage="/mistakes"
            position="mistakes_bottom"
          />
        </div>
      </main>
    );
  }

  if (viewMode === "review" && currentQuestion) {
    const correctAnswerText = getAnswerText(
      currentQuestion,
      currentQuestion.correctAnswerId,
    );
    const stats = progress[currentQuestion.id];

    return (
      <main className="flex flex-1 flex-col">
        <div
          className={`${containerClass} flex flex-col gap-4 pb-12 pt-4 sm:gap-6`}
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <div className="flex flex-col">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Repaso de fallos
                </span>
                <span className="text-base font-semibold text-foreground">
                  Pregunta {currentIndex + 1} de {questionCount}
                </span>
              </div>
            </div>
          </div>

          {stats && stats.timesWrong >= 2 ? (
            <div className="flex flex-col gap-2 rounded-2xl border border-danger/30 bg-danger-soft px-5 py-4 text-sm text-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-1">
              <span>
                <span className="font-heading font-bold text-danger">
                  Fallada {stats.timesWrong}
                </span>{" "}
                {stats.timesWrong === 1 ? "vez" : "veces"}
              </span>
            </div>
          ) : null}

          <article className="mx-auto flex w-full max-w-3xl flex-col gap-4 rounded-card border border-border bg-surface shadow-card p-4 sm:gap-5 sm:p-6 lg:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span className="font-medium">Pregunta {currentIndex + 1}</span>
              <span>{getTopicLabel(currentQuestion.topic)}</span>
            </div>

            <p className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
              {currentQuestion.question}
            </p>

            <ul className="flex flex-col gap-3" role="list">
              {currentQuestion.answers.map((answer) => {
                const isSelected =
                  currentAnswer?.selectedAnswerId === answer.id;
                const isCorrectAnswer =
                  answer.id === currentQuestion.correctAnswerId;

                let stateClass = answerOptionDefaultClass;
                let badgeClass = answerOptionDefaultBadgeClass;

                if (hasAnswered) {
                  if (isSelected && currentAnswer?.isCorrect) {
                    stateClass = answerOptionCorrectClass;
                    badgeClass = answerOptionCorrectBadgeClass;
                  } else if (isSelected && !currentAnswer?.isCorrect) {
                    stateClass = answerOptionWrongClass;
                    badgeClass = answerOptionWrongBadgeClass;
                  } else if (isCorrectAnswer) {
                    stateClass = answerOptionCorrectRevealClass;
                    badgeClass = answerOptionCorrectBadgeClass;
                  } else {
                    stateClass = answerOptionDimmedClass;
                    badgeClass = answerOptionDefaultBadgeClass;
                  }
                }

                return (
                  <li key={answer.id}>
                    <button
                      type="button"
                      onClick={() => selectAnswer(answer.id)}
                      disabled={hasAnswered}
                      aria-pressed={isSelected}
                      className={`flex min-h-11 w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-base transition-colors disabled:cursor-default sm:gap-4 sm:py-4 ${stateClass}`}
                    >
                      <span className={badgeClass}>{answer.id}</span>
                      <span className="pt-1 leading-relaxed text-foreground">
                        {answer.text}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {hasAnswered && currentAnswer ? (
              <div
                aria-live="polite"
                className={`flex flex-col gap-3 rounded-xl p-4 ${
                  currentAnswer.isCorrect ? "bg-success-soft" : "bg-danger-soft"
                }`}
              >
                <p
                  className={`font-heading text-lg font-semibold ${
                    currentAnswer.isCorrect ? "text-success" : "text-danger"
                  }`}
                >
                  {currentAnswer.isCorrect ? "Correcto." : "Incorrecto."}
                </p>
                {!currentAnswer.isCorrect ? (
                  <p className="text-sm leading-relaxed text-foreground">
                    <span className="font-semibold">
                      La respuesta correcta es:{" "}
                    </span>
                    {correctAnswerText}
                  </p>
                ) : null}
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Explicación
                  </p>
                  <p className="text-sm leading-relaxed text-foreground">
                    {currentQuestion.explanation}
                  </p>
                </div>
                <QuestionTrustPanel
                  questionId={currentQuestion.id}
                  topic={currentQuestion.topic}
                  sourceType={currentQuestion.sourceType}
                  source={currentQuestion.source}
                />
              </div>
            ) : null}

            <div className="mt-4 flex sm:justify-end">
              <button
                ref={nextButtonRef}
                type="button"
                onClick={goNext}
                disabled={!hasAnswered}
                className={`${primaryButtonBaseClass} w-full cursor-pointer sm:w-auto`}
              >
                {isLastQuestion ? "Ver resultado" : "Siguiente pregunta"}
              </button>
            </div>
          </article>
        </div>
      </main>
    );
  }

  if (!summary.hasAnyMistakes) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repaso de fallos
            </h1>
            <p className="text-sm text-muted-foreground">
              Guarda las preguntas que fallas y repásalas hasta corregirlas.
            </p>
          </header>

          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
            <span
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-warning-soft text-foreground"
              aria-hidden
            >
              <IconRefresh className="h-6 w-6" />
            </span>
            <p className="font-heading text-2xl font-extrabold text-foreground">
              Todavía no hay fallos guardados.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Practica algunas preguntas y guardaremos aquí las que falles para
              repasarlas después.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/practice"
                onClick={() => handleCtaClick("practice")}
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Practicar preguntas
              </Link>
              <Link
                href="/test"
                onClick={() => handleCtaClick("exam")}
                className={secondaryLinkClass}
              >
                Hacer simulacro
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (summary.pendingCount === 0) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repaso de fallos
            </h1>
            <p className="text-sm text-muted-foreground">
              Guarda las preguntas que fallas y repásalas hasta corregirlas.
            </p>
          </header>

          <MistakesSummary
            pendingCount={0}
            topicCount={0}
            resolvedCount={summary.resolvedCount}
          />

          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
            <p className="font-heading text-xl font-semibold text-foreground">
              No tienes fallos pendientes.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Buen momento para probar un simulacro completo.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/test"
                onClick={() => handleCtaClick("exam")}
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Hacer simulacro
              </Link>
              <Link
                href="/practice"
                onClick={() => handleCtaClick("practice")}
                className={secondaryLinkClass}
              >
                Practicar preguntas
              </Link>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetProgress}
            className="inline-flex min-h-11 w-fit cursor-pointer items-center self-start rounded-full border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger"
          >
            Borrar progreso
          </button>
        </div>
      </main>
    );
  }

  const topWeakTopic = weakTopics[0];

  return (
    <main className="flex flex-1 flex-col">
      <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
        <header className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Repaso de fallos
          </h1>
          <p className="text-sm text-muted-foreground">
            Tus fallos guardados te muestran qué temas conviene reforzar antes
            del simulacro.
          </p>
        </header>

        <MistakesSummary
          pendingCount={summaryWithTopics.pendingCount}
          topicCount={summaryWithTopics.topicCount}
          resolvedCount={summaryWithTopics.resolvedCount}
          repeatedCount={summaryWithTopics.repeatedCount}
        />

        <section className="flex flex-col gap-3 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Temas a repasar
          </h2>
          {weakTopics.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              No tienes fallos pendientes.
            </p>
          ) : (
            <ul className="flex flex-col gap-2" role="list">
              {weakTopics.map((topic) => (
                <li
                  key={topic.topicId}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-background px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-foreground">
                      {topic.label}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {topic.pendingCount}{" "}
                      {topic.pendingCount === 1 ? "fallo" : "fallos"}
                    </span>
                  </div>
                  <Link
                    href={`/temas/${topic.topicId}`}
                    onClick={() => handleCtaClick("topic_practice")}
                    className={`${secondaryControlClass} w-full sm:w-auto`}
                  >
                    Repasar tema
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5 shadow-card sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Cola de repaso
          </h2>
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => startReview("start_review")}
              className={`${primaryButtonBaseClass} w-full`}
            >
              Empezar repaso
            </button>
            {topWeakTopic ? (
              <Link
                href={`/temas/${topWeakTopic.topicId}`}
                onClick={() => handleCtaClick("topic_practice")}
                className={`${secondaryControlClass} w-full`}
              >
                Practicar tema débil
              </Link>
            ) : null}
            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger sm:w-auto sm:self-start"
            >
              Borrar progreso
            </button>
          </div>
        </section>

        <InternalLinksSection
          {...MISTAKES_BOTTOM_LINKS}
          sourcePage="/mistakes"
          position="mistakes_bottom"
        />
      </div>
    </main>
  );
}
