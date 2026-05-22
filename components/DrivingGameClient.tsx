"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyResultButton } from "@/components/CopyResultButton";
import { DrivingScene, type DrivingDialogue } from "@/components/DrivingScene";
import {
  trackDrivingGameAnswered,
  trackDrivingGameCompleted,
  trackDrivingGameStarted,
} from "@/lib/analytics/events";
import { recordAnswer, type AnswerId } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { siteConfig } from "@/lib/site";

const shellClass =
  "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2 px-4 py-2 sm:gap-4 sm:px-6 sm:py-4 lg:px-8";

const sceneClass =
  "aspect-[2/1] w-full max-h-[168px] min-h-0 sm:aspect-[5/3] sm:max-h-[min(40svh,300px)] sm:min-h-[200px]";

type GameStatus = "playing" | "correct" | "feedback" | "finished";

type DrivingGameClientProps = {
  questions: readonly Question[];
};

function getAnswerText(question: Question, answerId: AnswerId): string {
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
}

function getSceneState(status: GameStatus): "driving" | "stopped" | "success" {
  if (status === "feedback") return "stopped";
  if (status === "finished") return "success";
  return "driving";
}

const CORRECT_PHRASES = [
  "Muy bien. Seguimos.",
  "Bien hecho. Seguimos.",
] as const;

function getPlayingDialogue(
  status: GameStatus,
  question: Question,
  questionIndex: number,
): DrivingDialogue | null {
  if (status === "playing") return null;

  if (status === "correct") {
    return {
      tone: "positive",
      speaker: "instructor",
      text: CORRECT_PHRASES[questionIndex % CORRECT_PHRASES.length],
    };
  }

  if (status === "feedback") {
    const correctAnswerText = getAnswerText(
      question,
      question.correctAnswerId,
    );
    return {
      tone: "warning",
      speaker: "instructor",
      title: "Instructor",
      correctAnswer: `La correcta es: ${correctAnswerText}`,
      explanation: question.explanation,
    };
  }

  return null;
}

