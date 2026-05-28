import type { Metadata } from "next";
import { DrivingGameMount } from "@/components/game/DrivingGameMount";
import { selectGameQuestionsForRun } from "@/lib/game/selectGameQuestions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ruta de autoescuela - Cero Fallos",
  description:
    "Practica el teórico del permiso B como un juego: elige el carril correcto, avanza por la ruta y aprende de tus fallos.",
  alternates: {
    canonical: "/jugar",
  },
  openGraph: {
    title: "Ruta de autoescuela - Cero Fallos",
    description:
      "Practica el teórico del permiso B como un juego: elige el carril correcto, avanza por la ruta y aprende de tus fallos.",
    url: "/jugar",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ruta de autoescuela - Cero Fallos",
    description:
      "Practica el teórico del permiso B como un juego: elige el carril correcto, avanza por la ruta y aprende de tus fallos.",
  },
};

export default function JugarPage() {
  const questions = selectGameQuestionsForRun();

  return <DrivingGameMount questions={questions} />;
}
