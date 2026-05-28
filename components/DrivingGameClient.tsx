"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ShareButton } from "@/components/ShareButton";
import {
  DrivingScene,
  type DriveStatus,
  type InstructorTone,
} from "@/components/DrivingScene";
import {
  trackDrivingGameAnswered,
  trackDrivingGameBestScoreUpdated,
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
import {
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";

type GamePhase =
  | "intro"
  | "driving"
  | "answer_feedback"
  | "won"
  | "lost"
  | "finished";

type AnswerOutcome = "correct" | "wrong" | "timeout" | null;

type DrivingGameClientProps = {
  questions: readonly Question[];
};

const CORRECT_TO_WIN = 10;
const MAX_MISTAKES = 3;
const LOSE_ON_MISTAKE = MAX_MISTAKES + 1;
const QUESTION_TIME_SECONDS = 45;

const GAME_STATS_STORAGE_KEY = "cero-fallos:driving-game-stats:v1";

const CORRECT_PHRASES = [
  "Muy bien. Seguimos.",
  "Correcto. Mantén la atención.",
  "Bien. Seguimos en ruta.",
] as const;

type TimeRemainingBucket = "0" | "1-10" | "11-30" | "31-45";

function getTimeRemainingBucket(seconds: number): TimeRemainingBucket {
  if (seconds <= 0) return "0";
  if (seconds <= 10) return "1-10";
  if (seconds <= 30) return "11-30";
  return "31-45";
}

function getDriveStatus(
  phase: GamePhase,
  lastOutcome: AnswerOutcome,
): DriveStatus {
  if (
    phase === "answer_feedback" &&
    (lastOutcome === "wrong" || lastOutcome === "timeout")
  ) {
    return "stopped";
  }
  if (phase === "won") return "finished";
  if (phase === "lost" || phase === "finished" || phase === "intro") {
    return "stopped";
  }
  return "moving";
}

function getInstructorBubbleMessage(
  phase: GamePhase,
  question: Question | undefined,
  questionIndex: number,
  lastOutcome: AnswerOutcome,
): string | undefined {
  if (phase !== "answer_feedback" || !question) return undefined;

  if (lastOutcome === "correct") {
    return CORRECT_PHRASES[questionIndex % CORRECT_PHRASES.length];
  }
  if (lastOutcome === "wrong") {
    return `Cuidado. La correcta era ${question.correctAnswerId}.`;
  }
  if (lastOutcome === "timeout") {
    return "Se acabó el tiempo.";
  }
  return undefined;
}

function getInstructorTone(lastOutcome: AnswerOutcome): InstructorTone {
  if (lastOutcome === "correct") return "success";
  if (lastOutcome === "wrong" || lastOutcome === "timeout") return "warning";
  return "neutral";
}

// GameTopBar kept from earlier iterations but unused in the arcade UI shell.

function ArcadeHudBar({
  correctCount,
  wrongCount,
  progress,
  timeLeft,
  questionLabel,
  questionCount,
  show,
}: {
  correctCount: number;
  wrongCount: number;
  progress: number;
  timeLeft?: number;
  questionLabel?: number;
  questionCount?: number;
  show: boolean;
}) {
  if (!show) return null;
  const timerUrgent = timeLeft !== undefined && timeLeft <= 10;
  return (
    <div className="arcade-hud" role="status" aria-live="off">
      <div className="arcade-hud-inner">
        <Link href="/" className="arcade-hud-exit" aria-label="Salir al inicio">
          <span aria-hidden="true">←</span>
          <span>Salir</span>
        </Link>

        <div className="arcade-hud-stats-inline" aria-label="Estado de la ruta">
          <div className="arcade-chip arcade-chip--success">
            <span className="arcade-chip-label">Correctas</span>
            <span className="arcade-chip-value tabular-nums">
              {correctCount}/{CORRECT_TO_WIN}
            </span>
          </div>
          <div className="arcade-chip arcade-chip--danger">
            <span className="arcade-chip-label">Fallos</span>
            <span className="arcade-chip-value tabular-nums">
              {wrongCount}/{MAX_MISTAKES}
            </span>
          </div>
          <div className="arcade-chip arcade-chip--info">
            <span className="arcade-chip-label">Ruta</span>
            <span className="arcade-chip-value tabular-nums">{progress}%</span>
          </div>
          <div
            className={`arcade-chip ${timerUrgent ? "arcade-chip--urgent" : "arcade-chip--time"}`}
          >
            <span className="arcade-chip-label">Tiempo</span>
            <span className="arcade-chip-value tabular-nums">
              {timeLeft !== undefined ? `${timeLeft}s` : "—"}
            </span>
          </div>
        </div>

        {questionLabel && questionCount ? (
          <div className="arcade-hud-question tabular-nums">
            <span className="arcade-hud-question-long">Pregunta </span>
            {questionLabel}/{questionCount}
          </div>
        ) : (
          <div className="arcade-hud-question" aria-hidden />
        )}
      </div>
    </div>
  );
}

export function DrivingGameClient({ questions }: DrivingGameClientProps) {
  const questionCount = questions.length;

  // Important: initial state MUST match the server render to avoid
  // hydration mismatches. We read localStorage only after mount.
  const [localStats, setLocalStats] = useState<{
    bestCorrect: number | null;
    lastCorrect: number | null;
  }>({ bestCorrect: null, lastCorrect: null });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(GAME_STATS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!parsed || typeof parsed !== "object") return;
      const best = (parsed as { bestCorrect?: unknown }).bestCorrect;
      const last = (parsed as { lastCorrect?: unknown }).lastCorrect;
      const next = {
        bestCorrect: typeof best === "number" ? best : null,
        lastCorrect: typeof last === "number" ? last : null,
      };
      if (next.bestCorrect !== null || next.lastCorrect !== null) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocalStats(next);
      }
    } catch {
      // ignore localStorage errors
    }
  }, []);

  const [phase, setPhase] = useState<GamePhase>("intro");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<AnswerId | null>(
    null,
  );
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [lastOutcome, setLastOutcome] = useState<AnswerOutcome>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SECONDS);

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const startedTrackedRef = useRef(false);
  const completedTrackedRef = useRef(false);
  const answerLockRef = useRef(false);

  const phaseRef = useRef(phase);
  const currentIndexRef = useRef(currentIndex);
  const correctCountRef = useRef(correctCount);
  const wrongCountRef = useRef(wrongCount);
  const handleTimeoutRef = useRef<() => void>(() => {});

  useEffect(() => {
    phaseRef.current = phase;
    currentIndexRef.current = currentIndex;
    correctCountRef.current = correctCount;
    wrongCountRef.current = wrongCount;
  }, [phase, currentIndex, correctCount, wrongCount]);

  const currentQuestion = questions[currentIndex];
  const progress = Math.min(
    100,
    Math.round((correctCount / CORRECT_TO_WIN) * 100),
  );

  const canAnswer = phase === "driving" && selectedAnswerId === null;
  const isNegativeOutcome =
    lastOutcome === "wrong" || lastOutcome === "timeout";

  function resetGame() {
    // Reset full client state so "play again" works without a remount.
    setPhase("intro");
    setCurrentIndex(0);
    setSelectedAnswerId(null);
    setCorrectCount(0);
    setWrongCount(0);
    setQuestionsAnswered(0);
    setLastOutcome(null);
    setTimeLeft(QUESTION_TIME_SECONDS);
    startedTrackedRef.current = false;
    completedTrackedRef.current = false;
    answerLockRef.current = false;
  }

  useEffect(() => {
    if (phase !== "answer_feedback") return;
    nextButtonRef.current?.focus({ preventScroll: true });
  }, [phase, currentIndex]);

  const handleTimeout = useCallback(() => {
    if (phaseRef.current !== "driving" || answerLockRef.current) return;

    const question = questions[currentIndexRef.current];
    if (!question) return;

    answerLockRef.current = true;
    setLastOutcome("timeout");
    setWrongCount((w) => w + 1);
    setQuestionsAnswered((a) => a + 1);

    trackDrivingGameAnswered({
      questionIndex: currentIndexRef.current,
      outcome: "timeout",
      correctCount: correctCountRef.current,
      wrongCount: wrongCountRef.current + 1,
      timeRemainingBucket: "0",
    });
    recordPracticeDay();
    setPhase("answer_feedback");
  }, [questions]);

  useEffect(() => {
    handleTimeoutRef.current = handleTimeout;
  }, [handleTimeout]);

  useEffect(() => {
    if (phase !== "driving" || !currentQuestion) return;

    answerLockRef.current = false;
    let fired = false;

    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (!fired) {
            fired = true;
            handleTimeoutRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [phase, currentQuestion?.id]);

  function startGame() {
    if (!startedTrackedRef.current) {
      startedTrackedRef.current = true;
      trackDrivingGameStarted({
        totalQuestionsLoaded: questionCount,
        correctToWin: CORRECT_TO_WIN,
        maxMistakes: MAX_MISTAKES,
        total: questionCount,
      });
    }
    setTimeLeft(QUESTION_TIME_SECONDS);
    setPhase("driving");
  }

  function completeGame(result: "won" | "lost" | "finished") {
    if (completedTrackedRef.current) return;
    completedTrackedRef.current = true;
    trackDrivingGameCompleted({
      result,
      correct: correctCount,
      wrong: wrongCount,
      questionsAnswered,
      total: questionCount,
      passedRoute: result === "won",
      timed: true,
    });

    if (typeof window !== "undefined") {
      try {
        const raw = window.localStorage.getItem(GAME_STATS_STORAGE_KEY);
        const prev = raw ? (JSON.parse(raw) as unknown) : null;
        const prevBest =
          prev && typeof prev === "object"
            ? (prev as { bestCorrect?: unknown }).bestCorrect
            : undefined;
        const bestCorrect =
          typeof prevBest === "number" ? prevBest : 0;
        const nextBest = Math.max(bestCorrect, correctCount);

        window.localStorage.setItem(
          GAME_STATS_STORAGE_KEY,
          JSON.stringify({
            bestCorrect: nextBest,
            lastCorrect: correctCount,
          }),
        );
        setLocalStats({ bestCorrect: nextBest, lastCorrect: correctCount });

        if (nextBest !== bestCorrect) {
          trackDrivingGameBestScoreUpdated({
            correct: correctCount,
            wrong: wrongCount,
            result,
          });
        }
      } catch {
        // ignore localStorage errors
      }
    }
  }

  function selectAnswer(answerId: AnswerId) {
    if (!currentQuestion || !canAnswer || answerLockRef.current) return;

    answerLockRef.current = true;
    const isCorrect = answerId === currentQuestion.correctAnswerId;
    const bucket = getTimeRemainingBucket(timeLeft);

    setSelectedAnswerId(answerId);
    setLastOutcome(isCorrect ? "correct" : "wrong");
    setQuestionsAnswered((a) => a + 1);

    trackDrivingGameAnswered({
      questionIndex: currentIndex,
      outcome: isCorrect ? "correct" : "wrong",
      correctCount: isCorrect ? correctCount + 1 : correctCount,
      wrongCount: isCorrect ? wrongCount : wrongCount + 1,
      timeRemainingBucket: bucket,
    });

    recordAnswer({
      questionId: currentQuestion.id,
      selectedAnswerId: answerId,
      correctAnswerId: currentQuestion.correctAnswerId,
    });
    recordPracticeDay();

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setWrongCount((w) => w + 1);
    }

    setPhase("answer_feedback");
  }

  function goNext() {
    if (phase !== "answer_feedback") return;

    setSelectedAnswerId(null);
    const outcome = lastOutcome;
    setLastOutcome(null);
    answerLockRef.current = false;

    if (outcome === "correct" && correctCount >= CORRECT_TO_WIN) {
      completeGame("won");
      setPhase("won");
      return;
    }

    if (
      (outcome === "wrong" || outcome === "timeout") &&
      wrongCount >= LOSE_ON_MISTAKE
    ) {
      completeGame("lost");
      setPhase("lost");
      return;
    }

    const nextIndex = currentIndex + 1;
    if (nextIndex >= questionCount) {
      completeGame("finished");
      setPhase("finished");
      setCurrentIndex(nextIndex);
      return;
    }

    setPhase("driving");
    setCurrentIndex(nextIndex);
    setTimeLeft(QUESTION_TIME_SECONDS);
  }

  const winShareText = `Completé una ruta de autoescuela en Cero Fallos: ${correctCount}/10 correctas.\nPractica el teórico en ${shareUrls.game}`;
  const lossAllowShare = correctCount >= 8;
  const finishedShareText = `Terminé una ruta de autoescuela en Cero Fallos.\nPractica el teórico en ${shareUrls.game}`;

  const questionLabel =
    phase === "driving" || phase === "answer_feedback"
      ? Math.min(currentIndex + 1, questionCount)
      : undefined;

  const instructorMessage = getInstructorBubbleMessage(
    phase,
    currentQuestion,
    currentIndex,
    lastOutcome,
  );
  const instructorTone = getInstructorTone(lastOutcome);
  const driveStatus = getDriveStatus(phase, lastOutcome);

  const showCockpit = phase === "driving" || phase === "answer_feedback";
  const showHud = showCockpit;

  return (
    <main className="game-page">
      <section className="game-stage" aria-label="Escena de la ruta">
        <DrivingScene
          progress={progress}
          driveStatus={driveStatus}
          phase={phase}
          correctCount={correctCount}
          correctToWin={CORRECT_TO_WIN}
          instructorMessage={instructorMessage}
          instructorTone={instructorTone}
        />

        <ArcadeHudBar
          correctCount={correctCount}
          wrongCount={wrongCount}
          progress={progress}
          timeLeft={phase === "driving" ? timeLeft : undefined}
          questionLabel={questionLabel}
          questionCount={questionCount}
          show={showHud}
        />
      </section>

      {showCockpit && currentQuestion ? (
        <section className="arcade-qa" aria-labelledby="game-question-heading">
          <div className="arcade-hud-frame" role="group" aria-label="Pregunta y respuestas">
            <div className="arcade-question-panel">
              <div className="arcade-question-title">
                {getTopicLabel(currentQuestion.topic)}
              </div>
              <p className="arcade-question-text">{currentQuestion.question}</p>
            </div>

            <ul className="arcade-answers" role="list" aria-label="Respuestas">
              {currentQuestion.answers.map((answer) => {
                const isSelected = selectedAnswerId === answer.id;
                const isCorrectAnswer =
                  answer.id === currentQuestion.correctAnswerId;
                const hasAnswered =
                  selectedAnswerId !== null || isNegativeOutcome;

                let stateClass = answerOptionDefaultClass;
                let badgeClass = answerOptionDefaultBadgeClass;

                if (hasAnswered) {
                  if (isSelected && lastOutcome === "correct") {
                    stateClass = answerOptionCorrectClass;
                    badgeClass = answerOptionCorrectBadgeClass;
                  } else if (isSelected && lastOutcome === "wrong") {
                    stateClass = answerOptionWrongClass;
                    badgeClass = answerOptionWrongBadgeClass;
                  } else if (
                    isCorrectAnswer &&
                    (lastOutcome === "wrong" || lastOutcome === "timeout")
                  ) {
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
                      className={`arcade-answer ${stateClass}`}
                    >
                      <span className={`arcade-answer-badge ${badgeClass}`}>
                        {answer.id}
                      </span>
                      <span className="arcade-answer-text">{answer.text}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {phase === "answer_feedback" && currentQuestion ? (
        <section className="arcade-instructor" aria-label="Instructor">
          <div className="arcade-instructor-inner">
            <div className="arcade-instructor-header">
              <span className="arcade-instructor-label">INSTRUCTOR</span>
              <span className="arcade-instructor-badge" aria-hidden />
            </div>

            <div className="arcade-instructor-body">
              <div className="arcade-instructor-text" role="status" aria-live="polite">
                <p className="arcade-instructor-line">
                  {lastOutcome === "correct"
                    ? "¡Bien hecho! Esa es la correcta. Seguimos."
                    : lastOutcome === "wrong"
                      ? `No es correcto. La correcta era ${currentQuestion.correctAnswerId}.`
                      : "Se acabó el tiempo. Vamos a repasarlo."}
                </p>
                <p className="arcade-instructor-expl">
                  {lastOutcome === "timeout"
                    ? `La correcta era ${currentQuestion.correctAnswerId}. `
                    : null}
                  {currentQuestion.explanation}
                </p>
              </div>

              <div className="arcade-instructor-portrait" aria-hidden>
                <span className="arcade-instructor-portrait-initials">CF</span>
              </div>
            </div>

            <div className="arcade-instructor-cta">
              <button
                ref={nextButtonRef}
                type="button"
                onClick={goNext}
                className="arcade-next-button"
              >
                Siguiente pregunta <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>
      ) : phase === "driving" ? (
        <div className="arcade-prompt" aria-hidden>
          Elige la opción que consideres correcta
        </div>
      ) : null}

      {phase === "intro" ? (
        <IntroOverlay
          onStart={startGame}
          localStats={localStats}
        />
      ) : null}

      {phase === "won" ? (
        <ResultOverlay
          title="Ruta completada"
          description={`Llegaste a la meta con ${correctCount} correctas y ${wrongCount} fallos.`}
          summary={{ correctCount, wrongCount, questionsAnswered }}
          tone="success"
          actions={
            <>
              <button
                type="button"
                onClick={resetGame}
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Jugar otra vez
              </button>
              <Link
                href="/test"
                className={`${secondaryControlClass} w-full sm:w-auto`}
              >
                Hacer simulacro
              </Link>
              <ShareButton
                shareText={winShareText}
                shareUrl={shareUrls.game}
                source="game"
                target="game"
                variant="secondary"
                analytics={{
                  correct: correctCount,
                  wrong: wrongCount,
                  total: questionsAnswered,
                  passed: true,
                }}
              />
            </>
          }
        />
      ) : null}

      {phase === "lost" ? (
        <ResultOverlay
          title="Ruta interrumpida"
          description="Cometiste 4 fallos. Conviene repasar antes de volver a intentarlo."
          summary={{ correctCount, wrongCount, questionsAnswered }}
          tone="warning"
          actions={
            <>
              <Link
                href="/mistakes"
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Repasar fallos
              </Link>
              <button
                type="button"
                onClick={resetGame}
                className={`${secondaryControlClass} w-full sm:w-auto`}
              >
                Intentar otra vez
              </button>
              <Link
                href="/practice"
                className={`${secondaryControlClass} w-full sm:w-auto`}
              >
                Practicar preguntas
              </Link>
              {lossAllowShare ? (
                <ShareButton
                  shareText={`Estoy practicando el teórico del permiso B en Cero Fallos.\nPrueba la ruta de autoescuela en ${shareUrls.game}`}
                  shareUrl={shareUrls.game}
                  source="game"
                  target="game"
                  variant="secondary"
                  analytics={{
                    correct: correctCount,
                    wrong: wrongCount,
                    total: questionsAnswered,
                    passed: false,
                  }}
                />
              ) : null}
            </>
          }
        />
      ) : null}

      {phase === "finished" ? (
        <ResultOverlay
          title="Ruta terminada"
          description={`Respondiste ${correctCount} correctas y ${wrongCount} fallos.`}
          summary={{ correctCount, wrongCount, questionsAnswered }}
          tone="neutral"
          actions={
            <>
              <button
                type="button"
                onClick={resetGame}
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Jugar otra vez
              </button>
              <Link
                href="/practice"
                className={`${secondaryControlClass} w-full sm:w-auto`}
              >
                Practicar preguntas
              </Link>
              <ShareButton
                shareText={finishedShareText}
                shareUrl={shareUrls.game}
                source="game"
                target="game"
                variant="secondary"
                analytics={{
                  correct: correctCount,
                  wrong: wrongCount,
                  total: questionsAnswered,
                  passed: false,
                }}
              />
            </>
          }
        />
      ) : null}
    </main>
  );
}

function IntroOverlay({
  onStart,
  localStats,
}: {
  onStart: () => void;
  localStats: { bestCorrect: number | null; lastCorrect: number | null };
}) {
  return (
    <div className="game-overlay" role="dialog" aria-modal="true">
      <div className="game-overlay-panel">
        <h1 className="game-overlay-title">Ruta de autoescuela</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Llega a 10 correctas antes de cometer 4 fallos. Si fallas, el
          instructor detiene el coche y te explica la respuesta.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="game-overlay-rule-chip">10 correctas</span>
          <span className="game-overlay-rule-chip">3 fallos permitidos</span>
          <span className="game-overlay-rule-chip">45s por pregunta</span>
        </div>

        <div
          className="flex min-h-[2.25rem] flex-col gap-0.5 text-sm text-muted-foreground"
          suppressHydrationWarning
        >
          {localStats.lastCorrect !== null ? (
            <p>
              Última ruta:{" "}
              <span className="font-heading font-bold text-foreground">
                {localStats.lastCorrect}/10
              </span>
            </p>
          ) : null}
          {localStats.bestCorrect !== null ? (
            <p>
              Mejor ruta en este navegador:{" "}
              <span className="font-heading font-bold text-foreground">
                {Math.min(10, localStats.bestCorrect)}/10
              </span>
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onStart}
          className={`${primaryButtonBaseClass} w-full`}
          autoFocus
        >
          Empezar ruta
        </button>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Link
            href="/practice"
            className={`${secondaryControlClass} w-full sm:flex-1`}
          >
            Practicar normal
          </Link>
          <Link
            href="/test"
            className={`${secondaryControlClass} w-full sm:flex-1`}
          >
            Hacer simulacro
          </Link>
        </div>

        <Link
          href="/"
          className="text-center text-xs font-semibold text-muted-foreground underline-offset-2 hover:underline"
        >
          Salir al inicio
        </Link>
      </div>
    </div>
  );
}

function ResultOverlay({
  title,
  description,
  summary,
  tone,
  actions,
}: {
  title: string;
  description: string;
  summary: {
    correctCount: number;
    wrongCount: number;
    questionsAnswered: number;
  };
  tone: "success" | "warning" | "neutral";
  actions: React.ReactNode;
}) {
  const toneStripClass =
    tone === "success"
      ? "bg-success"
      : tone === "warning"
        ? "bg-primary"
        : "bg-border-strong";
  return (
    <div className="game-overlay" role="dialog" aria-modal="true">
      <div className="game-overlay-panel">
        <div className={`h-1 w-12 rounded-full ${toneStripClass}`} aria-hidden />
        <h2 className="game-overlay-title">{title}</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        <dl className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-muted/40 px-3 py-2 text-sm">
          <div className="flex flex-col items-start gap-0.5">
            <dt className="text-xs text-muted-foreground">Correctas</dt>
            <dd className="font-heading font-bold tabular-nums text-foreground">
              {summary.correctCount}
            </dd>
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <dt className="text-xs text-muted-foreground">Fallos</dt>
            <dd className="font-heading font-bold tabular-nums text-foreground">
              {summary.wrongCount}
            </dd>
          </div>
          <div className="flex flex-col items-start gap-0.5">
            <dt className="text-xs text-muted-foreground">Respondidas</dt>
            <dd className="font-heading font-bold tabular-nums text-foreground">
              {summary.questionsAnswered}
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-2">{actions}</div>
        <Link
          href="/"
          className="text-center text-xs font-semibold text-muted-foreground underline-offset-2 hover:underline"
        >
          Salir al inicio
        </Link>
      </div>
    </div>
  );
}
