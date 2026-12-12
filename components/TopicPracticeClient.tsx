"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CopyResultButton } from "@/components/CopyResultButton";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { AnswerList, AnswerOption } from "@/components/quiz/AnswerOption";
import { FeedbackPanel } from "@/components/quiz/FeedbackPanel";
import { ResultSign } from "@/components/quiz/ResultSign";
import {
  QuizPage,
  SessionChrome,
  SessionProgressBar,
} from "@/components/quiz/SessionChrome";
import { QuestionTrustPanel } from "@/components/QuestionTrustPanel";
import { primaryButtonBaseClass, secondaryLinkClass } from "@/lib/ui/buttonClasses";
import { cardClass } from "@/lib/ui/layout";
import {
  trackTopicPracticeAnswered,
  trackTopicPracticeCompleted,
  trackTopicPracticeStarted,
} from "@/lib/analytics/events";
import { resolveEntryPoint } from "@/lib/analytics/entryContext";
import { StudyAttempt } from "@/lib/analytics/studyAttempt";
import { recordAnswer } from "@/lib/progress/localProgress";
import { recordPracticeDay } from "@/lib/progress/streak";
import { answerLabelAt, formatAttemptAnswer } from "@/lib/questions/createExam";
import type { Question } from "@/lib/questions/schema";
import { TOPIC_PRACTICE_LINKS } from "@/lib/seo/internalLinks";
import { siteConfig } from "@/lib/site";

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
  const questionTopRef = useRef<HTMLDivElement | null>(null);
  const previousIndexRef = useRef(currentIndex);
  const completedTrackedRef = useRef(false);
  const attemptRef = useRef<StudyAttempt | null>(null);

  // One attempt per page load; "Practicar este tema otra vez" reloads.
  function getAttempt(): StudyAttempt {
    if (!attemptRef.current) {
      attemptRef.current = new StudyAttempt({
        studyMode: "topic",
        entryPoint: resolveEntryPoint(window.location.pathname),
        total: questionCount,
        topic,
      });
    }
    return attemptRef.current;
  }

  useEffect(() => {
    const attempt = getAttempt();
    if (!attempt.open()) return;
    trackTopicPracticeStarted({ topic, total: questionCount, ...attempt.context });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    trackTopicPracticeCompleted({
      topic,
      total: questionCount,
      correct: correctCount,
      wrong: wrongCount,
      percentage,
      ...attempt.context,
    });
    // getAttempt only reads props captured at mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

    const attempt = getAttempt();
    attempt.activate(currentQuestion.id);
    attempt.finalizeAnswer({
      questionId: currentQuestion.id,
      topic: currentQuestion.topic,
      questionIndex: currentIndex,
      isCorrect,
    });
    trackTopicPracticeAnswered({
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
    const shareText = `He practicado ${topicLabel} para el teórico en Cero Fallos: ${correctCount} ${correctCount === 1 ? "acierto" : "aciertos"} de ${questionCount} preguntas.\n${siteConfig.url}`;

    return (
      <QuizPage>
        <header className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Tema repasado
          </h1>
          <p className="text-sm text-muted-foreground">
            {topicLabel} · revisa el resultado y vuelve a practicar.
          </p>
        </header>

        <header
          className={`flex flex-col gap-5 p-5 sm:p-7 ${cardClass}`}
          aria-labelledby="topic-practice-result-heading"
        >
          <h2 id="topic-practice-result-heading" className="sr-only">
            Resultado de la práctica por tema
          </h2>
          <ResultSign
            fallos={wrongCount}
            status={
              passed
                ? "Práctica completada"
                : wrongCount === 0
                  ? "Sin fallos"
                  : "Sigue practicando"
            }
            tone={passed ? "pass" : wrongCount === 0 ? "pass" : "fail"}
          >
            <p className="text-base leading-relaxed text-muted-foreground">
              {correctCount} {correctCount === 1 ? "acierto" : "aciertos"} de{" "}
              {questionCount} preguntas · {percentage}&nbsp;% de aciertos
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {passed
                ? "Puedes probar con otro tema o hacer un simulacro."
                : "Repasa este tema y vuelve a practicarlo cuando quieras."}
            </p>
          </ResultSign>
        </header>

        <div className={`flex flex-col gap-3 p-5 sm:p-6 ${cardClass}`}>
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Siguiente paso
          </h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              Practicar este tema otra vez
            </button>
            <Link href="/temas" className={secondaryLinkClass}>
              Elegir otro tema
            </Link>
            <Link href="/test" className={secondaryLinkClass}>
              Hacer simulacro
            </Link>
            <Link href="/" className={secondaryLinkClass}>
              Ver mi preparación
            </Link>
            <CopyResultButton text={shareText} context="topic" />
          </div>
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
            Fallos para repasar
          </h2>
          {mistakes.length === 0 ? (
            <p className={`p-5 text-sm text-muted-foreground sm:p-6 ${cardClass}`}>
              Has acertado todas las preguntas de esta práctica.
            </p>
          ) : (
            <ul className="flex flex-col gap-4" role="list">
              {mistakes.map((mistake) => {
                const question = questionById.get(mistake.questionId);
                if (!question) return null;
                return (
                  <li
                    key={question.id}
                    className={`flex flex-col gap-4 p-6 shadow-card ${cardClass}`}
                  >
                    <p className="text-sm font-medium text-muted-foreground">
                      {topicLabel}
                    </p>
                    <p className="font-medium leading-relaxed text-foreground">
                      {question.question}
                    </p>
                    <div className="flex flex-col gap-2 text-sm">
                      <p className="rounded-xl border border-danger bg-danger-soft px-4 py-3">
                        <span className="font-semibold text-danger">
                          Tu respuesta:{" "}
                        </span>
                        {formatAttemptAnswer(question, mistake.selectedAnswerId)}
                      </p>
                      <p className="rounded-xl border border-success bg-success-soft px-4 py-3">
                        <span className="font-semibold text-success">
                          Respuesta correcta:{" "}
                        </span>
                        {formatAttemptAnswer(question, mistake.correctAnswerId)}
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

        <InternalLinksSection
          {...TOPIC_PRACTICE_LINKS}
          sourcePage={`/temas/${topic}`}
          position="topic_bottom"
        />
      </QuizPage>
    );
  }

  if (!currentQuestion) {
    return null;
  }

  const correctAnswerText = formatAttemptAnswer(
    currentQuestion,
    currentQuestion.correctAnswerId,
  );

  return (
    <QuizPage>
      <div ref={questionTopRef} className="scroll-mt-20">
        <SessionChrome
          modeLabel="Práctica por tema"
          title={`Pregunta ${currentIndex + 1} / ${questionCount}`}
          meta={topicLabel}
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
          Pregunta {currentIndex + 1} · {topicLabel}
        </p>

        <h1 className="font-heading text-xl font-extrabold leading-snug tracking-tight text-foreground sm:text-2xl">
          {currentQuestion.question}
        </h1>

        <AnswerList>
          {currentQuestion.answers.map((answer, position) => {
            const isSelected = currentAnswer?.selectedAnswerId === answer.id;
            const isCorrectAnswer =
              answer.id === currentQuestion.correctAnswerId;

            let state:
              | "default"
              | "correct"
              | "wrong"
              | "correct_reveal"
              | "dimmed" = "default";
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
                  id={`topic-practice-answer-${answer.id}`}
                  label={answerLabelAt(position)}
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
          Preguntas centradas en este tema, con explicación inmediata.
        </p>
      ) : null}

      <InternalLinksSection
        {...TOPIC_PRACTICE_LINKS}
        sourcePage={`/temas/${topic}`}
        position="topic_bottom"
      />
    </QuizPage>
  );
}