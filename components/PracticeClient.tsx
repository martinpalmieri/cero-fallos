"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { PracticeSummary } from "@/components/PracticeSummary";
import { AnswerList, AnswerOption } from "@/components/quiz/AnswerOption";
import { FeedbackPanel } from "@/components/quiz/FeedbackPanel";
import {
  QuizPage,
  SessionChrome,
  SessionProgressBar,
} from "@/components/quiz/SessionChrome";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";
import {
  trackPracticeAnswered,
  trackPracticeCompleted,
  trackPracticeStarted,
  trackPracticeSummaryCtaClicked,
  trackPracticeSummaryViewed,
  type PracticeSummaryCta,
} from "@/lib/analytics/events";
import { resolveEntryPoint, setPendingEntry } from "@/lib/analytics/entryContext";
import { StudyAttempt } from "@/lib/analytics/studyAttempt";
import { getWeakTopics } from "@/lib/practice/sessionSummary";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel } from "@/lib/questions/topics";
import { PRACTICE_BOTTOM_LINKS } from "@/lib/seo/internalLinks";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";

type AnswerId = "A" | "B" | "C";

type PracticeAnswer = {
  questionId: string;
  topicId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
  isCorrect: boolean;
};

type PracticeStatus = "in_progress" | "finished";

const SUMMARY_CTA_HREF: Record<PracticeSummaryCta, string | null> = {
  review_mistakes: "/mistakes",
  new_practice: "/practice",
  exam: "/test",
  topics: "/temas",
  share: null,
};

type PracticeClientProps = {
  questions: readonly Question[];
  /** When set, labels the session as topic practice. */
  topicLabel?: string;
};

function getAnswerText(question: Question, answerId: AnswerId): string {
  const answer = question.answers.find((a) => a.id === answerId);
  return answer ? `${answerId}. ${answer.text}` : answerId;
}

