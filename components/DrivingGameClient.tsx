"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ShareResultCard } from "@/components/ShareResultCard";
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
import { shareUrls } from "@/lib/share/shareUrls";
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

const shellClass =
  "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 px-4 py-4 sm:gap-5 sm:px-6 sm:py-6 lg:px-8";

const sceneClass =
  "aspect-[2/1] w-full max-h-[140px] min-h-0 sm:aspect-[5/3] sm:max-h-[min(36svh,260px)] sm:min-h-[180px]";

type GameStatus = "playing" | "correct" | "feedback" | "finished";

type DrivingGameClientProps = {
  questions: readonly Question[];
};

function StatChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1.5 font-heading text-sm font-bold text-foreground">
      {children}
    </span>
  );
}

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
    const shareText = `Completé una ruta de autoescuela en Cero Fallos: ${correctCount}/${questionCount} correctas.\nPractica el teórico en ${shareUrls.game}`;

    return (
      <main className="flex flex-1 flex-col">
        <div className={`${shellClass} gap-4 pb-8`}>
          <header className="space-y-2">
            <h1 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {passedRoute ? "Ruta completada" : "Ruta terminada"}
            </h1>
          </header>

          <div className="rounded-card border border-border bg-surface p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="font-heading text-sm font-bold text-foreground">
                Ruta
              </span>
              <span className="font-heading text-sm font-bold tabular-nums text-foreground">
                100%
              </span>
            </div>
            <div
              className="mb-3 h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={100}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progreso de la ruta"
            >
              <div className="h-full w-full rounded-full bg-primary" />
            </div>
            <div className={sceneClass}>
              <DrivingScene progress={100} state="success" />
            </div>
          </div>

          <ShareResultCard
            title={passedRoute ? "Ruta completada" : "Ruta terminada"}
            scoreLabel={`${correctCount}/${questionCount} correctas`}
            description={
              passedRoute
                ? "Has completado una ruta de autoescuela en Cero Fallos."
                : "Hay que repasar antes de salir a carretera."
            }
            hint={
              passedRoute
                ? "Buena ruta. Has llegado con menos de 3 fallos."
                : `Has llegado con ${wrongCountFinal} ${wrongCountFinal === 1 ? "fallo" : "fallos"}. Conviene repasar antes del simulacro.`
            }
            tone={passedRoute ? "success" : "warning"}
            shareText={shareText}
            shareUrl={shareUrls.game}
            source="game"
            target="game"
            analytics={{
              correct: correctCount,
              total: questionCount,
              wrong: wrongCountFinal,
              passed: passedRoute,
            }}
            primaryAction={{ label: "Jugar otra vez", href: "/jugar" }}
            secondaryAction={{ label: "Hacer simulacro", href: "/test" }}
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              Jugar otra vez
            </button>
            <Link href="/mistakes" className={secondaryLinkClass}>
              Repasar fallos
            </Link>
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
    <main className="flex flex-1 flex-col">
      <div className={`${shellClass} pb-8`}>
        <header className="space-y-3">
          <div className="space-y-1">
            <h1 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Ruta de autoescuela
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:max-w-xl">
              Responde preguntas del teórico para avanzar. Si fallas, el
              instructor te corrige antes de seguir.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatChip>
              Pregunta {currentIndex + 1}/{questionCount}
            </StatChip>
            <StatChip>Fallos {wrongCount}/3</StatChip>
            <StatChip>Ruta {progress}%</StatChip>
          </div>
        </header>

        <div className="rounded-card border border-border bg-surface p-3 shadow-card sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="font-heading text-sm font-bold text-foreground">
              Ruta
            </span>
            <span className="font-heading text-sm font-bold tabular-nums text-foreground">
              {progress}%
            </span>
          </div>
          <div
            className="mb-3 h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progreso de la ruta"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={sceneClass}>
            <DrivingScene
              progress={progress}
              state={sceneState}
              dialogue={dialogue}
            />
          </div>
        </div>

        <section
          className="flex flex-col gap-4 rounded-card border border-border bg-surface p-4 shadow-card sm:gap-5 sm:p-6"
          aria-labelledby="question-heading"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span
              id="question-heading"
              className="font-heading font-bold text-foreground"
            >
              Pregunta {currentIndex + 1}
            </span>
            <span>{getTopicLabel(currentQuestion.topic)}</span>
          </div>

          <p className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
            {currentQuestion.question}
          </p>

          <ul className="flex flex-col gap-3" role="list">
            {currentQuestion.answers.map((answer) => {
              const isSelected = selectedAnswerId === answer.id;
              const isCorrectAnswer =
                answer.id === currentQuestion.correctAnswerId;
              const hasAnswered = selectedAnswerId !== null;

              let stateClass = answerOptionDefaultClass;
              let badgeClass = answerOptionDefaultBadgeClass;

              if (hasAnswered) {
                if (isSelected && lastAnswerCorrect) {
                  stateClass = answerOptionCorrectClass;
                  badgeClass = answerOptionCorrectBadgeClass;
                } else if (isSelected && !lastAnswerCorrect) {
                  stateClass = answerOptionWrongClass;
                  badgeClass = answerOptionWrongBadgeClass;
                } else if (isCorrectAnswer && !lastAnswerCorrect) {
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
                    disabled={!canAnswer}
                    aria-pressed={isSelected}
                    className={`flex min-h-11 w-full items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-base transition-colors disabled:cursor-default sm:gap-4 sm:py-4 ${stateClass}`}
                  >
                    <span className={badgeClass}>{answer.id}</span>
                    <span className="min-w-0 flex-1 pt-0.5 leading-relaxed text-foreground">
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
              className={`${primaryButtonBaseClass} mt-2 w-full`}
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
