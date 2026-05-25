import type { Metadata } from "next";
import Link from "next/link";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { TEMAS_RESOURCES_LINKS } from "@/lib/seo/internalLinks";
import { TopicIconChip } from "@/lib/ui/icons";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getTopicLabel } from "@/lib/questions/topics";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Tests por tema para el permiso B",
  description:
    "Practica señales, prioridad, velocidades, documentación, maniobras y otros temas del examen teórico del permiso B.",
  alternates: {
    canonical: "/temas",
  },
};

type TopicRow = {
  id: string;
  label: string;
  count: number;
};

function getTopicRows(): TopicRow[] {
  const counts = new Map<string, number>();
  for (const question of getPublishedQuestions()) {
    counts.set(question.topic, (counts.get(question.topic) ?? 0) + 1);
  }

  const rows: TopicRow[] = [];
  for (const [id, count] of counts) {
    rows.push({ id, label: getTopicLabel(id), count });
  }

  rows.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label, "es");
  });

  return rows;
}

export default function TopicsIndexPage() {
  const rows = getTopicRows();

  return (
    <main className="flex flex-1 flex-col">
      <section className={`${containerClass} pb-8 pt-4 sm:pt-8`}>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Practicar por temas
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Elige un tema concreto para reforzar lo que más te cuesta.
          </p>
          <div>
            <Link
              href="/test"
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30"
            >
              Hacer simulacro completo
            </Link>
          </div>
        </div>
      </section>

      <section className={`${containerClass} pb-12`}>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay temas disponibles para practicar.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={`/temas/${row.id}`}
                  className="flex min-h-[5.5rem] flex-col gap-3 rounded-card border border-border bg-surface p-4 shadow-soft transition-colors hover:border-border-strong hover:bg-muted/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <TopicIconChip topicId={row.id} />
                    <span className="font-heading rounded-full bg-muted px-3 py-1 text-xs font-bold tabular-nums text-muted-foreground">
                      {row.count}
                    </span>
                  </div>
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {row.label}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {row.count} {row.count === 1 ? "pregunta" : "preguntas"}
                  </p>
                  <span className="mt-auto inline-flex w-fit items-center text-sm font-semibold text-primary">
                    Practicar tema →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={`${containerClass} pb-12`}>
        <InternalLinksSection
          {...TEMAS_RESOURCES_LINKS}
          sourcePage="/temas"
          position="temas_resources"
        />
      </section>
    </main>
  );
}
