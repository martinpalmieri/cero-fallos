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
  "mx-auto flex w-full max-w-6xl min-h-0 flex-1 flex-col px-3 sm:px-6 lg:px-8";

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
      <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          className={`${shellClass} grid min-h-[calc(100svh-5.5rem)] max-h-[calc(100svh-5.5rem)] grid-rows-[auto_minmax(0,1fr)_minmax(0,auto)] gap-2 py-2 sm:gap-3 sm:py-3`}
        >
          <header className="shrink-0">
            <h1 className="font-serif text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {passedRoute ? "Ruta completada" : "Ruta terminada"}
            </h1>
          </header>

          <div className="flex min-h-0 flex-col gap-2 overflow-hidden sm:gap-3">
            <div className="h-[36svh] min-h-[200px] max-h-[280px] shrink-0 sm:h-[min(42svh,420px)] sm:max-h-[420px]">
              <DrivingScene
                progress={100}
                state="success"
                wrongCount={wrongCountFinal}
                questionIndex={questionCount}
                questionTotal={questionCount}
              />
            </div>

            <section className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-sm border-2 border-border bg-surface px-3 py-3 shadow-[3px_3px_0_0_var(--foreground)] sm:px-4 sm:py-4">
              <p className="text-sm font-medium leading-snug text-foreground sm:text-base">
                {passedRoute
                  ? "Buena ruta. Has llegado con menos de 3 fallos."
                  : "Has llegado, pero conviene repasar antes de hacer un simulacro."}
              </p>
              <p className="font-serif text-lg font-semibold text-foreground">
                {correctCount} correctas de {questionCount}
              </p>
              <p className="text-sm text-muted-foreground">
                {wrongCountFinal}{" "}
                {wrongCountFinal === 1 ? "fallo" : "fallos"}
              </p>

              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-sm border-2 border-foreground bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[3px_3px_0_0_var(--foreground)] hover:opacity-90"
                >
                  Jugar otra vez
                </button>
                <Link
                  href="/mistakes"
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted/50"
                >
                  Repasar fallos
                </Link>
                <Link
                  href="/test"
                  className="inline-flex min-h-11 items-center justify-center rounded-sm border-2 border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-[2px_2px_0_0_var(--foreground)] hover:bg-muted/50"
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
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div
        className={`${shellClass} grid min-h-[calc(100svh-5.5rem)] max-h-[calc(100svh-5.5rem)] grid-rows-[auto_minmax(0,1fr)_minmax(0,auto)] gap-2 py-2 sm:gap-3 sm:py-3`}
      >
        {/* Top bar */}
        <header className="shrink-0 space-y-0.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-xs font-semibold text-foreground sm:text-sm">
            <h1 className="font-serif text-lg font-semibold tracking-tight sm:text-xl">
              Ruta de autoescuela
            </h1>
            <span className="text-muted-foreground">
              Pregunta {currentIndex + 1}/{questionCount} · Fallos{" "}
              {wrongCount}/3
            </span>
          </div>
          <p className="text-[11px] leading-snug text-muted-foreground sm:text-xs">
            Responde preguntas del teórico para avanzar. Si fallas, el
            instructor detiene el coche y te explica la respuesta correcta.
          </p>
        </header>

        {/* Game shell: scene + question panel */}
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden sm:grid sm:grid-rows-[minmax(0,1.1fr)_minmax(0,1fr)] sm:gap-2">
          <div className="relative h-[36svh] min-h-[220px] max-h-[320px] shrink-0 sm:h-full sm:min-h-[200px] sm:max-h-none">
            <DrivingScene
              progress={progress}
              state={sceneState}
              wrongCount={wrongCount}
              questionIndex={currentIndex + 1}
              questionTotal={questionCount}
              dialogue={dialogue}
            />
            {showNextButton ? (
              <div className="absolute bottom-2 right-2 z-40 sm:bottom-3 sm:right-3">
                <button
                  ref={nextButtonRef}
                  type="button"
                  onClick={goNext}
                  className="min-h-9 cursor-pointer rounded-sm border-2 border-foreground bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-[2px_2px_0_0_#102819] hover:opacity-90 sm:min-h-10 sm:px-4 sm:text-sm"
                >
                  {status === "feedback"
                    ? "Entendido, seguimos"
                    : isLastQuestion
                      ? "Ver resultado"
                      : "Siguiente"}
                </button>
              </div>
            ) : null}
          </div>

          <section
            className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-sm border-2 border-border bg-surface px-3 py-3 shadow-[3px_3px_0_0_var(--foreground)] sm:grid sm:grid-cols-1 sm:gap-2.5 sm:px-4 sm:py-3.5 lg:grid-cols-[1fr_minmax(200px,42%)] lg:items-start"
            aria-labelledby="question-heading"
          >
            <div className="flex min-h-0 flex-col gap-1.5 sm:gap-2">
              <div className="flex flex-col gap-0.5 text-[11px] text-muted-foreground sm:text-xs">
                <span id="question-heading" className="font-semibold">
                  Pregunta {currentIndex + 1} de {questionCount}
                </span>
                <span>{getTopicLabel(currentQuestion.topic)}</span>
              </div>

              <p className="text-sm font-medium leading-snug text-foreground sm:text-base">
                {currentQuestion.question}
              </p>
            </div>

            <div className="flex min-h-0 flex-col gap-2">
              <ul className="flex flex-col gap-1.5" role="list">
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
                        "cursor-default border-success bg-success/10 ring-1 ring-success/50";
                      badgeClass = "bg-success text-white";
                    } else if (isSelected && !lastAnswerCorrect) {
                      stateClass =
                        "cursor-default border-danger bg-danger/10 ring-1 ring-danger/50";
                      badgeClass = "bg-danger text-white";
                    } else if (isCorrectAnswer && !lastAnswerCorrect) {
                      stateClass =
                        "cursor-default border-success bg-success/10";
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
                        className={`flex min-h-11 w-full items-start gap-2 rounded-sm border-2 px-2.5 py-2 text-left text-xs transition-colors disabled:cursor-default sm:gap-3 sm:px-3 sm:text-sm ${stateClass}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-foreground/20 text-xs font-bold sm:h-8 sm:w-8 ${badgeClass}`}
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
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
