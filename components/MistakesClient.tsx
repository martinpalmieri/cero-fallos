"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { ShareResultCard } from "@/components/ShareResultCard";
import { InternalLinksSection } from "@/components/InternalLinksSection";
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
import { primaryButtonBaseClass, secondaryLinkClass } from "@/lib/ui/buttonClasses";
import { IconRefresh } from "@/lib/ui/icons";
import {
  trackMistakesAnswered,
  trackMistakesCompleted,
  trackMistakesStarted,
} from "@/lib/analytics/events";
import {
  getFailedQuestionIds,
  getProgressServerSnapshot,
  getProgressSnapshot,
  recordAnswer,
  resetProgress,
  subscribeProgress,
  type QuestionProgress,
  type QuestionProgressMap,
} from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { MISTAKES_BOTTOM_LINKS } from "@/lib/seo/internalLinks";
import { shareUrls } from "@/lib/share/shareUrls";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type AnswerId = "A" | "B" | "C";

type MistakeAnswer = {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
  isCorrect: boolean;
};

type MistakeStatus = "in_progress" | "finished";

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

function buildMistakeList(
  questions: readonly Question[],
  progress: QuestionProgressMap,
): Question[] {
  const questionById = new Map(questions.map((q) => [q.id, q] as const));

  const rows: { question: Question; entry: QuestionProgress }[] = [];
  for (const entry of Object.values(progress)) {
    if (entry.timesWrong <= 0) continue;
    const question = questionById.get(entry.questionId);
    if (!question) continue;
    rows.push({ question, entry });
  }

  rows.sort((a, b) => {
    if (b.entry.timesWrong !== a.entry.timesWrong) {
      return b.entry.timesWrong - a.entry.timesWrong;
    }
    return (
      new Date(a.entry.lastAnsweredAt).getTime() -
      new Date(b.entry.lastAnsweredAt).getTime()
    );
  });

  return rows.map((row) => row.question);
}

