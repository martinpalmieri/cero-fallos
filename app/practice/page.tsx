import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import { PracticeClient } from "@/components/PracticeClient";
import { createExamQuestions, orderAttemptAnswers } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

const pageMeta = {
  title: "Practicar preguntas permiso B - Cero Fallos",
  description:
    "Practica preguntas del teórico del permiso B, lee la explicación al responder y guarda tu progreso en este dispositivo.",
  path: "/practice",
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

const PRACTICE_QUESTION_COUNT = 10;

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

type PracticePageProps = {
  searchParams: Promise<{ session?: string }>;
};

export default async function PracticePage({ searchParams }: PracticePageProps) {
  const { session } = await searchParams;
  const questions = createExamQuestions(getPublishedQuestions(), {
    count: PRACTICE_QUESTION_COUNT,
  });

  if (questions.length === 0) {
    return (
      <main className={`${containerClass} flex flex-1 flex-col py-12`}>
        <p className="text-muted-foreground">
          No hay preguntas disponibles para practicar.
        </p>
      </main>
    );
  }

  return <PracticeClient key={session ?? "initial"} questions={orderAttemptAnswers(questions)} />;
}
