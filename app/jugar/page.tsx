import type { Metadata } from "next";
import { buildShareMetadata, shareImages } from "@/lib/seo/shareMetadata";
import { DrivingGameMount } from "@/components/game/DrivingGameMount";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { selectGameQuestionsForRun } from "@/lib/game/selectGameQuestions";

export const dynamic = "force-dynamic";

const pageMeta = {
  title: "Ruta de autoescuela - Cero Fallos",
  description:
    "Practica el teórico del permiso B como un juego: elige el carril correcto, avanza por la ruta y aprende de tus fallos.",
  path: "/jugar",
  image: shareImages.game,
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
  ...(JUGAR_PUBLIC_LINKS
    ? {}
    : { robots: { index: false, follow: false } }),
};

export default function JugarPage() {
  const questions = selectGameQuestionsForRun();

  return <DrivingGameMount questions={questions} />;
}
