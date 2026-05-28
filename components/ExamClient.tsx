"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ShareResultCard } from "@/components/ShareResultCard";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  answerOptionDefaultBadgeClass,
  answerOptionDefaultClass,
  answerOptionSelectedBadgeClass,
  answerOptionSelectedClass,
} from "@/lib/ui/answerOptionStyles";
import {
  outlineButtonClass,
  primaryButtonBaseClass,
} from "@/lib/ui/buttonClasses";
import {
  trackExamAnswered,
  trackExamCompleted,
  trackExamStarted,
} from "@/lib/analytics/events";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { TEST_FINISH_LINKS, TEST_PREP_LINKS } from "@/lib/seo/internalLinks";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { shareUrls } from "@/lib/share/shareUrls";

const EXAM_TIME_SECONDS = 30 * 60;
const MAX_ERRORS = 3;
const ANSWER_TRANSITION_MS = 500;

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type AnswerMap = Record<string, "A" | "B" | "C">;
type ExamStatus = "in_progress" | "finished";

type ExamClientProps = {
  questions: readonly Question[];
};

type ExamResult = {
  question: Question;
  selectedAnswerId: "A" | "B" | "C" | undefined;
  correctAnswerId: "A" | "B" | "C";
  isCorrect: boolean;
};

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
}

function getAnswerText(
  question: Question,
  answerId: "A" | "B" | "C" | undefined,
): string {
  if (!answerId) return "Sin responder";
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
}

