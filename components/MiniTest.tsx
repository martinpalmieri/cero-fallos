"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import { AnswerList, AnswerOption } from "@/components/quiz/AnswerOption";
import { FeedbackPanel } from "@/components/quiz/FeedbackPanel";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import {
  trackSeoMiniTestCompleted,
  trackSeoMiniTestStarted,
  type SeoLandingPageType,
} from "@/lib/analytics/events";
import { StudyAttempt } from "@/lib/analytics/studyAttempt";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import { answerLabelAt, formatAttemptAnswer, orderAttemptAnswers } from "@/lib/questions/createExam";
import type { Question } from "@/lib/questions/schema";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";

type MiniTestProps = {
  questions: readonly Question[];
  pageType: SeoLandingPageType;
  slug: string;
  /** Omitted when the questions span several topics. */
  topic?: string;
  topicPracticeHref: string;
  topicPracticeLabel: string;
};

type AnswerId = "A" | "B" | "C";

function subscribeNoop() {
  return () => {};
}

function getServerSeed() {
  return "";
}

export function MiniTest({
  questions: sourceQuestions,
  pageType,
  slug,
  topic,
  topicPracticeHref,
  topicPracticeLabel,
}: MiniTestProps) {
  // Keep the prerendered quiz hydration-safe and give each browser visit a seed.
  const [browserSeed] = useState(() => crypto.randomUUID());
  const seed = useSyncExternalStore(subscribeNoop, () => browserSeed, getServerSeed);
  const questions = useMemo(() => orderAttemptAnswers(sourceQuestions, seed), [sourceQuestions, seed]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<AnswerId | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);
  const skipScrollRef = useRef(true);
  const attemptRef = useRef<StudyAttempt | null>(null);

  // The mini-test is part of an SEO landing page, so that page is its entry.
  function getAttempt(): StudyAttempt {
    if (!attemptRef.current) {
      attemptRef.current = new StudyAttempt({
        studyMode: "mini_test",
        entryPoint: "seo",
        total: questions.length,
        topic,
      });
    }
    return attemptRef.current;
  }

  // "Opened" means the mini-test was actually on screen, not that the
  // landing page loaded. Without IntersectionObserver it opens on the first
  // answer instead.
  useEffect(() => {
    const node = topRef.current;
    if (!node || questions.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          getAttempt().open();
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questions.length]);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [index, finished]);

  if (questions.length === 0) return null;

  const analytics = { page_type: pageType, slug, topic };
  const question = questions[index];

  function selectAnswer(answerId: AnswerId) {
    if (!question || selected) return;
    const attempt = getAttempt();
    const isCorrect = answerId === question.correctAnswerId;
    attempt.activate(question.id);
    attempt.finalizeAnswer({
      questionId: question.id,
      topic: question.topic,
      questionIndex: index,
      isCorrect,
    });
    if (!startedRef.current) {
      startedRef.current = true;
      // Legacy meaning kept: first answer in the mini-test.
      trackSeoMiniTestStarted({ ...analytics, attempt_id: attempt.id });
    }
    setSelected(answerId);
    if (isCorrect) setCorrectCount((count) => count + 1);
    recordAnswer({
      questionId: question.id,
      selectedAnswerId: answerId,
      correctAnswerId: question.correctAnswerId,
    });
    recordPracticeDay();
  }

  function goNext() {
    if (!selected) return;
    if (index >= questions.length - 1) {
      if (!completedRef.current) {
        completedRef.current = true;
        const attempt = getAttempt();
        attempt.complete({
          answeredCount: questions.length,
          correctCount,
          finishReason: "submitted",
        });
        trackSeoMiniTestCompleted({
          ...analytics,
          total: questions.length,
          correct: correctCount,
          attempt_id: attempt.id,
        });
      }
      setFinished(true);
      return;
    }
    setSelected(null);
    setIndex((current) => current + 1);
  }

  if (finished || !question) {
    return (
      <section
        ref={topRef}
        className={`flex scroll-mt-24 flex-col gap-4 p-5 sm:p-6 ${cardClass}`}
        aria-labelledby="mini-test-result-heading"
      >
        <h2
          id="mini-test-result-heading"
          className="font-heading text-xl font-extrabold tracking-tight text-foreground"
        >
          {correctCount} de {questions.length} correctas
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Puedes seguir con el tema completo o medirte en un simulacro de 30
          preguntas.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SeoTrackedLink
            href={topicPracticeHref}
            page={slug}
            position="next_step_after_finish"
            pageType={pageType}
            topic={topic}
            growthIntent={
              topicPracticeHref.startsWith("/temas/")
                ? "topic_practice"
                : undefined
            }
            className={`${primaryButtonBaseClass} w-full sm:w-auto`}
          >
            {topicPracticeLabel}
          </SeoTrackedLink>
          <SeoTrackedLink
            href="/test"
            page={slug}
            position="next_step_after_finish"
            pageType={pageType}
            topic={topic}
            growthIntent="full_test"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-control border border-foreground bg-surface px-5 font-heading text-sm font-bold text-foreground hover:bg-muted sm:w-auto"
          >
            Hacer simulacro
          </SeoTrackedLink>
        </div>
      </section>
    );
  }

  const answered = selected !== null;

  return (
    <section
      ref={topRef}
      id="mini-test"
      className={`flex scroll-mt-24 flex-col gap-5 p-4 sm:p-6 ${cardClass}`}
      aria-labelledby="mini-test-heading"
    >
      <div className="flex flex-col gap-1">
        <h2
          id="mini-test-heading"
          className="font-heading text-lg font-extrabold tracking-tight text-foreground"
        >
          Pregunta {index + 1} de {questions.length}
        </h2>
        <p className="text-sm text-muted-foreground">
          Corrección inmediata. Sin registro.
        </p>
      </div>

      <p className="font-heading text-lg font-bold leading-snug text-foreground sm:text-xl">
        {question.question}
      </p>

      <AnswerList>
        {question.answers.map((answer, position) => {
          const isSelected = selected === answer.id;
          const isCorrectAnswer = answer.id === question.correctAnswerId;
          let state: "default" | "correct" | "wrong" | "correct_reveal" | "dimmed" =
            "default";
          let statusLabel: string | undefined;
          if (answered) {
            if (isSelected && isCorrectAnswer) {
              state = "correct";
              statusLabel = "Correcta";
            } else if (isSelected) {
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
                id={`mini-${question.id}-${answer.id}`}
                label={answerLabelAt(position)}
                text={answer.text}
                state={state}
                disabled={answered}
                statusLabel={statusLabel}
                onClick={() => selectAnswer(answer.id)}
              />
            </li>
          );
        })}
      </AnswerList>

      {answered ? (
        <>
          <FeedbackPanel
            isCorrect={selected === question.correctAnswerId}
            correctAnswerText={formatAttemptAnswer(question, question.correctAnswerId)}
            explanation={question.explanation}
            trust={
              <QuestionTrustPanel
                questionId={question.id}
                topic={question.topic}
                sourceType={question.sourceType}
                source={question.source}
              />
            }
          />
          <button
            type="button"
            onClick={goNext}
            className={`${primaryButtonBaseClass} w-full sm:w-auto`}
          >
            {index === questions.length - 1 ? "Ver resultado" : "Siguiente pregunta"}
          </button>
        </>
      ) : null}
    </section>
  );
}
