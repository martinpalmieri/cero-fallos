import type { Question } from "@/lib/questions/schema";

type QuestionCardProps = {
  question: Question;
  index: number;
  topicLabel: string;
};

export function QuestionCard({
  question,
  index,
  topicLabel,
}: QuestionCardProps) {
  return (
    <article className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span className="font-medium">Pregunta {index}</span>
        <span>{topicLabel}</span>
      </div>

      <p className="text-lg font-medium leading-relaxed text-foreground sm:text-xl">
        {question.question}
      </p>

      <ul className="flex flex-col gap-3" role="list">
        {question.answers.map((answer) => (
          <li key={answer.id}>
            <div
              className="flex w-full items-start gap-4 rounded-xl border border-border bg-background px-4 py-4 text-left text-base transition-colors"
              aria-disabled="true"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold text-foreground">
                {answer.id}
              </span>
              <span className="pt-1 leading-relaxed text-foreground">
                {answer.text}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
