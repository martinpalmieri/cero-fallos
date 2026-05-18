import { ExamClient } from "@/components/ExamClient";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default function TestPage() {
  const questions = getPublishedQuestions().slice(0, 30);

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
