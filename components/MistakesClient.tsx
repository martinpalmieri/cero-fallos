"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CopyResultButton } from "@/components/CopyResultButton";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  trackMistakesAnswered,
  trackMistakesCompleted,
  trackMistakesStarted,
} from "@/lib/analytics/events";
import {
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
import { siteConfig } from "@/lib/site";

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

type MistakesClientProps = {
  questions: readonly Question[];
};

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

export function MistakesClient({ questions }: MistakesClientProps) {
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

  const [sessionList, setSessionList] = useState<readonly Question[] | null>(
    null,
  );
  // Take a one-time snapshot of the mistake list once we have access to
  // localStorage. After that, answering a question must not reshuffle the
  // session list mid-flight.
  if (hydrated && sessionList === null) {
    setSessionList(buildMistakeList(questions, progress));
  }

  const mistakeQuestions = sessionList ?? [];
  const questionCount = mistakeQuestions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<MistakeAnswer[]>([]);
  const [status, setStatus] = useState<MistakeStatus>("in_progress");

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  useEffect(() => {
    if (!hydrated || sessionList === null || startedTrackedRef.current) return;
    if (sessionList.length === 0) return;

    startedTrackedRef.current = true;
    trackMistakesStarted({ total: sessionList.length });
  }, [hydrated, sessionList]);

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
    setSessionList([]);
    setAnswers([]);
    setCurrentIndex(0);
    setStatus("in_progress");
  }

  if (!hydrated) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-4 pb-12 pt-4`}>
          <p className="text-sm text-muted-foreground">Cargando repaso…</p>
        </div>
      </main>
    );
  }

  if (questionCount === 0) {
    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repasar fallos
            </h1>
            <p className="text-sm text-muted-foreground">
              Vuelve sobre las preguntas que más te cuestan.
            </p>
          </header>

          <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <p className="font-serif text-2xl font-semibold text-foreground">
              Todavía no hay fallos para repasar.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Practica algunas preguntas o completa un simulacro para empezar a
              generar tu lista de repaso.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/practice"
                className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Practicar preguntas
              </Link>
              <Link
                href="/test"
                className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
              >
                Hacer simulacro
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (status === "finished") {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const allCorrect = correctCount === questionCount && questionCount > 0;
    const shareText = `He repasado mis fallos del teórico en Cero Fallos: ${correctCount}/${questionCount} correctas.\n${siteConfig.url}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Repaso terminado
            </h1>
          </header>

          <div
            className={`rounded-2xl border px-6 py-8 text-center ${
              allCorrect
                ? "border-success/30 bg-success/10"
                : "border-danger/30 bg-danger/10"
            }`}
          >
            <p
              className={`font-serif text-3xl font-semibold ${
                allCorrect ? "text-success" : "text-danger"
              }`}
            >
              {correctCount}/{questionCount} correctas
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {allCorrect
                ? "Buen repaso. Estas preguntas ya están menos peligrosas."
                : "Todavía hay preguntas para seguir repasando."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Repasar otra vez
            </button>
            <Link
              href="/practice"
              className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
            >
              Practicar preguntas
            </Link>
            <Link
              href="/test"
              className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
            >
              Hacer simulacro
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
            >
              Ver mi preparación
            </Link>
            <CopyResultButton text={shareText} context="mistakes" />
          </div>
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
          <div className="flex flex-col gap-1 rounded-xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-foreground sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6 sm:gap-y-2">
            <span>
              <span className="font-semibold text-danger">
                Fallada {stats.timesWrong}
              </span>{" "}
              {stats.timesWrong === 1 ? "vez" : "veces"}
            </span>
            <span>
              <span className="font-semibold text-success">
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

        <article className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:gap-5 sm:p-6 lg:p-8">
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

              let stateClass =
                "cursor-pointer border-border bg-background hover:bg-muted/30";
              let badgeClass = "bg-muted text-foreground";

              if (hasAnswered) {
                if (isSelected && currentAnswer?.isCorrect) {
                  stateClass =
                    "cursor-default border-success bg-success/10 ring-2 ring-success/40";
                  badgeClass = "bg-success text-white";
                } else if (isSelected && !currentAnswer?.isCorrect) {
                  stateClass =
                    "cursor-default border-danger bg-danger/10 ring-2 ring-danger/40";
                  badgeClass = "bg-danger text-white";
                } else if (isCorrectAnswer) {
                  stateClass =
                    "cursor-default border-success bg-success/10";
                  badgeClass = "bg-success text-white";
                } else {
                  stateClass =
                    "cursor-default border-border bg-background opacity-60";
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
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${badgeClass}`}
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
                currentAnswer.isCorrect ? "bg-success/10" : "bg-danger/10"
              }`}
            >
              <p
                className={`font-serif text-lg font-semibold ${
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
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              {isLastQuestion ? "Ver resultado" : "Siguiente pregunta"}
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}
