"use client";

import { useEffect, useRef, useState } from "react";
import { ExamClient } from "@/components/ExamClient";
import { trackChallengeLandingViewed } from "@/lib/analytics/events";
import {
  challengeLandingCopy,
  formatDuration,
  formatWrongLabel,
} from "@/lib/challenges/copy";
import { orderAttemptAnswers } from "@/lib/questions/createExam";
import type { Question } from "@/lib/questions/schema";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";
import { cardClass, textLinkClass } from "@/lib/ui/layout";
import Link from "next/link";

type ChallengeExperienceProps = {
  questions: readonly Question[];
  challengerWrong: number;
  challengerSeconds: number;
  /** Opaque, server-derived referral id; never the raw token. */
  referralId?: string;
};

export function ChallengeExperience({
  questions,
  challengerWrong,
  challengerSeconds,
  referralId,
}: ChallengeExperienceProps) {
  const [started, setStarted] = useState(false);
  const trackedRef = useRef(false);
  const copy = challengeLandingCopy(challengerWrong);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    trackChallengeLandingViewed({
      total: questions.length,
      challenger_wrong: challengerWrong,
      referral_id: referralId,
    });
  }, [challengerWrong, questions.length, referralId]);

  if (started) {
    return (
      <ExamClient
        questions={orderAttemptAnswers(questions)}
        challenge={{ challengerWrong, challengerSeconds, referralId }}
      />
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <article className="mx-auto flex w-full max-w-[40rem] flex-col gap-6 px-4 py-10 sm:px-6 sm:py-14">
        <header className={`flex flex-col gap-4 p-6 text-center sm:p-8 ${cardClass}`}>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Reto Cero Fallos
          </p>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {copy.prompt}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground">
            {copy.lead}
          </p>
          <p className="text-sm text-muted-foreground">
            {questions.length} preguntas · {formatDuration(challengerSeconds)} ·{" "}
            {formatWrongLabel(challengerWrong)}
          </p>
          <button
            type="button"
            onClick={() => setStarted(true)}
            className={`${primaryButtonBaseClass} w-full`}
          >
            Hacer el reto
          </button>
        </header>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/test" className={textLinkClass}>
            Prefiero un simulacro nuevo
          </Link>
        </p>
      </article>
    </main>
  );
}
