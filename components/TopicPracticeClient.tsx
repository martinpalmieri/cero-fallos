"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyResultButton } from "@/components/CopyResultButton";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  trackTopicPracticeAnswered,
  trackTopicPracticeCompleted,
  trackTopicPracticeStarted,
} from "@/lib/analytics/events";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { siteConfig } from "@/lib/site";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type AnswerId = "A" | "B" | "C";

type TopicAnswer = {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
  isCorrect: boolean;
};

type TopicStatus = "in_progress" | "finished";

type TopicPracticeClientProps = {
  topic: string;
  topicLabel: string;
  questions: readonly Question[];
};

function getAnswerText(question: Question, answerId: AnswerId): string {
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
}

export function TopicPracticeClient({
  topic,
  topicLabel,
  questions,
}: TopicPracticeClientProps) {
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<TopicAnswer[]>([]);
  const [status, setStatus] = useState<TopicStatus>("in_progress");

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  useEffect(() => {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackTopicPracticeStarted({ topic, total: questionCount });
  }, [topic, questionCount]);

  const answerByQuestionId = useMemo(() => {
    const map = new Map<string, TopicAnswer>();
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
  }, [hasAnswered, currentIndex]);

  useEffect(() => {
    if (status !== "finished" || completedTrackedRef.current) return;

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correctCount / questionCount) * 100);

    completedTrackedRef.current = true;
    trackTopicPracticeCompleted({
      topic,
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      percentage,
    });
  }, [status, answers, questionCount, topic]);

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

    trackTopicPracticeAnswered({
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
    const shareText = `He practicado ${topicLabel} para el teórico en Cero Fallos: ${correctCount}/${questionCount} correctas.\n${siteConfig.url}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
          <header className="flex flex-col gap-1">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Tema repasado
            </h1>
            <p className="text-sm text-muted-foreground">
              {topicLabel} · revisa los errores y vuelve a practicar.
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
                ? "Buen dominio del tema. Prueba con otro o pasa al simulacro."
                : "Conviene seguir repasando este tema antes del simulacro."}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Practicar este tema otra vez
            </button>
            <Link
              href="/temas"
              className="inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
            >
              Elegir otro tema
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
            <CopyResultButton text={shareText} context="topic" />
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
                        {topicLabel}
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
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Practicar: {topicLabel}
              </span>
              <span className="text-base font-semibold text-foreground">
                Pregunta {currentIndex + 1} de {questionCount}
              </span>
            </div>
            <ProgressDots
              questions={questions}
              answers={answers}
              currentIndex={currentIndex}
            />
          </div>
          {showIntroCopy ? (
            <p className="text-sm text-muted-foreground">
              Preguntas centradas en este tema, con explicación inmediata.
            </p>
          ) : null}
        </div>

        <article className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span className="font-medium">Pregunta {currentIndex + 1}</span>
            <span>{topicLabel}</span>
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
                    className={`flex w-full items-start gap-4 rounded-xl border px-4 py-4 text-left text-base transition-colors disabled:cursor-default ${stateClass}`}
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

          <div className="flex justify-end">
            <button
              ref={nextButtonRef}
              type="button"
              onClick={goNext}
              disabled={!hasAnswered}
              className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isLastQuestion ? "Ver resultado" : "Siguiente pregunta"}
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}

type ProgressDotsProps = {
  questions: readonly Question[];
  answers: readonly TopicAnswer[];
  currentIndex: number;
};

function ProgressDots({
  questions,
  answers,
  currentIndex,
}: ProgressDotsProps) {
  const answerByQuestionId = new Map(
    answers.map((a) => [a.questionId, a] as const),
  );

  return (
    <ol
      className="flex flex-wrap items-center gap-2"
      aria-label="Progreso de la sesión"
    >
      {questions.map((question, index) => {
        const answer = answerByQuestionId.get(question.id);
        const isCurrent = index === currentIndex;

        let stateClass = "border-border bg-background text-muted-foreground";
        let label = "Pendiente";

        if (answer?.isCorrect) {
          stateClass = "border-success/40 bg-success/15 text-success";
          label = "Correcta";
        } else if (answer && !answer.isCorrect) {
          stateClass = "border-danger/40 bg-danger/15 text-danger";
          label = "Incorrecta";
        }

        if (isCurrent) {
          stateClass = `${stateClass} ring-2 ring-foreground/40`;
          label = `${label} · actual`;
        }

        return (
          <li key={question.id}>
            <span
              aria-label={`Pregunta ${index + 1}: ${label}`}
              className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${stateClass}`}
            >
              {index + 1}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
