import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LocalReportsClient } from "@/components/LocalReportsClient";
import { getTopicLabel } from "@/lib/questions/topics";

export const metadata: Metadata = {
  title: "Reportes locales (dev)",
  robots: {
    index: false,
    follow: false,
  },
};

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default async function DevReportsPage() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { getAllQuestions } = await import("@/lib/questions/loadQuestions");
  const allQuestions = getAllQuestions();
  const questionRefs = allQuestions.map((question) => ({
    id: question.id,
    question: question.question,
    topicLabel: getTopicLabel(question.topic),
    sourceType: question.sourceType,
    source: question.source,
  }));

  return (
    <main className="flex flex-1 flex-col">
      <div className={`${containerClass} flex flex-col gap-6 pb-12 pt-4`}>
        <header className="flex flex-col gap-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Reportes locales
          </h1>
          <p className="text-sm text-muted-foreground">
            Esta página muestra solo reportes guardados localmente en este
            navegador. Los reportes enviados a Supabase se revisan desde la base
            de datos.
          </p>
        </header>

        <LocalReportsClient questions={questionRefs} />
      </div>
    </main>
  );
}
