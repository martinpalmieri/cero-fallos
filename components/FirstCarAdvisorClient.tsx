"use client";

import { useCallback, useRef, useState } from "react";
import { beginAttemptScope, isAttemptCollectable } from "@/lib/analytics/client";
import {
  AVOID_HINTS,
  BUYING_CHECKLIST,
  FIRST_CAR_PROFILES,
  QUIZ_QUESTIONS,
  getRecommendedProfiles,
  type FirstCarProfile,
  type QuizAnswers,
} from "@/lib/first-car/recommendations";
import {
  trackFirstCarCtaClicked,
  trackFirstCarQuizCompleted,
  trackFirstCarQuizStarted,
} from "@/lib/analytics/events";

type QuizStep = "intro" | "questions" | "results";

const initialAnswers: Partial<QuizAnswers> = {};

export function FirstCarAdvisorClient() {
  const [step, setStep] = useState<QuizStep>("intro");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>(initialAnswers);
  const [results, setResults] = useState<FirstCarProfile[] | null>(null);

  const currentQuestion = QUIZ_QUESTIONS[questionIndex];

  // Consent scope of the current quiz run: its completion is sent only if
  // the run started in the consent period that is still current.
  const quizScopeRef = useRef<string | null>(null);

  const startQuiz = useCallback(() => {
    quizScopeRef.current = beginAttemptScope();
    trackFirstCarQuizStarted();
    setStep("questions");
    setQuestionIndex(0);
    setAnswers({});
    setResults(null);
  }, []);

  const selectAnswer = useCallback(
    (value: string) => {
      if (!currentQuestion) return;

      const key = currentQuestion.id;
      const nextAnswers = { ...answers, [key]: value } as Partial<QuizAnswers>;
      setAnswers(nextAnswers);

      if (questionIndex < QUIZ_QUESTIONS.length - 1) {
        setQuestionIndex((i) => i + 1);
        return;
      }

      const fullAnswers = nextAnswers as QuizAnswers;
      const recommended = getRecommendedProfiles(fullAnswers);
      setResults(recommended);
      setStep("results");
      if (isAttemptCollectable(quizScopeRef.current ?? undefined)) trackFirstCarQuizCompleted({
        budget: fullAnswers.budget,
        useCase: fullAnswers.useCase,
        confidence: fullAnswers.confidence,
        fuel: fullAnswers.fuel,
        priority: fullAnswers.priority,
        resultIds: recommended.map((profile) => profile.id).join(","),
      });
    },
    [answers, currentQuestion, questionIndex],
  );

  const goBack = useCallback(() => {
    if (questionIndex > 0) {
      setQuestionIndex((i) => i - 1);
      const key = QUIZ_QUESTIONS[questionIndex].id;
      const next = { ...answers };
      delete next[key];
      setAnswers(next);
    } else {
      setStep("intro");
      setAnswers({});
    }
  }, [answers, questionIndex]);

  const restart = useCallback(() => {
    setStep("intro");
    setQuestionIndex(0);
    setAnswers({});
    setResults(null);
  }, []);

  if (step === "intro") {
    return (
      <div className="flex flex-col gap-4">
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          Cinco preguntas rápidas para orientarte con modelos sensatos según tu
          presupuesto, uso y prioridades. No es una valoración profesional ni
          precios en tiempo real.
        </p>
        <button
          type="button"
          onClick={startQuiz}
          className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-primary-hover bg-primary px-6 text-sm font-bold text-primary-foreground transition-opacity hover:bg-primary-hover sm:w-fit"
        >
          Empezar recomendador
        </button>
      </div>
    );
  }

  if (step === "questions" && currentQuestion) {
    const selected = answers[currentQuestion.id];

    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-muted-foreground">
            Pregunta {questionIndex + 1} de {QUIZ_QUESTIONS.length}
          </p>
          <button
            type="button"
            onClick={goBack}
            className="cursor-pointer text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            {questionIndex === 0 ? "Cancelar" : "Atrás"}
          </button>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full bg-border"
          role="progressbar"
          aria-valuenow={questionIndex + 1}
          aria-valuemin={1}
          aria-valuemax={QUIZ_QUESTIONS.length}
          aria-label="Progreso del cuestionario"
        >
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{
              width: `${((questionIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
            }}
          />
        </div>
        <fieldset className="flex flex-col gap-4">
          <legend className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
            {currentQuestion.question}
          </legend>
          <div className="flex flex-col gap-2 sm:grid sm:grid-cols-2">
            {currentQuestion.options.map((option) => {
              const isSelected = selected === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => selectAnswer(option.value)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-11 w-full cursor-pointer items-center rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors ${
                    isSelected
                      ? "border-primary bg-warning-soft text-foreground ring-2 ring-primary ring-offset-2"
                      : "border-border bg-surface text-foreground hover:border-foreground/30 hover:bg-muted/30"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    );
  }

  if (step === "results" && results) {
    return (
      <div className="flex flex-col gap-8">
        <div className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            Tu perfil
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Según tus respuestas, estos tres modelos encajan como orientación
            para un primer coche. Compara precios, revisa el historial y usa la
            checklist antes de decidir.
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-4 cursor-pointer text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Volver a hacer el cuestionario
          </button>
        </div>

        <ul className="grid gap-4 lg:grid-cols-3">
          {results.map((profile) => (
            <li key={profile.id}>
              <ProfileCard profile={profile} />
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-border bg-surface p-6">
          <h3 className="font-heading text-lg font-semibold text-foreground">
            Qué evitar
          </h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            {AVOID_HINTS.map((hint) => (
              <li key={hint}>{hint}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border bg-accent/30 p-6">
          <h3 className="font-heading text-lg font-semibold text-foreground">
            Checklist rápida
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {BUYING_CHECKLIST.slice(0, 6).map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 text-sm text-muted-foreground"
              >
                <span className="mt-0.5 font-bold text-foreground" aria-hidden>
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            <a
              href="#checklist"
              className="cursor-pointer font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
            >
              Ver checklist completa ↓
            </a>
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href="#revisar-anuncio"
            onClick={() =>
              trackFirstCarCtaClicked({ source: "quiz_result" })
            }
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-primary-hover bg-primary px-5 text-sm font-bold text-primary-foreground transition-opacity hover:bg-primary-hover sm:w-auto"
          >
            Revisar un anuncio (próximamente)
          </a>
          <button
            type="button"
            onClick={restart}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-foreground bg-surface px-5 text-sm font-bold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/30 sm:w-auto"
          >
            Repetir cuestionario
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function ProfileCard({ profile }: { profile: FirstCarProfile }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-5">
      <div>
        <h3 className="font-heading text-lg font-semibold text-foreground">
          {profile.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {profile.shortDescription}
        </p>
      </div>
      <div className="rounded-xl bg-accent/40 px-3 py-2">
        <p className="text-sm font-semibold text-foreground">
          Primer coche score: {profile.firstCarScore}/100
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {profile.scoreChips.map((chip) => (
            <span
              key={chip}
              className="inline-flex rounded-lg bg-surface px-2 py-0.5 text-xs font-medium text-foreground"
            >
              {chip}
            </span>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Score orientativo basado en coste, facilidad de uso, mantenimiento y
          sentido común para un primer coche.
        </p>
      </div>
      <dl className="flex flex-col gap-2 text-sm">
        <div>
          <dt className="font-medium text-foreground">Presupuesto orientativo</dt>
          <dd className="text-muted-foreground">{profile.budgetRange}</dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Ideal para</dt>
          <dd className="text-muted-foreground">{profile.bestFor.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-medium text-foreground">Coste mensual orientativo</dt>
          <dd className="text-muted-foreground">{profile.estimatedMonthlyCost}</dd>
        </div>
      </dl>
      <div>
        <p className="text-sm font-medium text-foreground">Vigila</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {profile.watchOutFor.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

export function FirstCarProfilesGrid() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FIRST_CAR_PROFILES.map((profile) => (
        <li key={profile.id}>
          <ProfileCard profile={profile} />
        </li>
      ))}
    </ul>
  );
}
