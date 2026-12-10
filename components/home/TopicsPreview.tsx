import { TrackedLink } from "@/components/analytics/TrackedLink";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopicCard } from "@/components/ui/TopicCard";
import type { PublishedTopicRow } from "@/lib/questions/topicRows";
import { pageContainerClass } from "@/lib/ui/layout";

/** Fewer cards on the homepage keeps the preview scannable (Option B). */
const PREVIEW_COUNT = 6;

type TopicsPreviewProps = {
  topics: readonly PublishedTopicRow[];
};

export function TopicsPreview({ topics }: TopicsPreviewProps) {
  if (topics.length === 0) return null;

  const preview = topics.slice(0, PREVIEW_COUNT);
  const rest = topics.slice(PREVIEW_COUNT);

  return (
    <section
      id="temas"
      aria-labelledby="temas-heading"
      className="scroll-mt-20 py-10 sm:py-14"
    >
      <div className={pageContainerClass}>
        <SectionHeader
          id="temas-heading"
          eyebrow="Práctica por temas"
          title={`Temas del examen (${topics.length})`}
          description="Elige un tema y haz 10 preguntas con la explicación de cada respuesta."
          action={{ href: "/temas", label: "Ver todos los temas" }}
        />

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {preview.map((topic) => (
            <li key={topic.id}>
              <TopicCard
                href={`/temas/${topic.id}`}
                topicId={topic.id}
                label={topic.label}
                count={topic.count}
                track={{ kind: "topic", topic: topic.id, entryPoint: "home" }}
              />
            </li>
          ))}
        </ul>

        {rest.length > 0 ? (
          <nav
            aria-labelledby="mas-temas-heading"
            className="mt-6 border-t border-border pt-5"
          >
            <h3
              id="mas-temas-heading"
              className="text-sm font-bold text-foreground"
            >
              Más temas
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-5">
              {rest.map((topic) => (
                <li key={topic.id}>
                  <TrackedLink
                    href={`/temas/${topic.id}`}
                    track={{ kind: "topic", topic: topic.id, entryPoint: "home" }}
                    className="inline-flex min-h-10 items-center text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                  >
                    {topic.label}
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