export function MistakesClient() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );

  // `useSyncExternalStore` with a static client/server pair gives us a
  // hydration-safe boolean: it is `false` on the server and during the
  // initial client render, then flips to `true` after hydration.
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    getTrue,
    getFalse,
  );

  const initialSnapshot = useMemo(() => {
    if (!hydrated) {
      return null;
    }

    const progressSnapshot = getProgressSnapshot();
    return {
      progress: progressSnapshot,
      failedIds: getFailedQuestionIds(progressSnapshot),
    };
  }, [hydrated]);

  const [fetchedQuestions, setFetchedQuestions] = useState<Question[] | null>(
    null,
  );
  const [loadError, setLoadError] = useState(false);
  const [sessionOverride, setSessionOverride] = useState<
    readonly Question[] | null
  >(null);
  const fetchStartedRef = useRef(false);

  useEffect(() => {
    if (
      !initialSnapshot ||
      initialSnapshot.failedIds.length === 0 ||
      fetchStartedRef.current
    ) {
      return;
    }

    fetchStartedRef.current = true;

    let cancelled = false;

    fetchQuestionsByIds(initialSnapshot.failedIds)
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
  }, [initialSnapshot]);

  const sessionList = useMemo(() => {
    if (!initialSnapshot) {
      return null;
    }

    if (initialSnapshot.failedIds.length === 0) {
      return [];
    }

    if (fetchedQuestions === null) {
      return null;
    }

    return buildMistakeList(fetchedQuestions, initialSnapshot.progress);
  }, [initialSnapshot, fetchedQuestions]);

  const mistakeQuestions = sessionOverride ?? sessionList ?? [];
  const questionCount = mistakeQuestions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<MistakeAnswer[]>([]);
  const [status, setStatus] = useState<MistakeStatus>("in_progress");

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  useEffect(() => {
    if (sessionList === null || startedTrackedRef.current) return;
    if (sessionList.length === 0) return;

    startedTrackedRef.current = true;
    trackMistakesStarted({ total: sessionList.length });
  }, [sessionList]);

  useEffect(() => {
    if (status !== "finished" || completedTrackedRef.current) return;

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correctCount / questionCount) * 100);

    completedTrackedRef.current = true;
    trackMistakesCompleted({
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      percentage,
    });
  }, [status, answers, questionCount]);

  const currentQuestion = mistakeQuestions[currentIndex];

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

  useEffect(() => {
    if (!hasAnswered || !nextButtonRef.current) return;
    nextButtonRef.current.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
    nextButtonRef.current.focus({ preventScroll: true });
  }, [hasAnswered, currentIndex]);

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

    trackMistakesAnswered({
      questionId: currentQuestion.id,
      topic: currentQuestion.topic,
      isCorrect,
      index: currentIndex,
      total: questionCount,
    });

    recordAnswer({
      questionId: currentQuestion.id,
      selectedAnswerId: answerId,
      correctAnswerId: currentQuestion.correctAnswerId,
    });
    recordPracticeDay();
  }

  function goNext() {
    if (!hasAnswered) return;

    if (isLastQuestion) {
      setStatus("finished");
      return;
    }

    setCurrentIndex((index) => index + 1);
  }

  function handleResetProgress() {
    const confirmed = window.confirm(
      "¿Borrar todo el progreso local? Esta acción no se puede deshacer.",
    );
    if (!confirmed) return;

    resetProgress();
    setSessionOverride([]);
    setAnswers([]);
    setCurrentIndex(0);
    setStatus("in_progress");
  }

  if (!hydrated || (sessionList === null && !loadError)) {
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

  if (questionCount === 0) {
    const emptyShareText = `Estoy usando Cero Fallos para practicar el teórico del permiso B. Tiene tests, fallos y explicaciones.\n${shareUrls.mistakes}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repasar fallos
            </h1>
            <p className="text-sm text-muted-foreground">
              Vuelve sobre las preguntas que más te cuestan.
            </p>
          </header>

          <div className="flex flex-col gap-4 rounded-card border border-border bg-surface shadow-card p-6 sm:p-8">
            <span
              className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-warning-soft text-foreground"
              aria-hidden
            >
              <IconRefresh className="h-6 w-6" />
            </span>
            <p className="font-heading text-2xl font-extrabold text-foreground">
              Todavía no hay fallos para repasar.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Practica algunas preguntas o completa un simulacro para empezar a
              generar tu lista de repaso.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/practice" className={`${primaryButtonBaseClass} w-full sm:w-auto`}>
                Practicar preguntas
              </Link>
              <Link href="/test" className={secondaryLinkClass}>
                Hacer simulacro
              </Link>
            </div>
          </div>

          <ShareResultCard
            title="Fallos repasados"
            description="Ya no tienes fallos pendientes en este navegador."
            shareText={emptyShareText}
            shareUrl={shareUrls.mistakes}
            source="mistakes"
            target="practice"
            referralLine="¿Conoces a alguien que también esté preparando el teórico? Pásale Cero Fallos."
            primaryAction={{ label: "Practicar preguntas", href: "/practice" }}
            secondaryAction={{ label: "Hacer simulacro", href: "/test" }}
          />
        </div>
      </main>
    );
  }

  if (status === "finished") {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const allCorrect = correctCount === questionCount && questionCount > 0;
    const shareText = `Estoy usando Cero Fallos para practicar el teórico del permiso B. Tiene tests, fallos y explicaciones.\n${shareUrls.mistakes}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repaso terminado
            </h1>
          </header>

          {allCorrect ? (
            <ShareResultCard
              title="Fallos repasados"
              scoreLabel={`${correctCount}/${questionCount} correctas`}
              description="Ya no tienes fallos pendientes en este navegador."
              hint="Buen repaso. Estas preguntas ya están menos peligrosas."
              tone="success"
              shareText={shareText}
              shareUrl={shareUrls.mistakes}
              source="mistakes"
              target="practice"
              analytics={{
                correct: correctCount,
                total: questionCount,
                wrong: wrongCount,
                passed: true,
              }}
              referralLine="¿Conoces a alguien que también esté preparando el teórico? Pásale Cero Fallos."
              primaryAction={{ label: "Practicar preguntas", href: "/practice" }}
              secondaryAction={{ label: "Hacer simulacro", href: "/test" }}
            />
          ) : (
            <div
              className={`rounded-2xl border px-6 py-8 text-center border-danger bg-danger-soft`}
            >
              <p className="font-heading text-3xl font-semibold text-danger">
                {correctCount}/{questionCount} correctas
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Todavía hay preguntas para seguir repasando.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              Repasar otra vez
            </button>
            {!allCorrect ? (
              <>
                <Link href="/practice" className={secondaryLinkClass}>
                  Practicar preguntas
                </Link>
                <Link href="/test" className={secondaryLinkClass}>
                  Hacer simulacro
                </Link>
              </>
            ) : null}
            <Link href="/" className={secondaryLinkClass}>
              Ver mi preparación
            </Link>
          </div>

          <InternalLinksSection
            {...MISTAKES_BOTTOM_LINKS}
            sourcePage="/mistakes"
            position="mistakes_bottom"
          />
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return null;
  }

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
                Repasar fallos
              </span>
              <span className="text-base font-semibold text-foreground">
                Pregunta {currentIndex + 1} de {questionCount}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex min-h-11 w-fit cursor-pointer items-center self-start rounded-full border border-border bg-background px-4 text-xs font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger"
            >
              Borrar progreso local
            </button>
          </div>
          {currentIndex === 0 && !hasAnswered ? (
            <p className="text-sm text-muted-foreground">
              Vuelve sobre las preguntas que más te cuestan.
            </p>
          ) : null}
        </div>

        {stats ? (
          <div className="flex flex-col gap-2 rounded-2xl border border-danger/30 bg-danger-soft px-5 py-4 text-sm text-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-1">
            <span>
              <span className="font-heading font-bold text-danger">
                Fallada {stats.timesWrong}
              </span>{" "}
              {stats.timesWrong === 1 ? "vez" : "veces"}
            </span>
            <span>
              <span className="font-heading font-bold text-success">
                Acertada {stats.timesCorrect}
              </span>{" "}
              {stats.timesCorrect === 1 ? "vez" : "veces"}
            </span>
            <span className="text-muted-foreground">
              Último intento:{" "}
              {new Date(stats.lastAnsweredAt).toLocaleDateString("es-ES")}
            </span>
          </div>
        ) : null}

        <article className="flex flex-col gap-4 rounded-card border border-border bg-surface shadow-card p-4 sm:gap-5 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Pregunta {currentIndex + 1}</span>
            <span>{getTopicLabel(currentQuestion.topic)}</span>
          </div>

          <p className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
            {currentQuestion.question}
          </p>

          <ul className="flex flex-col gap-3" role="list">
            {currentQuestion.answers.map((answer) => {
              const isSelected = currentAnswer?.selectedAnswerId === answer.id;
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
                    <span
                      className={badgeClass}
                    >
                      {answer.id}
                    </span>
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

        <InternalLinksSection
          {...MISTAKES_BOTTOM_LINKS}
          sourcePage="/mistakes"
          position="mistakes_bottom"
        />
      </div>
    </main>
  );
}