export function ExamClient({ questions }: ExamClientProps) {
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_TIME_SECONDS);
  const [status, setStatus] = useState<ExamStatus>("in_progress");
  const [secondsUsed, setSecondsUsed] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  const secondsLeftRef = useRef(secondsLeft);
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const recordedRef = useRef(false);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  useEffect(() => {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackExamStarted({ total: questionCount });
  }, [questionCount]);

  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  useEffect(() => {
    return () => {
      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
      }
    };
  }, []);

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = currentQuestion
    ? answers[currentQuestion.id]
    : undefined;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questionCount - answeredCount;
  const allAnswered = unansweredCount === 0;

  const finishExam = useCallback(
    (force = false) => {
      if (status === "finished") return;

      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }
      setIsAnswering(false);

      if (!force && unansweredCount > 0) {
        const confirmed = window.confirm(
          `Te quedan ${unansweredCount} preguntas sin responder. ¿Quieres terminar el simulacro de todas formas?`,
        );
        if (!confirmed) return;
      }

      setSecondsUsed(EXAM_TIME_SECONDS - secondsLeftRef.current);
      setStatus("finished");
    },
    [status, unansweredCount],
  );

  useEffect(() => {
    if (status !== "finished") return;
    if (recordedRef.current) return;

    recordedRef.current = true;
    for (const question of questions) {
      const selected = answers[question.id];
      if (!selected) continue;
      recordAnswer({
        questionId: question.id,
        selectedAnswerId: selected,
        correctAnswerId: question.correctAnswerId,
      });
    }
  }, [status, questions, answers]);

  useEffect(() => {
    if (status !== "in_progress") return;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(intervalId);
          setSecondsUsed(EXAM_TIME_SECONDS);
          setStatus("finished");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [status]);

  const results = useMemo((): ExamResult[] => {
    if (status !== "finished") return [];
    return questions.map((question) => ({
      question,
      selectedAnswerId: answers[question.id],
      correctAnswerId: question.correctAnswerId,
      isCorrect: answers[question.id] === question.correctAnswerId,
    }));
  }, [status, questions, answers]);

  const correctCount = results.filter((r) => r.isCorrect).length;
  const wrongCount = questionCount - correctCount;
  const passed = wrongCount <= MAX_ERRORS;
  const errors = results.filter((r) => !r.isCorrect);

  useEffect(() => {
    if (status !== "finished" || secondsUsed === null || completedTrackedRef.current) {
      return;
    }

    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correctCount / questionCount) * 100);

    completedTrackedRef.current = true;
    trackExamCompleted({
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      unanswered: unansweredCount,
      percentage,
      passed,
    });
  }, [
    status,
    secondsUsed,
    questionCount,
    correctCount,
    wrongCount,
    unansweredCount,
    passed,
  ]);

  function selectAnswer(questionId: string, answerId: "A" | "B" | "C") {
    if (isAnswering || status !== "in_progress") return;

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    setAnswers((prev) => ({ ...prev, [questionId]: answerId }));
    setIsAnswering(true);
    recordPracticeDay();

    const questionIndex = questions.findIndex((q) => q.id === questionId);
    const question = questions[questionIndex];
    if (question) {
      trackExamAnswered({
        questionId: question.id,
        topic: question.topic,
        index: questionIndex,
        total: questionCount,
      });
    }
    const isLastQuestion = questionIndex === questionCount - 1;

    transitionTimeoutRef.current = setTimeout(() => {
      transitionTimeoutRef.current = null;
      setIsAnswering(false);

      if (!isLastQuestion && questionIndex !== -1) {
        setCurrentIndex(questionIndex + 1);
      }
    }, ANSWER_TRANSITION_MS);
  }

  if (!currentQuestion) {
    return null;
  }

  if (status === "finished" && secondsUsed !== null) {
    const shareText = passed
      ? `He hecho un simulacro del permiso B en Cero Fallos: ${correctCount}/${questionCount} correctas.\nPractica gratis en ${shareUrls.test}`
      : `Estoy practicando el teórico del permiso B en Cero Fallos. Tiene simulacros, fallos y explicaciones.\n${shareUrls.test}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Resultado del simulacro
            </h1>
            <p className="text-sm text-muted-foreground">
              Tiempo usado: {formatTime(secondsUsed)}
            </p>
          </header>

          <ShareResultCard
            title="Resultado del simulacro"
            statusLabel={passed ? "Aprobado" : "Simulacro terminado"}
            scoreLabel={`${correctCount}/${questionCount} correctas`}
            description={
              passed
                ? "Has terminado un simulacro tipo DGT del permiso B."
                : "Te conviene repasar los fallos antes de volver a intentarlo."
            }
            hint={
              passed
                ? "Buen resultado. Para ir con margen, intenta aprobar varios simulacros seguidos con 0-2 fallos."
                : undefined
            }
            tone={passed ? "success" : "warning"}
            shareText={shareText}
            shareUrl={shareUrls.test}
            source="exam"
            target="exam"
            analytics={{
              correct: correctCount,
              total: questionCount,
              wrong: wrongCount,
              passed,
            }}
            referralLine="Si te sirve, pásaselo a alguien que también esté con el permiso B."
            primaryAction={
              passed
                ? { label: "Hacer otro simulacro", href: "/test" }
                : { label: "Repasar fallos", href: "/mistakes" }
            }
            secondaryAction={
              passed
                ? errors.length > 0
                  ? { label: "Repasar fallos", href: "/mistakes" }
                  : { label: "Ver mi preparación", href: "/" }
                : { label: "Hacer otro simulacro", href: "/test" }
            }
          />

          {JUGAR_PUBLIC_LINKS ? (
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
              <p className="text-sm leading-relaxed text-muted-foreground">
                ¿Quieres practicar de otra forma? Prueba la{" "}
                <Link
                  href="/jugar"
                  className="font-semibold text-foreground underline decoration-primary underline-offset-4"
                >
                  ruta de autoescuela
                </Link>
                .
              </p>
            </div>
          ) : null}

          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Errores para repasar
            </h2>
            {errors.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No has tenido errores en este simulacro.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {errors.map((result) => (
                  <li
                    key={result.question.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6"
                  >
                    <p className="text-xs text-muted-foreground">
                      {getTopicLabel(result.question.topic)}
                    </p>
                    <p className="font-medium leading-relaxed text-foreground">
                      {result.question.question}
                    </p>
                    <div className="flex flex-col gap-2 text-sm">
                      <p className="rounded-xl border border-danger bg-danger-soft px-4 py-3">
                        <span className="font-semibold text-danger">
                          Tu respuesta:{" "}
                        </span>
                        {getAnswerText(
                          result.question,
                          result.selectedAnswerId,
                        )}
                      </p>
                      <p className="rounded-xl border border-success bg-success-soft px-4 py-3">
                        <span className="font-semibold text-success">
                          Respuesta correcta:{" "}
                        </span>
                        {getAnswerText(
                          result.question,
                          result.correctAnswerId,
                        )}
                      </p>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {result.question.explanation}
                    </p>
                    <QuestionTrustPanel
                      questionId={result.question.id}
                      topic={result.question.topic}
                      sourceType={result.question.sourceType}
                      source={result.question.source}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <InternalLinksSection
            {...TEST_FINISH_LINKS}
            sourcePage="/test"
            position="next_step_after_finish"
          />
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <div className={`${containerClass} flex flex-col gap-4 pb-12 pt-4 sm:gap-6 lg:gap-8`}>
        <header className="flex flex-col gap-0.5 sm:gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            Simulacro DGT
          </h1>
          <p className="hidden text-sm text-muted-foreground sm:block">
            {questionCount} preguntas · 30 minutos · máximo 3 fallos
          </p>
        </header>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-strong px-3 py-2.5 text-white sm:rounded-2xl sm:px-6 sm:py-3">
          <div className="flex flex-col gap-0.5 text-sm font-semibold sm:flex-row sm:items-center sm:gap-3">
            <span>
              Pregunta {currentIndex + 1}/{questionCount}
            </span>
            <span className="text-xs font-medium text-white/80 sm:text-sm sm:text-white">
              Respondidas {answeredCount}/{questionCount}
            </span>
          </div>
          <span
            className={`rounded-lg px-2.5 py-1 font-mono text-sm font-semibold tabular-nums sm:px-3 ${
              secondsLeft <= 60
                ? "bg-danger/25 text-white"
                : secondsLeft <= 300
                  ? "bg-primary/30 text-white"
                  : "bg-white/15 text-white"
            }`}
            aria-live="polite"
            aria-atomic="true"
          >
            {formatTime(secondsLeft)}
          </span>
        </div>

        <article className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:gap-5 sm:p-6 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Pregunta {currentIndex + 1}</span>
            <span>{getTopicLabel(currentQuestion.topic)}</span>
          </div>

          <p className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
            {currentQuestion.question}
          </p>

          <ul
            className="flex flex-col gap-3"
            role="list"
            aria-busy={isAnswering}
          >
            {currentQuestion.answers.map((answer) => {
              const isSelected = selectedAnswer === answer.id;
              const isConfirming = isAnswering && isSelected;
              const isDimmed = isAnswering && !isSelected;
              return (
                <li key={answer.id}>
                  <button
                    type="button"
                    onClick={() =>
                      selectAnswer(currentQuestion.id, answer.id)
                    }
                    disabled={isAnswering}
                    aria-pressed={isSelected}
                    className={`flex min-h-11 w-full items-start gap-3 px-4 py-3.5 text-left text-base ease-out disabled:cursor-default sm:gap-4 sm:py-4 ${
                      isConfirming
                        ? `scale-[1.02] shadow-sm transition-all duration-500 ${answerOptionSelectedClass}`
                        : isSelected
                          ? `transition-all duration-300 ${answerOptionSelectedClass}`
                          : isDimmed
                            ? "scale-[0.99] cursor-pointer rounded-2xl border border-border bg-surface opacity-40 transition-all duration-500"
                            : `${answerOptionDefaultClass} transition-all duration-300`
                    }`}
                  >
                    <span
                      className={`transition-all duration-500 ${
                        isConfirming
                          ? `scale-110 ${answerOptionSelectedBadgeClass}`
                          : isSelected
                            ? answerOptionSelectedBadgeClass
                            : answerOptionDefaultBadgeClass
                      }`}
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
        </article>

        <p className="hidden rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm leading-relaxed text-muted-foreground sm:block">
          Durante el simulacro no verás si acertaste o fallaste. Al terminar
          podrás repasar tus errores.
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:mt-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0 || isAnswering}
              className={outlineButtonClass}
            >
              Anterior
            </button>
            <button
              type="button"
              onClick={() => finishExam()}
              disabled={isAnswering || !allAnswered}
              className={`${primaryButtonBaseClass} w-full cursor-pointer px-5 sm:ml-auto sm:w-auto`}
            >
              Terminar simulacro
            </button>
          </div>
          {!allAnswered ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              Responde las {questionCount} preguntas para terminar el simulacro.
            </p>
          ) : null}
        </div>

        <InternalLinksSection
          {...TEST_PREP_LINKS}
          sourcePage="/test"
          position="prep_before_test"
        />
      </div>
    </main>
  );
}
