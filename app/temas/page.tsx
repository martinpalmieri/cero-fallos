import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { TopicCard } from "@/components/ui/TopicCard";
import { groupPublishedTopics } from "@/lib/questions/topicGroups";
import { getPublishedTopicRows } from "@/lib/questions/topicRows";
import { TEMAS_RESOURCES_LINKS } from "@/lib/seo/internalLinks";
import { getStudyPages } from "@/lib/seo/studyPages";
import { pageContainerClass, textLinkClass } from "@/lib/ui/layout";

const pageMeta = {
  title: "Tests por tema para el permiso B",
  description:
    "Practica señales, prioridad, velocidades, documentación, maniobras y otros temas del examen teórico del permiso B.",
  path: "/temas",
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function TopicsIndexPage() {
  const rows = getPublishedTopicRows();
  const groups = groupPublishedTopics(rows);
  const topicTests = getStudyPages().filter((page) => page.kind === "topic");

  return (
    <main className="flex flex-1 flex-col">
      <section className="border-b border-border">
        <div
          className={`${pageContainerClass} flex flex-col gap-4 py-10 sm:py-14`}
        >
          <Eyebrow>Práctica por temas</Eyebrow>
          <h1 className="font-heading text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">
            Temas del examen ({rows.length})
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Elige un tema concreto para reforzar lo que más te cuesta. Cada
            práctica son 10 preguntas con la explicación de cada respuesta.
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/test">Hacer simulacro completo</ButtonLink>
            <ButtonLink href="/practice" variant="secondary">
              Práctica rápida
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className={`${pageContainerClass} flex flex-col gap-4 py-8`}>
        <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground">
          Tests con explicación
        </h2>
        <ul className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
          {topicTests.map((page) => (
            <li key={page.slug}>
              <Link href={`/${page.slug}`} className={`inline-flex min-h-11 items-center ${textLinkClass}`}>
                {page.h1}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${pageContainerClass} flex flex-col gap-12 py-10 sm:py-14`}>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay temas disponibles para practicar.
          </p>
        ) : (
          groups.map(({ group, topics }) => (
            <div key={group.id} className="flex flex-col gap-4">
              <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                {group.label}
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {topics.map((row) => (
                  <li key={row.id}>
                    <TopicCard
                      href={`/temas/${row.id}`}
                      topicId={row.id}
                      label={row.label}
                      description={row.description}
                      count={row.count}
                      labelAs="h3"
                      track={{ kind: "topic", topic: row.id, entryPoint: "navigation" }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <section className={`${pageContainerClass} pb-14`}>
        <InternalLinksSection
          {...TEMAS_RESOURCES_LINKS}
          sourcePage="/temas"
          position="temas_resources"
        />
      </section>
    </main>
  );
}
