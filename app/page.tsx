import Link from "next/link";
import { getQuestionStats } from "@/lib/questions/stats";
import { getTopicLabel } from "@/lib/questions/topics";

const statusLabels: Record<string, string> = {
  draft: "Borrador",
  reviewed: "Revisada",
  published: "Publicada",
  archived: "Archivada",
  reference_only: "Solo referencia",
};

export default function Home() {
  const stats = getQuestionStats();

  const topicRows = Object.entries(stats.byTopic).sort(
    ([, a], [, b]) => b - a,
  );
  const statusRows = Object.entries(stats.byStatus).sort(
    ([, a], [, b]) => b - a,
  );

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-5 py-10 sm:py-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Test Permiso B
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400">
          Banco de preguntas para repasar el examen teórico de la DGT.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <Stat label="Preguntas totales" value={stats.total} />
        <Stat label="Usables en test" value={stats.usableForTests} />
      </section>

      <Link
        href="/test"
        className="inline-flex h-12 items-center justify-center rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Empezar simulacro
      </Link>

      <Section title="Preguntas por tema">
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {topicRows.map(([topicId, count]) => (
            <li
              key={topicId}
              className="flex items-center justify-between py-2 text-sm"
            >
              <span className="text-zinc-700 dark:text-zinc-300">
                {getTopicLabel(topicId)}
              </span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                {count}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Preguntas por estado">
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {statusRows.map(([status, count]) => (
            <li
              key={status}
              className="flex items-center justify-between py-2 text-sm"
            >
              <span className="text-zinc-700 dark:text-zinc-300">
                {statusLabels[status] ?? status}
              </span>
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                {count}
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950">
      <span className="text-xs uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </span>
      <span className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
        {value}
      </span>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {title}
      </h2>
      {children}
    </section>
  );
}
