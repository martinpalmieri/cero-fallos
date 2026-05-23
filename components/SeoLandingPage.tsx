import Link from "next/link";
import { GuideExamFacts } from "@/components/guide/GuideExamFacts";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import type { SeoPageConfig } from "@/lib/seo/permisoBPages";
import { getTopicLabel, getTopics } from "@/lib/questions/topics";
import {
  primaryButtonBaseClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";

const containerClass = "mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8";

const coreLinks = [
  { href: "/practice", label: "Practicar preguntas" },
  { href: "/test", label: "Simulacro" },
  { href: "/temas", label: "Temas" },
  { href: "/mistakes", label: "Repasar fallos" },
  { href: "/jugar", label: "Ruta de autoescuela" },
] as const;

type SeoLandingPageProps = {
  config: SeoPageConfig;
};

function buildFaqJsonLd(faqs: SeoPageConfig["faqs"]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function SeoLandingPage({ config }: SeoLandingPageProps) {
  const topics = getTopics();
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const highlightTopics =
    config.topicHighlightIds?.flatMap((id) => {
      const topic = topicById.get(id);
      return topic ? [topic] : [];
    }) ?? [];

  return (
    <main className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(config.faqs)),
        }}
      />

      <article className={containerClass}>
        <header className="mb-10">
          <h1 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {config.h1}
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            {config.heroSubcopy}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SeoTrackedLink
              href={config.primaryCta.href}
              page={config.slug}
              position="hero"
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              {config.primaryCta.label}
            </SeoTrackedLink>
            <SeoTrackedLink
              href={config.secondaryCta.href}
              page={config.slug}
              position="hero"
              className={secondaryLinkClass}
            >
              {config.secondaryCta.label}
            </SeoTrackedLink>
          </div>
        </header>

        <GuideExamFacts />

        <div className="guide-prose mt-10 flex flex-col gap-8 text-base leading-relaxed text-foreground">
          <section>
            <h2>{config.explanation.heading}</h2>
            {config.explanation.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </section>

          <section>
            <h2>{config.practiceHeading}</h2>
            <ul>
              {config.practiceBullets.map((bullet) => (
                <li key={bullet.slice(0, 40)}>{bullet}</li>
              ))}
            </ul>
          </section>

          {config.bodySections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
              {section.bullets ? (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 40)}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          {highlightTopics.length > 0 ? (
            <section>
              <h2>Temas para practicar</h2>
              <p>
                Refuerza los bloques que más salen en el teórico con preguntas
                filtradas por tema:
              </p>
              <ul className="!list-none !pl-0">
                {highlightTopics.map((topic) => (
                  <li key={topic.id}>
                    <Link href={`/temas/${topic.id}`}>
                      {topic.label}
                    </Link>
                    {" — "}
                    {topic.description}
                  </li>
                ))}
              </ul>
              <p>
                <Link href="/temas">Ver todos los temas</Link>
              </p>
            </section>
          ) : null}

          {config.summarySections ? (
            <section>
              <h2>Temas clave del teórico</h2>
              <div className="flex flex-col gap-6">
                {config.summarySections.map((section) => (
                  <div
                    key={section.title}
                    className="rounded-card border border-border bg-surface p-5"
                  >
                    <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
                      {section.title}
                    </h3>
                    <ul className="mt-3">
                      {section.bullets.map((bullet) => (
                        <li key={bullet.slice(0, 40)}>{bullet}</li>
                      ))}
                    </ul>
                    <p className="mt-3">
                      <Link href={`/temas/${section.topicId}`}>
                        Practicar {getTopicLabel(section.topicId).toLowerCase()}
                      </Link>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {config.relatedPages.length > 0 ? (
            <section>
              <h2>Páginas relacionadas</h2>
              <ul>
                {config.relatedPages.map((related) => (
                  <li key={related.slug}>
                    <Link href={`/${related.slug}`}>{related.label}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section>
            <h2>Empieza a practicar</h2>
            <ul>
              {coreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Preguntas frecuentes</h2>
            <div className="flex flex-col gap-6">
              {config.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="font-heading text-base font-bold text-foreground">
                    {faq.question}
                  </h3>
                  <p className="mt-2">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>

          {config.disclaimer ? (
            <p className="text-sm text-muted-foreground">{config.disclaimer}</p>
          ) : null}
        </div>

        <div className="mt-10 rounded-card border border-border bg-accent-soft p-6 sm:p-8">
          <p className="font-heading text-xl font-bold tracking-tight text-foreground">
            ¿Listo para practicar?
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Elige el modo que mejor encaje con tu objetivo de hoy.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SeoTrackedLink
              href={config.primaryCta.href}
              page={config.slug}
              position="footer"
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              {config.primaryCta.label}
            </SeoTrackedLink>
            <SeoTrackedLink
              href={config.secondaryCta.href}
              page={config.slug}
              position="footer"
              className={secondaryLinkClass}
            >
              {config.secondaryCta.label}
            </SeoTrackedLink>
          </div>
        </div>
      </article>
    </main>
  );
}
