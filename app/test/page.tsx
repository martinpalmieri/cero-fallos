import { QuestionCard } from "@/components/QuestionCard";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getTopicLabel } from "@/lib/questions/topics";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export default function TestPage() {
  const questions = getPublishedQuestions().slice(0, 30);
  const current = questions[0];

  if (!current) {
    return (
      <main className={`${containerClass} flex flex-1 flex-col py-12`}>
        <p className="text-muted-foreground">
          No hay preguntas disponibles para el simulacro.
        </p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <div className={`${containerClass} flex flex-col gap-8 pb-12 pt-4`}>
        <header className="flex flex-col gap-1">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Simulacro DGT
          </h1>
          <p className="text-sm text-muted-foreground">
            30 preguntas · 30 minutos · máximo 3 fallos
          </p>
        </header>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-surface-strong px-4 py-3 text-white sm:px-6">
          <span className="text-sm font-semibold">Pregunta 1/30</span>
          <span className="rounded-lg bg-white/15 px-3 py-1 font-mono text-sm font-semibold tabular-nums">
            30:00
          </span>
        </div>

        <QuestionCard
          question={current}
          index={1}
          topicLabel={getTopicLabel(current.topic)}
        />

        <p className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
          Durante el simulacro no verás si acertaste o fallaste. Al terminar
          podrás repasar tus errores.
        </p>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Preguntas del simulacro
          </h2>
          <ol className="flex flex-col gap-2">
            {questions.map((q, i) => {
              const num = i + 1;
              const isActive = num === 1;
              return (
                <li
                  key={q.id}
                  className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-surface"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`line-clamp-2 font-medium ${
                        isActive ? "text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {q.question}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {getTopicLabel(q.topic)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}
