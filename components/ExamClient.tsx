"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { PwaInstallPrompt } from "@/components/PwaInstallPrompt";
import { AnswerList, AnswerOption } from "@/components/quiz/AnswerOption";
import { FinishExamDialog } from "@/components/quiz/FinishExamDialog";
import { ResultSign } from "@/components/quiz/ResultSign";
import { QuizPage } from "@/components/quiz/SessionChrome";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import { ShareButton } from "@/components/ShareButton";
import {
  outlineButtonClass,
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";
import { setPendingEntry } from "@/lib/analytics/entryContext";
import {
  trackChallengeAvailable,
  trackChallengeCreated,
  trackChallengeTestCompleted,
  trackChallengeTestStarted,
  trackExamAnswered,
  trackExamCompleted,
  trackExamStarted,
  trackExamSummaryCtaClicked,
  trackExamSummaryViewed,
} from "@/lib/analytics/events";
import { isAttemptCollectable } from "@/lib/analytics/client";
import { deriveReferralId } from "@/lib/analytics/referral";
import type { ExamSummaryCta } from "@/lib/analytics/registry";
import { StudyAttempt } from "@/lib/analytics/studyAttempt";
import { resolveEntryPoint } from "@/lib/analytics/entryContext";
import {
  buildExamShareText,
  challengeComparisonLine,
  formatDuration,
  formatWrongLabel,
} from "@/lib/challenges/copy";
import { encodeChallenge } from "@/lib/challenges/token";
import {
  unansweredCorrectionNote,
  unansweredResultLine,
} from "@/lib/exam/resultCopy";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import { answerLabelAt, formatAttemptAnswer } from "@/lib/questions/createExam";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { TEST_FINISH_LINKS } from "@/lib/seo/internalLinks";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { markExamCompleted } from "@/lib/pwa/installPromptState";
import { shareUrls } from "@/lib/share/shareUrls";
import { siteConfig } from "@/lib/site";

const EXAM_TIME_SECONDS = 30 * 60;
const MAX_ERRORS = 3;
const ANSWER_TRANSITION_MS = 500;

type AnswerMap = Record<string, "A" | "B" | "C">;
type ExamStatus = "in_progress" | "finished";

type ExamChallengeContext = {
  challengerWrong: number;
  challengerSeconds: number;
  /** Opaque referral id derived server-side from the valid challenge token. */
  referralId?: string;
};

type FinishReason = "submitted" | "timeout";

type ExamClientProps = {
  questions: readonly Question[];
  challenge?: ExamChallengeContext;
};

type ExamResult = {
  question: Question;
  selectedAnswerId: "A" | "B" | "C" | undefined;
  correctAnswerId: "A" | "B" | "C";
  isCorrect: boolean;
};

export function ExamClient({ questions, challenge }: ExamClientProps) {
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_TIME_SECONDS);
  const [status, setStatus] = useState<ExamStatus>("in_progress");
  const [secondsUsed, setSecondsUsed] = useState<number | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const secondsLeftRef = useRef(secondsLeft);
  const transitionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const recordedRef = useRef(false);
  const completedTrackedRef = useRef(false);
  const summaryViewedRef = useRef(false);
  const finishReasonRef = useRef<FinishReason | null>(null);
  const attemptRef = useRef<StudyAttempt | null>(null);
  const [originReferralId, setOriginReferralId] = useState<string | null>(null);

  // One attempt per mounted exam. A new exam remounts this component.
  function getAttempt(): StudyAttempt {
    if (!attemptRef.current) {
      attemptRef.current = new StudyAttempt({
        studyMode: challenge ? "challenge" : "exam",
        entryPoint: challenge
          ? "referral"
          : resolveEntryPoint(window.location.pathname),
        total: questionCount,
        referralId: challenge?.referralId,
      });
    }
    return attemptRef.current;
  }

  useEffect(() => {
    const attempt = getAttempt();
    if (!attempt.open()) return;
    if (challenge) {
      trackChallengeTestStarted({
        total: questionCount,
        referral_id: challenge.referralId,
        attempt_id: attempt.id,
        entry_point: attempt.entryPoint,
      });
      return;
    }
    trackExamStarted({ total: questionCount, ...attempt.context });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge, questionCount]);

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

      if (!force && unansweredCount > 0) {
        setConfirmOpen(true);
        return;
      }

      if (finishReasonRef.current === null) finishReasonRef.current = "submitted";

      if (transitionTimeoutRef.current) {
        clearTimeout(transitionTimeoutRef.current);
        transitionTimeoutRef.current = null;
      }
      setIsAnswering(false);
      setConfirmOpen(false);
      markExamCompleted();
      setSecondsUsed(EXAM_TIME_SECONDS - secondsLeftRef.current);
      setStatus("finished");
      window.scrollTo({ top: 0, behavior: "smooth" });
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
          if (finishReasonRef.current === null) finishReasonRef.current = "timeout";
          markExamCompleted();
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
    const attempt = getAttempt();
    const finishReason: FinishReason = finishReasonRef.current ?? "submitted";

    // Canonical outcomes come from the final answer map, not selections.
    questions.forEach((question, index) => {
      const selected = answers[question.id];
      if (!selected) return;
      attempt.finalizeAnswer({
        questionId: question.id,
        topic: question.topic,
        questionIndex: index,
        isCorrect: selected === question.correctAnswerId,
      });
    });
    const summary = attempt.complete({
      answeredCount,
      correctCount,
      finishReason,
      durationSeconds: secondsUsed,
      passed,
    });
    const completion = summary
      ? {
          duration_seconds: summary.duration_seconds,
          answered_count: summary.answered_count,
          incorrect_answer_count: summary.incorrect_answer_count,
          unanswered_count: summary.unanswered_count,
          finish_reason: summary.finish_reason,
        }
      : {};

    const shareToken = encodeChallenge({
      questionIds: questions.map((question) => question.id),
      wrong: wrongCount,
      seconds: secondsUsed,
    });
    const origin = challenge ? "challenge" : "exam";
    if (shareToken) {
      // Legacy meaning: a challenge link became available, not a share.
      // It has no attempt_id, so the attempt's consent scope is checked here.
      if (isAttemptCollectable(attempt.id)) {
        trackChallengeCreated({
          total: questionCount,
          wrong: wrongCount,
          passed,
          origin,
        });
      }
      void deriveReferralId(shareToken).then((referralId) => {
        trackChallengeAvailable({
          attempt_id: attempt.id,
          origin,
          referral_id: referralId ?? undefined,
          total: questionCount,
        });
        if (referralId) setOriginReferralId(referralId);
      });
    }
    if (challenge) {
      trackChallengeTestCompleted({
        total: questionCount,
        wrong: wrongCount,
        passed,
        beat_challenge: wrongCount < challenge.challengerWrong,
        referral_id: challenge.referralId,
        attempt_id: attempt.id,
        correct: correctCount,
        ...completion,
      });
      return;
    }
    trackExamCompleted({
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      unanswered: unansweredCount,
      percentage,
      passed,
      ...attempt.context,
      ...completion,
    });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    answers,
    answeredCount,
    challenge,
    status,
    secondsUsed,
    questionCount,
    correctCount,
    wrongCount,
    unansweredCount,
    passed,
    questions,
  ]);

  useEffect(() => {
    if (status !== "finished" || secondsUsed === null || summaryViewedRef.current) {
      return;
    }
    summaryViewedRef.current = true;
    trackExamSummaryViewed({
      ...getAttempt().context,
      total: questionCount,
      wrong: wrongCount,
      passed,
      referral_id: challenge?.referralId,
    });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, secondsUsed, questionCount, wrongCount, passed]);

  function handleSummaryCta(cta: ExamSummaryCta, href?: string) {
    trackExamSummaryCtaClicked({
      ...getAttempt().context,
      cta,
      referral_id: challenge?.referralId,
    });
    if (href) setPendingEntry("summary", href);
  }

  function selectAnswer(questionId: string, answerId: "A" | "B" | "C") {
    if (isAnswering || status !== "in_progress") return;

    const previousSelection = answers[questionId];

    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
    }

    setAnswers((prev) => ({ ...prev, [questionId]: answerId }));
    setIsAnswering(true);
    recordPracticeDay();

    const questionIndex = questions.findIndex((q) => q.id === questionId);
    const question = questions[questionIndex];
    if (question) {
      const attempt = getAttempt();
      attempt.activate(question.id);
      trackExamAnswered({
        questionId: question.id,
        topic: question.topic,
        index: questionIndex,
        total: questionCount,
        ...attempt.context,
        is_answer_change: previousSelection !== undefined,
        is_selection_correct: answerId === question.correctAnswerId,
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

  function goPrev() {
    if (isAnswering) return;
    setCurrentIndex((i) => Math.max(0, i - 1));
  }

  if (!currentQuestion) {
    return null;
  }

  if (status === "finished" && secondsUsed !== null) {
    const shareToken = encodeChallenge({
      questionIds: questions.map((question) => question.id),
      wrong: wrongCount,
      seconds: secondsUsed,
    });
    const shareUrl = shareToken
      ? `${siteConfig.url}/reto/${shareToken}`
      : shareUrls.test;
    const shareText = buildExamShareText({
      passed,
      wrong: wrongCount,
      total: questionCount,
      seconds: secondsUsed,
    });

    return (
      <QuizPage>
        <header className={`flex flex-col gap-5 p-5 sm:p-7 ${cardClass}`}>
          <ResultSign
            fallos={wrongCount}
            status={passed ? "SIMULACRO APROBADO" : "SIMULACRO NO APROBADO"}
            tone={passed ? "pass" : "fail"}
          >
            <p className="text-base leading-relaxed text-muted-foreground">
              {`Has tenido ${formatWrongLabel(wrongCount)}. El máximo para aprobar es ${MAX_ERRORS}.`}
            </p>
            {unansweredResultLine(unansweredCount) ? (
              <p className="text-base leading-relaxed text-muted-foreground">
                {unansweredResultLine(unansweredCount)}
              </p>
            ) : null}
            <p className="text-sm text-muted-foreground">
              {correctCount} {correctCount === 1 ? "acierto" : "aciertos"} de{" "}
              {questionCount} preguntas · Tiempo {formatDuration(secondsUsed)}
            </p>
            {challenge ? (
              <div className="mt-2 flex flex-col gap-1 text-sm text-foreground">
                <p>Tú: {formatWrongLabel(wrongCount)}</p>
                <p>Reto: {formatWrongLabel(challenge.challengerWrong)}</p>
                <p className="text-muted-foreground">
                  {challengeComparisonLine(wrongCount, challenge.challengerWrong)}
                </p>
              </div>
            ) : null}
          </ResultSign>

          <div className="flex flex-col gap-2 border-t border-border pt-5">
            <p className="font-heading text-lg font-extrabold tracking-tight text-foreground">
              ¿Me ganas?
            </p>
            <ShareButton
              shareText={shareText}
              shareUrl={shareUrl}
              source={challenge ? "challenge" : "exam"}
              target={challenge ? "challenge" : "exam"}
              label="Compartir resultado"
              analytics={{
                correct: correctCount,
                total: questionCount,
                wrong: wrongCount,
                passed,
                referral_id: originReferralId ?? undefined,
              }}
              onShareClick={() => {
                handleSummaryCta("share");
                return { attempt_id: getAttempt().id };
              }}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {errors.length > 0 ? (
              <Link
                href="/mistakes"
                onClick={() => handleSummaryCta("review_mistakes", "/mistakes")}
                className={`${primaryButtonBaseClass} w-full sm:w-auto`}
              >
                Ir a mi repaso de fallos
              </Link>
            ) : null}
            <Link
              href="/test"
              onClick={() => handleSummaryCta("retry", "/test")}
              className={`${secondaryControlClass} w-full sm:w-auto`}
            >
              Hacer otro simulacro
            </Link>
            {!passed ? (
              <Link
                href="/temas"
                onClick={() => handleSummaryCta("topics", "/temas")}
                className={`${secondaryControlClass} w-full sm:w-auto`}
              >
                Practicar por temas
              </Link>
            ) : null}
          </div>

          <PwaInstallPrompt source="exam_summary" />
        </header>

        {JUGAR_PUBLIC_LINKS ? (
          <div className={`p-5 ${cardClass}`}>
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
          <h2 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
            Fallos para repasar
          </h2>
          {unansweredCorrectionNote(unansweredCount) ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              {unansweredCorrectionNote(unansweredCount)}
            </p>
          ) : null}
          {errors.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Has acertado todas las preguntas del simulacro.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {errors.map((result) => (
                <li
                  key={result.question.id}
                  className={`flex flex-col gap-4 p-5 ${cardClass}`}
                >
                  <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    {getTopicLabel(result.question.topic)}
                  </p>
                  <p className="font-heading text-base font-bold leading-snug text-foreground">
                    {result.question.question}
                  </p>
                  <div className="flex flex-col gap-2 text-sm">
                    <p className="rounded-control border border-danger bg-danger-soft px-4 py-3">
                      <span className="font-bold text-danger">
                        Tu respuesta:{" "}
                      </span>
                      {formatAttemptAnswer(result.question, result.selectedAnswerId)}
                    </p>
                    <p className="rounded-control border border-success bg-success-soft px-4 py-3">
                      <span className="font-bold text-success">
                        Respuesta correcta:{" "}
                      </span>
                      {formatAttemptAnswer(result.question, result.correctAnswerId)}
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
      </QuizPage>
    );
  }

  const timerWarning = secondsLeft <= 60;
  const timerCaution = secondsLeft <= 300 && !timerWarning;

  return (
    <main className="flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-[52rem] flex-col gap-3 px-4 py-3 pb-8 sm:gap-4 sm:px-6 sm:py-4">
        <FinishExamDialog
          open={confirmOpen}
          unansweredCount={unansweredCount}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => finishExam(true)}
        />

        {/* Compact status strip — keeps the question above the fold */}
        <div className="flex items-center justify-between gap-3 rounded-control bg-foreground px-3 py-2.5 text-background sm:px-4">
          <div className="flex min-w-0 flex-col gap-0.5 text-sm font-semibold sm:flex-row sm:items-center sm:gap-3">
            <span className="tabular-nums">
              Pregunta {currentIndex + 1}/{questionCount}
            </span>
            <span className="text-xs font-medium text-background/75 sm:text-sm">
              Respondidas {answeredCount}/{questionCount}
            </span>
          </div>
          <span
            className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-sm font-bold tabular-nums ${
              timerWarning
                ? "bg-danger/30 text-background"
                : timerCaution
                  ? "bg-primary/35 text-background"
                  : "bg-background/15 text-background"
            }`}
            aria-live="polite"
            aria-atomic="true"
          >
            {formatDuration(secondsLeft)}
          </span>
        </div>

        <article
          className={`flex flex-col gap-3 p-3.5 sm:gap-4 sm:p-5 ${cardClass}`}
        >
          <p className="text-xs font-medium text-muted-foreground sm:text-sm">
            Pregunta {currentIndex + 1} ·{" "}
            {getTopicLabel(currentQuestion.topic)}
          </p>

          <h1 className="font-heading text-lg font-extrabold leading-snug tracking-tight text-foreground sm:text-xl">
            {currentQuestion.question}
          </h1>

          <AnswerList busy={isAnswering}>
            {currentQuestion.answers.map((answer, position) => {
              const isSelected = selectedAnswer === answer.id;
              return (
                <li key={answer.id}>
                  <AnswerOption
                    id={`exam-answer-${answer.id}`}
                    label={answerLabelAt(position)}
                    text={answer.text}
                    state={isSelected ? "selected" : "default"}
                    disabled={isAnswering}
                    onClick={() =>
                      selectAnswer(currentQuestion.id, answer.id)
                    }
                  />
                </li>
              );
            })}
          </AnswerList>
        </article>

        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            {currentIndex > 0 ? (
              <button
                type="button"
                onClick={goPrev}
                disabled={isAnswering}
                className={outlineButtonClass}
              >
                Anterior
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => finishExam()}
              disabled={isAnswering}
              className={`${
                allAnswered ? primaryButtonBaseClass : secondaryControlClass
              } w-full cursor-pointer sm:ml-auto sm:w-auto`}
            >
              Entregar simulacro
            </button>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {allAnswered
              ? `Has respondido las ${questionCount} preguntas. Ya puedes entregar.`
              : `Al responder, pasas a la siguiente pregunta. Verás la corrección al terminar el simulacro. ${unansweredCount} sin responder.`}
          </p>
        </div>
      </div>
    </main>
  );
}
