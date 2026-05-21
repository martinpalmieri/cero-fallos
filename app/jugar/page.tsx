import type { Metadata } from "next";
import { DrivingGameClient } from "@/components/DrivingGameClient";
import { createExamQuestions } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Juego para practicar el teórico del permiso B | Cero Fallos",
  description:
    "Practica preguntas tipo DGT en una ruta de autoescuela: responde, avanza y repasa tus fallos con explicaciones.",
  alternates: {
    canonical: "/jugar",
  },
};

const GAME_QUESTION_COUNT = 10;

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default function JugarPage() {
  const questions = createExamQuestions(getPublishedQuestions(), {
    count: GAME_QUESTION_COUNT,
  });

  if (questions.length === 0) {
    return (
      <main className={`${containerClass} flex flex-1 flex-col py-12`}>
        <p className="text-muted-foreground">
          No hay preguntas disponibles para jugar.
        </p>
      </main>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <DrivingGameClient questions={questions} />
    </div>
  );
}
