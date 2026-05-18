import Link from "next/link";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getTopicLabel } from "@/lib/questions/topics";

export default function TestPage() {
  const pool = getPublishedQuestions();
  const questions = pool.slice(0, 30);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-10 sm:py-16">
      <header className="flex flex-col gap-2">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
        >
          ← Volver
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Simulacro DGT
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          30 preguntas · 30 minutos · máximo 3 fallos
        </p>
      </header>

      <ol className="flex flex-col gap-6">
        {questions.map((q, index) => (
          <li
            key={q.id}
            className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span className="font-mono">#{index + 1}</span>
              <span>{getTopicLabel(q.topic)}</span>
            </div>
            <p className="text-base font-medium text-zinc-900 dark:text-zinc-50">
              {q.question}
            </p>
            <ul className="flex flex-col gap-2">
              {q.answers.map((a) => (
                <li
                  key={a.id}
                  className="flex gap-3 rounded-md border border-zinc-200 px-3 py-2 text-sm text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
                >
                  <span className="font-mono font-semibold text-zinc-500 dark:text-zinc-400">
                    {a.id}
                  </span>
                  <span>{a.text}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </main>
  );
}
