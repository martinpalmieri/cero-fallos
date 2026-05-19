import type { Metadata } from "next";
import { ExamClient } from "@/components/ExamClient";
import { createExamQuestions } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Simulacro DGT permiso B",
  description:
    "Haz un simulacro del examen teórico del permiso B con 30 preguntas, 30 minutos y máximo 3 fallos.",
  alternates: {
    canonical: "/test",
  },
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

  return <ExamClient questions={questions} />;
}
