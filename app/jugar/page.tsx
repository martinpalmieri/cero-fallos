import type { Metadata } from "next";
import { DrivingGameClient } from "@/components/DrivingGameClient";
import { createExamQuestions } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ruta de autoescuela - Cero Fallos",
  description:
    "Practica el teórico del permiso B como un juego: responde preguntas, avanza por la ruta y aprende de tus fallos.",
  alternates: {
    canonical: "/jugar",
  },
  openGraph: {
    title: "Ruta de autoescuela - Cero Fallos",
    description:
      "Practica el teórico del permiso B como un juego: responde preguntas, avanza por la ruta y aprende de tus fallos.",
    url: "/jugar",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ruta de autoescuela - Cero Fallos",
    description:
      "Practica el teórico del permiso B como un juego: responde preguntas, avanza por la ruta y aprende de tus fallos.",
  },
};

const GAME_QUESTION_POOL_SIZE = 16;

export default function JugarPage() {
  const questions = createExamQuestions(getPublishedQuestions(), {
    count: GAME_QUESTION_POOL_SIZE,
  });

  if (questions.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-12 sm:px-6 lg:px-8">
        <p className="text-muted-foreground">
          No hay preguntas disponibles para jugar.
        </p>
      </main>
    );
  }

  return <DrivingGameClient questions={questions} />;
}
