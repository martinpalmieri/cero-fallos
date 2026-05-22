"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyResultButton } from "@/components/CopyResultButton";
import { QuestionProgressIndicators } from "@/components/QuestionProgressIndicators";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  trackPracticeAnswered,
  trackPracticeCompleted,
  trackPracticeStarted,
} from "@/lib/analytics/events";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { siteConfig } from "@/lib/site";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type AnswerId = "A" | "B" | "C";

type PracticeAnswer = {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
  isCorrect: boolean;
};

type PracticeStatus = "in_progress" | "finished";

type PracticeClientProps = {
  questions: readonly Question[];
};

function getAnswerText(question: Question, answerId: AnswerId): string {
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
}

export function PracticeClient({ questions }: PracticeClientProps) {
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<PracticeAnswer[]>([]);
  const [status, setStatus] = useState<PracticeStatus>("in_progress");

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const questionTopRef = useRef<HTMLDivElement | null>(null);
  const previousIndexRef = useRef(currentIndex);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  useEffect(() => {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackPracticeStarted({ total: questionCount });
  }, [questionCount]);

  const answerByQuestionId = useMemo(() => {
    const map = new Map<string, PracticeAnswer>();
    for (const answer of answers) {
      map.set(answer.questionId, answer);
    }
    return map;
  }, [answers]);

  const currentQuestion = questions[currentIndex];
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
  }, [hasAnswered]);

  useEffect(() => {
    const previousIndex = previousIndexRef.current;
    previousIndexRef.current = currentIndex;

    if (currentIndex <= previousIndex || hasAnswered) return;

    questionTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [currentIndex, hasAnswered]);

  useEffect(() => {
    if (status !== "finished" || completedTrackedRef.current) return;

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correctCount / questionCount) * 100);

    completedTrackedRef.current = true;
    trackPracticeCompleted({
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      percentage,
    });
  }, [status, answers, questionCount]);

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

    trackPracticeAnswered({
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

  if (status === "finished") {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correctCount / questionCount) * 100);
    const mistakes = answers.filter((a) => !a.isCorrect);
    const questionById = new Map(questions.map((q) => [q.id, q]));
    const passed = percentage >= 80;
    const shareText = `He practicado el teórico en Cero Fallos: ${correctCount}/${questionCount} correctas.\n${siteConfig.url}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Sesión terminada
            </h1>
            <p className="text-sm text-muted-foreground">
              Repasa los errores antes de la próxima sesión.
            </p>
          </header>

          <div
            className={`rounded-2xl border px-6 py-8 text-center ${
              passed
                ? "border-success/30 bg-success/10"
                : "border-danger/30 bg-danger/10"
            }`}
          >
            <p
              className={`font-serif text-3xl font-semibold ${
                passed ? "text-success" : "text-danger"
              }`}
            >
              {correctCount}/{questionCount} correctas
            </p>
            <p className="mt-3 text-lg font-medium text-foreground">
              {wrongCount} {wrongCount === 1 ? "error" : "errores"} · {percentage}%
            </p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {passed
                ? "Buen ritmo. Ya puedes probar un simulacro completo."
                : "Conviene seguir practicando antes de hacer un simulacro completo."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:w-auto"
            >
              Practicar otra vez
            </button>
            <Link
              href="/test"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground hover:bg-muted/50 sm:w-auto"
            >
              Hacer simulacro
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground hover:bg-muted/50 sm:w-auto"
            >
              Ver mi preparación
            </Link>
            <CopyResultButton text={shareText} context="practice" />
          </div>

          <section className="flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Errores para repasar
            </h2>
            {mistakes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No has tenido errores en esta sesión.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {mistakes.map((mistake) => {
                  const question = questionById.get(mistake.questionId);
                  if (!question) return null;
                  return (
                    <li
                      key={question.id}
                      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6"
                    >
                      <p className="text-xs text-muted-foreground">
                        {getTopicLabel(question.topic)}
                      </p>
                      <p className="font-medium leading-relaxed text-foreground">
                        {question.question}
                      </p>
                      <div className="flex flex-col gap-2 text-sm">
                        <p className="rounded-xl border border-danger/30 bg-danger/5 px-4 py-3">
                          <span className="font-semibold text-danger">
                            Tu respuesta:{" "}
                          </span>
                          {getAnswerText(question, mistake.selectedAnswerId)}
                        </p>
                        <p className="rounded-xl border border-success/30 bg-success/5 px-4 py-3">
                          <span className="font-semibold text-success">
                            Respuesta correcta:{" "}
                          </span>
                          {getAnswerText(question, mistake.correctAnswerId)}
                        </p>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {question.explanation}
                      </p>
                      <QuestionTrustPanel
                        questionId={question.id}
                        topic={question.topic}
                        sourceType={question.sourceType}
                        source={question.source}
                      />
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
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

  const showIntroCopy = currentIndex === 0 && !hasAnswered;

  return (
    <main className="flex flex-1 flex-col">
      <div
        className={`${containerClass} flex flex-col gap-4 pb-12 pt-4 sm:gap-6`}
      >
        <div ref={questionTopRef} className="flex flex-col gap-3 scroll-mt-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="flex min-w-0 flex-col">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Práctica rápida
              </span>
              <span className="text-sm font-semibold text-foreground sm:text-base">
                Pregunta {currentIndex + 1} de {questionCount}
              </span>
            </div>
            <QuestionProgressIndicators
              total={questionCount}
              currentIndex={currentIndex}
              getStatus={(index) => {
                const answer = answers.find(
                  (a) => a.questionId === questions[index]?.id,
                );
                if (!answer) return "pending";
                return answer.isCorrect ? "correct" : "wrong";
              }}
            />
          </div>
          {showIntroCopy ? (
            <p className="hidden text-sm text-muted-foreground sm:block">
              Responde y revisa la explicación al instante.
            </p>
          ) : null}
        </div>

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

