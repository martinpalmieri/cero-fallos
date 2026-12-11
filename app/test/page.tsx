import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import { ExamClient } from "@/components/ExamClient";
import { createExamQuestions, orderAttemptAnswers } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

const pageMeta = {
  title: "Simulacro permiso B - Cero Fallos",
  description:
    "Haz un simulacro tipo DGT de 30 preguntas y repasa tus fallos al terminar.",
  path: "/test",
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default function TestPage() {
  const questions = createExamQuestions(getPublishedQuestions(), {
    count: 30,
  });

  if (questions.length === 0) {
    return (
      <main className={`${containerClass} flex flex-1 flex-col py-12`}>
        <p className="text-muted-foreground">
          No hay preguntas disponibles para el simulacro.
        </p>
      </main>
    );
  }

  // A new question set is a new exam: remount so "Hacer otro simulacro"
  // starts a fresh attempt instead of reusing the finished state.
  return (
    <ExamClient
      key={questions.map((question) => question.id).join(",")}
      questions={orderAttemptAnswers(questions)}
    />
  );
}
