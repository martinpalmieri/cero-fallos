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
import { AnswerList, AnswerOption } from "@/components/quiz/AnswerOption";
import { FeedbackPanel } from "@/components/quiz/FeedbackPanel";
import {
  QuizPage,
  SessionChrome,
  SessionProgressBar,
} from "@/components/quiz/SessionChrome";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";
import { IconRefresh } from "@/lib/ui/icons";
import { cardClass } from "@/lib/ui/layout";
import {
  trackMistakesCtaClicked,
  trackMistakesCleared,
  trackMistakesOpened,
  trackMistakesReviewAnswered,
  trackMistakesReviewCompleted,
  trackMistakesReviewStarted,
  type MistakesCta,
} from "@/lib/analytics/events";
import { resolveEntryPoint, setPendingEntry } from "@/lib/analytics/entryContext";
import type { EntryPoint } from "@/lib/analytics/registry";
import { StudyAttempt } from "@/lib/analytics/studyAttempt";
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
import { answerLabelAt, formatAttemptAnswer, orderAttemptAnswers } from "@/lib/questions/createExam";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { MISTAKES_BOTTOM_LINKS } from "@/lib/seo/internalLinks";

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
  const attemptRef = useRef<StudyAttempt | null>(null);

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
    (cta?: MistakesCta, entryPoint?: EntryPoint) => {
      if (!fetchedQuestions || pendingIds.length === 0) return;

      const queue = buildReviewQuestions(fetchedQuestions, progress);
      if (queue.length === 0) return;

      if (cta) {
        trackMistakesCtaClicked({
          cta,
          pendingCount: summary.pendingCount,
        });
      }

      // Every review run is a new attempt.
      const attempt = new StudyAttempt({
        studyMode: "mistakes",
        entryPoint: entryPoint ?? resolveEntryPoint(window.location.pathname),
        total: queue.length,
      });
      attemptRef.current = attempt;
      attempt.open();
      trackMistakesReviewStarted({
        pendingCount: queue.length,
        topicCount: summaryWithTopics.topicCount,
        ...attempt.context,
      });

      reviewCompletedTrackedRef.current = false;
      setReviewQuestions(orderAttemptAnswers(queue, crypto.randomUUID()));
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
    const attempt = attemptRef.current;
    if (attempt) {
      attempt.activate(currentQuestion.id);
      attempt.finalizeAnswer({
        questionId: currentQuestion.id,
        topic: currentQuestion.topic,
        questionIndex: currentIndex,
        isCorrect,
      });
    }
    trackMistakesReviewAnswered({
      questionId: currentQuestion.id,
      topicId: currentQuestion.topic,
      wasCorrect: isCorrect,
      pendingCountAfter,
      ...attempt?.context,
    });
  }

  function finishReview() {
    const corrected = answers.filter((a) => a.isCorrect).length;
    const stillPending = countPendingMistakes(getProgressSnapshot());

    if (!reviewCompletedTrackedRef.current) {
      reviewCompletedTrackedRef.current = true;
      const attempt = attemptRef.current;
      attempt?.complete({
        answeredCount: answers.length,
        correctCount: corrected,
        finishReason: "submitted",
      });
      trackMistakesReviewCompleted({
        reviewed: answers.length,
        corrected,
        stillPending,
        ...attempt?.context,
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

  function handleCtaClick(cta: MistakesCta, href?: string) {
    trackMistakesCtaClicked({
      cta,
      pendingCount: countPendingMistakes(getProgressSnapshot()),
    });
    if (href && viewMode === "review_summary") setPendingEntry("summary", href);
  }

  function handleRetryPending() {
    startReview(undefined, "summary");
  }

  function handleResetProgress() {
    const confirmed = window.confirm(
      "¿Eliminar el progreso de las preguntas en este dispositivo? Se borrarán tus aciertos y fallos, incluidos los que ya has corregido.",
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
      <QuizPage>
        <p className="text-sm text-muted-foreground">
          {hydrated ? "Cargando tus fallos…" : "Cargando repaso…"}
        </p>
      </QuizPage>
    );
  }

  if (loadError) {
    return (
      <QuizPage>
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
      </QuizPage>
    );
  }

  if (viewMode === "review_summary") {
    const corrected = answers.filter((a) => a.isCorrect).length;
    const stillPending = countPendingMistakes(progress);

    return (
      <QuizPage>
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
      </QuizPage>
    );
  }

  if (viewMode === "review" && currentQuestion) {
    const correctAnswerText = formatAttemptAnswer(
      currentQuestion,
      currentQuestion.correctAnswerId,
    );
    const stats = progress[currentQuestion.id];
    const topicName = getTopicLabel(currentQuestion.topic);

    return (
      <QuizPage>
        <SessionChrome
          modeLabel="Repaso de fallos"
          title={`Pregunta ${currentIndex + 1} / ${questionCount}`}
          meta={topicName}
          progress={
            <SessionProgressBar
              value={answers.length}
              max={questionCount}
              label={`Respondidas ${answers.length} de ${questionCount}`}
            />
          }
        />

        {stats && stats.timesWrong >= 2 ? (
          <p className="rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-foreground">
            <span className="font-heading font-bold text-danger">
              Fallada {stats.timesWrong}
            </span>{" "}
            {stats.timesWrong === 1 ? "vez" : "veces"} · conviene dominarla
          </p>
        ) : null}

        <article className={`flex flex-col gap-5 p-4 sm:gap-6 sm:p-7 ${cardClass}`}>
          <p className="text-sm font-medium text-muted-foreground">
            Pregunta {currentIndex + 1} · {topicName}
          </p>

          <h1 className="font-heading text-xl font-extrabold leading-snug tracking-tight text-foreground sm:text-2xl">
            {currentQuestion.question}
          </h1>

          <AnswerList>
            {currentQuestion.answers.map((answer, position) => {
              const isSelected = currentAnswer?.selectedAnswerId === answer.id;
              const isCorrectAnswer =
                answer.id === currentQuestion.correctAnswerId;

              let state:
                | "default"
                | "correct"
                | "wrong"
                | "correct_reveal"
                | "dimmed" = "default";
              let statusLabel: string | undefined;

              if (hasAnswered) {
                if (isSelected && currentAnswer?.isCorrect) {
                  state = "correct";
                  statusLabel = "Correcta";
                } else if (isSelected && !currentAnswer?.isCorrect) {
                  state = "wrong";
                  statusLabel = "Tu respuesta";
                } else if (isCorrectAnswer) {
                  state = "correct_reveal";
                  statusLabel = "Respuesta correcta";
                } else {
                  state = "dimmed";
                }
              }

              return (
                <li key={answer.id}>
                  <AnswerOption
                    id={`mistake-answer-${answer.id}`}
                    label={answerLabelAt(position)}
                    text={answer.text}
                    state={state}
                    disabled={hasAnswered}
                    statusLabel={statusLabel}
                    onClick={() => selectAnswer(answer.id)}
                  />
                </li>
              );
            })}
          </AnswerList>

          {hasAnswered && currentAnswer ? (
            <FeedbackPanel
              isCorrect={currentAnswer.isCorrect}
              correctAnswerText={
                currentAnswer.isCorrect ? undefined : correctAnswerText
              }
              explanation={currentQuestion.explanation}
              trust={
                <QuestionTrustPanel
                  questionId={currentQuestion.id}
                  topic={currentQuestion.topic}
                  sourceType={currentQuestion.sourceType}
                  source={currentQuestion.source}
                />
              }
            />
          ) : null}

          <div className="flex border-t border-border pt-4 sm:justify-end">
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
      </QuizPage>
    );
  }

  if (!summary.hasAnyMistakes) {
    return (
      <QuizPage>
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Repaso de fallos
          </h1>
          <p className="text-base text-muted-foreground">
            Aquí se guardan las preguntas que fallas para que puedas repasarlas.
          </p>
        </header>

        <div className={`flex flex-col gap-4 p-6 sm:p-8 ${cardClass}`}>
          <span
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-primary-soft text-foreground"
            aria-hidden
          >
            <IconRefresh className="h-6 w-6" />
          </span>
          <p className="font-heading text-2xl font-extrabold text-foreground">
            No tienes fallos pendientes.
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
              Seguir practicando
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
      </QuizPage>
    );
  }

  if (summary.pendingCount === 0) {
    return (
      <QuizPage>
        <header className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Repaso de fallos
          </h1>
          <p className="text-base text-muted-foreground">
            Has corregido lo que tenías pendiente.
          </p>
        </header>

        <MistakesSummary
          pendingCount={0}
          topicCount={0}
          resolvedCount={summary.resolvedCount}
        />

        <div className={`flex flex-col gap-4 p-6 sm:p-8 ${cardClass}`}>
          <p className="font-heading text-xl font-extrabold text-foreground">
            No tienes fallos pendientes.
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Si quieres practicar con tiempo limitado, haz un simulacro completo.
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
              Seguir practicando
            </Link>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetProgress}
          className="inline-flex min-h-11 w-fit cursor-pointer items-center self-start rounded-control border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger"
        >
          Eliminar progreso de preguntas
        </button>
      </QuizPage>
    );
  }

  const topWeakTopic = weakTopics[0];

  return (
    <QuizPage>
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {summaryWithTopics.pendingCount}{" "}
          {summaryWithTopics.pendingCount === 1
            ? "pregunta para repasar"
            : "preguntas para repasar"}
        </h1>
        <p className="text-base text-muted-foreground">
          Estas son las cosas que necesitas corregir antes del examen.
        </p>
      </header>

      <MistakesSummary
        pendingCount={summaryWithTopics.pendingCount}
        topicCount={summaryWithTopics.topicCount}
        resolvedCount={summaryWithTopics.resolvedCount}
        repeatedCount={summaryWithTopics.repeatedCount}
      />

      <div className={`flex flex-col gap-4 p-5 sm:p-6 ${cardClass}`}>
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
            Practicar {topWeakTopic.label}
          </Link>
        ) : null}
      </div>

      <section className={`flex flex-col gap-3 p-5 sm:p-6 ${cardClass}`}>
        <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Por tema
        </h2>
        {weakTopics.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            No tienes fallos pendientes.
          </p>
        ) : (
          <ul className="flex flex-col gap-2" role="list">
            {weakTopics.map((topic) => (
              <li key={topic.topicId}>
                <Link
                  href={`/temas/${topic.topicId}`}
                  onClick={() => handleCtaClick("topic_practice")}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-control border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground"
                >
                  <span className="inline-flex items-center gap-2">
                    <span
                      aria-hidden
                      className="h-2 w-2 shrink-0 rounded-full bg-primary"
                    />
                    {topic.label}
                  </span>
                  <span className="shrink-0 text-muted-foreground">
                    {topic.pendingCount}{" "}
                    {topic.pendingCount === 1 ? "fallo" : "fallos"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        onClick={handleResetProgress}
        className="inline-flex min-h-11 w-fit cursor-pointer items-center self-start rounded-control border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger"
      >
        Eliminar progreso de preguntas
      </button>

      <InternalLinksSection
        {...MISTAKES_BOTTOM_LINKS}
        sourcePage="/mistakes"
        position="mistakes_bottom"
      />
    </QuizPage>
  );
}
