import { GuideExamFacts } from "@/components/guide/GuideExamFacts";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { MiniTest } from "@/components/MiniTest";
import { SeoBreadcrumbs } from "@/components/SeoBreadcrumbs";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import { TrackSeoLanding } from "@/components/TrackSeoLanding";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { getSeoRelatedLinks } from "@/lib/seo/internalLinks";
import type { SeoPageConfig } from "@/lib/seo/permisoBPages";
import { formatReviewDate } from "@/lib/seo/reviewDate";
import type { Question } from "@/lib/questions/schema";
import { getTopicLabel, getTopics } from "@/lib/questions/topics";
import {
  primaryButtonBaseClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";

const containerClass =
  "mx-auto w-full max-w-[48rem] px-4 py-10 sm:px-6 sm:py-14";

type SeoLandingPageProps = {
  config: SeoPageConfig;
  /** Server-selected questions for config.miniTest. */
  miniTestQuestions?: readonly Question[];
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

export function SeoLandingPage({ config, miniTestQuestions = [] }: SeoLandingPageProps) {
  const topics = getTopics();
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  const highlightTopics =
    config.topicHighlightIds?.flatMap((id) => {
      const topic = topicById.get(id);
      return topic ? [topic] : [];
    }) ?? [];
  const relatedLinks = getSeoRelatedLinks(config.slug);
  const showExamFacts = config.showExamFacts !== false;
  const analyticsPageType = config.analyticsPageType;
  const miniTest =
    analyticsPageType && config.miniTest && miniTestQuestions.length > 0
      ? { ...config.miniTest, pageType: analyticsPageType }
      : null;

  return (
    <main className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildFaqJsonLd(config.faqs)),
        }}
      />

      {analyticsPageType ? (
        <TrackSeoLanding pageType={analyticsPageType} slug={config.slug} />
      ) : null}

      <article className={containerClass}>
        <SeoBreadcrumbs slug={config.slug} label={config.h1} />

        <header className="mb-10">
          <h1 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {config.h1}
          </h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            {config.heroSubcopy}
          </p>
          {config.reviewedAt ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Revisado el{" "}
              <time dateTime={config.reviewedAt}>
                {formatReviewDate(config.reviewedAt)}
              </time>{" "}
              con las fuentes oficiales citadas al final.
            </p>
          ) : null}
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

        {showExamFacts ? <GuideExamFacts /> : null}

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
              {section.bullets && section.ordered ? (
                <ol>
                  {section.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 40)}>{bullet}</li>
                  ))}
                </ol>
              ) : null}
              {section.bullets && !section.ordered ? (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet.slice(0, 40)}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
              {section.officialLink ? (
                <p>
                  <ExternalLink href={section.officialLink.href}>
                    {section.officialLink.label}
                  </ExternalLink>
                </p>
              ) : null}
            </section>
          ))}

          {config.inContextCta ? (
            <section>
              <h2>Practicar este bloque</h2>
              {config.inContextCtaNote ? (
                <p>{config.inContextCtaNote}</p>
              ) : null}
              <p>
                <SeoTrackedLink
                  href={config.inContextCta.href}
                  page={config.slug}
                  position="body"
                >
                  {config.inContextCta.label}
                </SeoTrackedLink>
              </p>
            </section>
          ) : null}

          {highlightTopics.length > 0 ? (
            <section>
              <h2>Temas para practicar</h2>
              <p>
                Cada enlace abre 10 preguntas de ese bloque, con corrección al
                momento:
              </p>
              <ul className="!list-none !pl-0">
                {highlightTopics.map((topic) => (
                  <li key={topic.id}>
                    <SeoTrackedLink
                      href={`/temas/${topic.id}`}
                      page={config.slug}
                      position="body"
                    >
                      {topic.label}
                    </SeoTrackedLink>
                    {" — "}
                    {topic.description}
                  </li>
                ))}
              </ul>
              <p>
                <SeoTrackedLink
                  href="/temas"
                  page={config.slug}
                  position="body"
                >
                  Ver todos los temas
                </SeoTrackedLink>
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
                    {section.trap ? (
                      <p className="mt-3 rounded-xl border border-border bg-accent-soft px-3 py-2 text-sm">
                        <span className="font-semibold text-foreground">
                          Distinción habitual:{" "}
                        </span>
                        {section.trap}
                      </p>
                    ) : null}
                    {section.studyLinks && section.studyLinks.length > 0 ? (
                      <ul className="mt-3">
                        {section.studyLinks.map((link) => (
                          <li key={link.href}>
                            <SeoTrackedLink
                              href={link.href}
                              page={config.slug}
                              position="body"
                            >
                              {link.label}
                            </SeoTrackedLink>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <p className="mt-3">
                      <SeoTrackedLink
                        href={`/temas/${section.topicId}`}
                        page={config.slug}
                        position="body"
                      >
                        Practicar{" "}
                        {getTopicLabel(section.topicId).toLowerCase()} (10
                        preguntas)
                      </SeoTrackedLink>
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        {miniTest ? (
          <section className="mt-10 flex flex-col gap-4" aria-labelledby="resumen-mini-test-heading">
            <div className="flex flex-col gap-2">
              <h2
                id="resumen-mini-test-heading"
                className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
              >
                {miniTest.heading}
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground">
                {miniTest.intro}
              </p>
            </div>
            <MiniTest
              questions={miniTestQuestions}
              pageType={miniTest.pageType}
              slug={config.slug}
              topicPracticeHref={miniTest.resultHref}
              topicPracticeLabel={miniTest.resultLabel}
            />
          </section>
        ) : null}

        <div className="guide-prose mt-8 flex flex-col gap-8 text-base leading-relaxed text-foreground">
          {config.officialSources && config.officialSources.length > 0 ? (
            <section>
              <h2>Fuentes oficiales</h2>
              <p>
                Comprueba siempre el texto vigente. Estos enlaces son las
                referencias usadas en esta página:
              </p>
              <ul>
                {config.officialSources.map((source) => (
                  <li key={source.href}>
                    <ExternalLink href={source.href}>{source.label}</ExternalLink>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <InternalLinksSection
            {...relatedLinks}
            sourcePage={`/${config.slug}`}
            position="related_links_bottom"
            className="!mt-2"
          />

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

        <div className="mt-10 rounded-card border border-border bg-surface p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6">
          <div className="flex flex-col gap-1">
            <p className="font-heading text-lg font-extrabold tracking-tight text-foreground">
              {config.footerHeading ?? "¿Listo para practicar?"}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {config.footerSubcopy ??
                "Elige el modo que mejor encaje con tu objetivo de hoy."}
            </p>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:mt-0 sm:shrink-0 sm:flex-row sm:items-center">
            <SeoTrackedLink
              href={config.primaryCta.href}
              page={config.slug}
              position="footer"
              className={`${primaryButtonBaseClass} w-full whitespace-nowrap sm:w-auto`}
            >
              {config.primaryCta.label}
            </SeoTrackedLink>
            <SeoTrackedLink
              href={config.secondaryCta.href}
              page={config.slug}
              position="footer"
              className={`${secondaryLinkClass} whitespace-nowrap`}
            >
              {config.secondaryCta.label}
            </SeoTrackedLink>
          </div>
        </div>
      </article>
    </main>
  );
}