export function DrivingGameClient({ questions }: DrivingGameClientProps) {
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<AnswerId | null>(
    null,
  );
  const [answers, setAnswers] = useState<Record<string, AnswerId>>({});
  const [status, setStatus] = useState<GameStatus>("playing");
  const [lastAnswerCorrect, setLastAnswerCorrect] = useState<boolean | null>(
    null,
  );

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);

  const currentQuestion = questions[currentIndex];
  const isLastQuestion = currentIndex === questionCount - 1;

  const answeredCount = Object.keys(answers).length;
  const progress =
    questionCount === 0
      ? 0
      : Math.round((answeredCount / questionCount) * 100);

  const scoreStats = useMemo(() => {
    let correct = 0;
    for (const question of questions) {
      const selected = answers[question.id];
      if (selected && selected === question.correctAnswerId) {
        correct += 1;
      }
    }
    const wrong = answeredCount - correct;
    const percentage =
      questionCount === 0
        ? 0
        : Math.round((correct / questionCount) * 100);
    return { correct, wrong, percentage };
  }, [answers, questions, answeredCount, questionCount]);

  const canAnswer = status === "playing" && selectedAnswerId === null;
  const sceneState = getSceneState(status);

  useEffect(() => {
    if (startedTrackedRef.current) return;
    startedTrackedRef.current = true;
    trackDrivingGameStarted({ total: questionCount });
  }, [questionCount]);

  useEffect(() => {
    if (status !== "finished" || completedTrackedRef.current) return;
    completedTrackedRef.current = true;
    trackDrivingGameCompleted({
      total: questionCount,
      correct: scoreStats.correct,
      wrong: scoreStats.wrong,
      percentage: scoreStats.percentage,
      passedRoute: scoreStats.wrong < 3,
    });
  }, [status, questionCount, scoreStats]);

  useEffect(() => {
    if (status !== "correct" && status !== "feedback") return;
    nextButtonRef.current?.focus({ preventScroll: true });
  }, [status, currentIndex]);

  function selectAnswer(answerId: AnswerId) {
    if (!currentQuestion || !canAnswer) return;

    const isCorrect = answerId === currentQuestion.correctAnswerId;

    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: answerId }));
    setSelectedAnswerId(answerId);
    setLastAnswerCorrect(isCorrect);

    trackDrivingGameAnswered({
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

    setStatus(isCorrect ? "correct" : "feedback");
  }

  function goNext() {
    if (status !== "correct" && status !== "feedback") return;

    setSelectedAnswerId(null);
    setLastAnswerCorrect(null);

    if (isLastQuestion) {
      setStatus("finished");
      return;
    }

    setStatus("playing");
    setCurrentIndex((i) => i + 1);
  }

  const wrongCount = scoreStats.wrong;
  const passedRoute = wrongCount < 3;

  if (status === "finished") {
    const { correct: correctCount, wrong: wrongCountFinal } = scoreStats;
    const shareText = `He completado una ruta de autoescuela en Cero Fallos: ${correctCount}/${questionCount} correctas.\nPractica el teórico en ${siteConfig.url}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${shellClass} pb-8`}>
          <header>
            <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {passedRoute ? "Ruta completada" : "Ruta terminada"}
            </h1>
          </header>

          <div className={sceneClass}>
            <DrivingScene
              progress={100}
              state="success"
              wrongCount={wrongCountFinal}
              questionIndex={questionCount}
              questionTotal={questionCount}
            />
          </div>

          <section className="flex flex-col gap-3 rounded-sm border-2 border-border bg-surface px-4 py-4 shadow-[3px_3px_0_0_var(--foreground)] sm:px-5">
            <p className="text-sm font-medium leading-snug text-foreground sm:text-base">
              {passedRoute
                ? "Buena ruta. Has llegado con menos de 3 fallos."
                : "Has llegado, pero conviene repasar antes de hacer un simulacro."}
            </p>
            <p className="font-heading text-lg font-semibold text-foreground">
              {correctCount} correctas de {questionCount}
            </p>
            <p className="text-sm text-muted-foreground">
              {wrongCountFinal}{" "}
              {wrongCountFinal === 1 ? "fallo" : "fallos"}
            </p>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-sm border-2 border-foreground bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)] hover:bg-primary-hover sm:w-auto"
              >
                Jugar otra vez
              </button>
              <Link
                href="/mistakes"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-sm border-2 border-border bg-surface px-4 text-sm font-semibold text-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted/50 sm:w-auto"
              >
                Repasar fallos
              </Link>
              <Link
                href="/test"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-sm border-2 border-border bg-surface px-4 text-sm font-semibold text-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted/50 sm:w-auto"
              >
                Hacer simulacro
              </Link>
              <CopyResultButton
                text={shareText}
                context="game"
                variant="arcade"
              />
            </div>
          </section>
        </div>
      </main>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const dialogue = getPlayingDialogue(status, currentQuestion, currentIndex);
  const showNextButton = status === "correct" || status === "feedback";

  return (
    <main className="flex flex-1 flex-col">
      <div className={`${shellClass} pb-8`}>
        <header className="space-y-0.5">
          <h1 className="font-heading text-base font-semibold tracking-tight text-foreground sm:text-xl">
            Ruta de autoescuela
          </h1>
          <p className="text-xs font-medium text-muted-foreground sm:hidden">
            Pregunta {currentIndex + 1}/{questionCount} · Fallos {wrongCount}/3
          </p>
          <p className="hidden text-xs leading-snug text-muted-foreground sm:block sm:text-sm">
            Responde preguntas del teórico para avanzar. Si fallas, el instructor
            detiene el coche y te explica la respuesta correcta.
          </p>
        </header>

        <div className={sceneClass}>
          <DrivingScene
            progress={progress}
            state={sceneState}
            wrongCount={wrongCount}
            questionIndex={currentIndex + 1}
            questionTotal={questionCount}
            dialogue={dialogue}
          />
        </div>

        <section
          className="flex flex-col gap-2 rounded-sm border-2 border-border bg-surface px-3 py-3 shadow-[3px_3px_0_0_var(--foreground)] sm:gap-3 sm:px-5 sm:py-4"
          aria-labelledby="question-heading"
        >
          <p
            id="question-heading"
            className="text-xs text-muted-foreground sm:text-sm"
          >
            <span className="hidden font-semibold text-foreground sm:inline">
              Pregunta {currentIndex + 1} de {questionCount} ·{" "}
            </span>
            {getTopicLabel(currentQuestion.topic)}
          </p>

          <p className="text-sm font-medium leading-snug text-foreground sm:text-base">
            {currentQuestion.question}
          </p>

          <ul className="flex flex-col gap-2" role="list">
            {currentQuestion.answers.map((answer) => {
              const isSelected = selectedAnswerId === answer.id;
              const isCorrectAnswer =
                answer.id === currentQuestion.correctAnswerId;
              const hasAnswered = selectedAnswerId !== null;

              let stateClass =
                "cursor-pointer border-border bg-background hover:bg-muted/30";
              let badgeClass = "bg-muted text-foreground";

              if (hasAnswered) {
                if (isSelected && lastAnswerCorrect) {
                  stateClass =
                    "cursor-default border-success bg-success-soft ring-1 ring-success/50";
                  badgeClass = "bg-success text-white";
                } else if (isSelected && !lastAnswerCorrect) {
                  stateClass =
                    "cursor-default border-danger bg-danger-soft ring-1 ring-danger/50";
                  badgeClass = "bg-danger text-white";
                } else if (isCorrectAnswer && !lastAnswerCorrect) {
                  stateClass =
                    "cursor-default border-success bg-success-soft";
                  badgeClass = "bg-success text-white";
                } else {
                  stateClass =
                    "cursor-default border-border bg-background opacity-55";
                }
              }

              return (
                <li key={answer.id}>
                  <button
                    type="button"
                    onClick={() => selectAnswer(answer.id)}
                    disabled={!canAnswer}
                    aria-pressed={isSelected}
                    className={`flex min-h-11 w-full items-start gap-3 rounded-sm border-2 px-3 py-3 text-left text-sm transition-colors disabled:cursor-default sm:px-3.5 ${stateClass}`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-foreground/20 text-xs font-bold ${badgeClass}`}
                    >
                      {answer.id}
                    </span>
                    <span className="min-w-0 flex-1 pt-0.5 leading-snug text-foreground">
                      {answer.text}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {showNextButton ? (
            <button
              ref={nextButtonRef}
              type="button"
              onClick={goNext}
              className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-sm border-2 border-foreground bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[2px_2px_0_0_#061E33] hover:bg-primary-hover"
            >
              {status === "feedback"
                ? "Entendido, seguimos"
                : isLastQuestion
                  ? "Ver resultado"
                  : "Siguiente"}
            </button>
          ) : null}
        </section>
      </div>
    </main>
  );
}
