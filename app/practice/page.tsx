import { PracticeClient } from "@/components/PracticeClient";
import { createExamQuestions } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

const PRACTICE_QUESTION_COUNT = 10;

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default function PracticePage() {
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

  return <PracticeClient questions={questions} />;
}