export function PracticeClient({
  questions,
  topicLabel,
}: PracticeClientProps) {
  const router = useRouter();
  const questionCount = questions.length;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<PracticeAnswer[]>([]);
  const [status, setStatus] = useState<PracticeStatus>("in_progress");

  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const questionTopRef = useRef<HTMLDivElement | null>(null);
  const previousIndexRef = useRef(currentIndex);
  const completedTrackedRef = useRef(false);
  const summaryViewedRef = useRef(false);
  const attemptRef = useRef<StudyAttempt | null>(null);

  // One attempt per mounted session; "Practicar otra vez" remounts (new key).
  function getAttempt(): StudyAttempt {
    if (!attemptRef.current) {
      attemptRef.current = new StudyAttempt({
        studyMode: "practice",
        entryPoint: resolveEntryPoint(window.location.pathname),
        total: questionCount,
      });
    }
    return attemptRef.current;
  }

  useEffect(() => {
    const attempt = getAttempt();
    if (!attempt.open()) return;
    trackPracticeStarted({ total: questionCount, ...attempt.context });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionCount]);

  const currentQuestion = questions[currentIndex];
  const currentAnswer = currentQuestion
    ? answers.find((answer) => answer.questionId === currentQuestion.id)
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
    const attempt = getAttempt();
    attempt.complete({
      answeredCount: answers.length,
      correctCount,
      finishReason: "submitted",
    });
    trackPracticeCompleted({
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      percentage,
      ...attempt.context,
    });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, answers, questionCount]);

  useEffect(() => {
    if (status !== "finished" || summaryViewedRef.current) return;

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const sessionAnswers = answers.map((answer) => ({
      questionId: answer.questionId,
      topicId: answer.topicId,
      wasCorrect: answer.isCorrect,
    }));

    summaryViewedRef.current = true;
    trackPracticeSummaryViewed({
      correct: correctCount,
      wrong: wrongCount,
      total: questionCount,
      weakTopicCount: getWeakTopics(sessionAnswers).length,
      completed: true,
      ...getAttempt().context,
    });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, answers, questionCount]);

  function selectAnswer(answerId: AnswerId) {
    if (!currentQuestion || hasAnswered) return;

    const isCorrect = answerId === currentQuestion.correctAnswerId;

    setAnswers((current) => [
      ...current,
      {
        questionId: currentQuestion.id,
        topicId: currentQuestion.topic,
        selectedAnswerId: answerId,
        correctAnswerId: currentQuestion.correctAnswerId,
        isCorrect,
      },
    ]);

    // Immediate feedback: the first accepted answer is final.
    const attempt = getAttempt();
    attempt.activate(currentQuestion.id);
    attempt.finalizeAnswer({
      questionId: currentQuestion.id,
      topic: currentQuestion.topic,
      questionIndex: currentIndex,
      isCorrect,
    });
    trackPracticeAnswered({
      questionId: currentQuestion.id,
      topic: currentQuestion.topic,
      isCorrect,
      index: currentIndex,
      total: questionCount,
      ...attempt.context,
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
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setCurrentIndex((index) => index + 1);
  }

  function handleSummaryCtaClick(cta: PracticeSummaryCta) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;

    trackPracticeSummaryCtaClicked({
      cta,
      correct: correctCount,
      wrong: wrongCount,
      total: questionCount,
      ...getAttempt().context,
    });
    const href = SUMMARY_CTA_HREF[cta];
    if (href) setPendingEntry("summary", href);
  }

  function handleNewPractice() {
    router.replace(`/practice?session=${Date.now()}`);
  }

  if (status === "finished") {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questionCount - correctCount;
    const sessionAnswers = answers.map((answer) => ({
      questionId: answer.questionId,
      topicId: answer.topicId,
      wasCorrect: answer.isCorrect,
    }));

    return (
      <QuizPage>
        <PracticeSummary
          total={questionCount}
          correct={correctCount}
          wrong={wrongCount}
          sessionAnswers={sessionAnswers}
          onCtaClick={handleSummaryCtaClick}
          onNewPractice={handleNewPractice}
        />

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

        <InternalLinksSection
          {...PRACTICE_BOTTOM_LINKS}
          sourcePage="/practice"
          position="practice_bottom"
        />
      </QuizPage>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const topicName = topicLabel ?? getTopicLabel(currentQuestion.topic);
  const correctAnswerText = getAnswerText(
    currentQuestion,
    currentQuestion.correctAnswerId,
  );

  return (
    <QuizPage>
      <div ref={questionTopRef} className="scroll-mt-20">
        <SessionChrome
          modeLabel={topicLabel ? "Práctica por tema" : "Práctica rápida"}
          title={`Pregunta ${currentIndex + 1} / ${questionCount}`}
          meta={topicName}
          progress={
            <SessionProgressBar
              value={answers.length}
              max={questionCount}
              label={`Respondidas ${answers.length} de ${questionCount}`}
            />
          }
        />
      </div>

      <article className={`flex flex-col gap-5 p-4 sm:gap-6 sm:p-7 ${cardClass}`}>
        <p className="text-sm font-medium text-muted-foreground">
          Pregunta {currentIndex + 1} · {topicName}
        </p>

        <h1 className="font-heading text-xl font-extrabold leading-snug tracking-tight text-foreground sm:text-2xl">
          {currentQuestion.question}
        </h1>

        <AnswerList>
          {currentQuestion.answers.map((answer) => {
            const isSelected = currentAnswer?.selectedAnswerId === answer.id;
            const isCorrectAnswer =
              answer.id === currentQuestion.correctAnswerId;

            let state: "default" | "correct" | "wrong" | "correct_reveal" | "dimmed" =
              "default";
            let statusLabel: string | undefined;

            if (hasAnswered) {
              if (isSelected && currentAnswer?.isCorrect) {
                state = "correct";
                statusLabel = "Correcta";
              } else if (isSelected && !currentAnswer?.isCorrect) {
                state = "wrong";
                statusLabel = "Tu respuesta";
              } else if (isCorrectAnswer) {
                state = "correct_reveal";
                statusLabel = "Respuesta correcta";
              } else {
                state = "dimmed";
              }
            }

            return (
              <li key={answer.id}>
                <AnswerOption
                  id={`practice-answer-${answer.id}`}
                  label={answer.id}
                  text={answer.text}
                  state={state}
                  disabled={hasAnswered}
                  statusLabel={statusLabel}
                  onClick={() => selectAnswer(answer.id)}
                />
              </li>
            );
          })}
        </AnswerList>

        {hasAnswered && currentAnswer ? (
          <FeedbackPanel
            isCorrect={currentAnswer.isCorrect}
            correctAnswerText={
              currentAnswer.isCorrect ? undefined : correctAnswerText
            }
            explanation={currentQuestion.explanation}
            trust={
              <QuestionTrustPanel
                questionId={currentQuestion.id}
                topic={currentQuestion.topic}
                sourceType={currentQuestion.sourceType}
                source={currentQuestion.source}
              />
            }
          />
        ) : null}

        <div className="flex border-t border-border pt-4 sm:justify-end">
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

      {!hasAnswered && currentIndex === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Responde y revisa la explicación al instante. Los fallos se guardan
          en este dispositivo para repasarlos después.
        </p>
      ) : null}
    </QuizPage>
  );
}
