import { ContentBreadcrumbs } from "@/components/ContentBreadcrumbs";
import { MiniTest } from "@/components/MiniTest";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import { TrackSeoLanding } from "@/components/TrackSeoLanding";
import type { StudyPageConfig } from "@/lib/seo/studyPages";
import type { Question } from "@/lib/questions/schema";
import {
  primaryButtonBaseClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";
import { textLinkClass } from "@/lib/ui/layout";

const containerClass =
  "mx-auto w-full max-w-[48rem] px-4 py-10 sm:px-6 sm:py-14";

type StudyLandingPageProps = {
  config: StudyPageConfig;
  questions: readonly Question[];
};

function growthIntentFor(
  href: string,
): "full_test" | "topic_practice" | undefined {
  if (href === "/test") return "full_test";
  if (href.startsWith("/temas/")) return "topic_practice";
  return undefined;
}

export function StudyLandingPage({ config, questions }: StudyLandingPageProps) {

  return (
    <main className="flex flex-1 flex-col">
      <TrackSeoLanding
        pageType={config.kind}
        slug={config.slug}
        topic={config.topicId}
      />
      <article className={containerClass}>
        <ContentBreadcrumbs
          items={[
            { href: "/", label: "Inicio" },
            { href: "/permiso-b", label: "Permiso B" },
            { label: config.h1 },
          ]}
        />

        <header className="mb-8 flex flex-col gap-4">
          <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
            {config.h1}
          </h1>
          <p className="text-lg leading-8 text-muted-foreground">{config.intro}</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <SeoTrackedLink
              href={config.topicPracticeHref}
              page={config.slug}
              position="hero"
              pageType={config.kind}
              topic={config.topicId}
              growthIntent={growthIntentFor(config.topicPracticeHref)}
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              {config.topicPracticeLabel}
            </SeoTrackedLink>
            <SeoTrackedLink
              href="/test"
              page={config.slug}
              position="hero"
              pageType={config.kind}
              topic={config.topicId}
              growthIntent="full_test"
              className={secondaryLinkClass}
            >
              Hacer simulacro
            </SeoTrackedLink>
          </div>
        </header>

        <div className="guide-prose flex flex-col gap-8 text-base leading-relaxed text-foreground">
          {config.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-3">
              <h2>{section.heading}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-10">
          <MiniTest
            questions={questions}
            pageType={config.kind}
            slug={config.slug}
            topic={config.topicId}
            topicPracticeHref={config.topicPracticeHref}
            topicPracticeLabel={config.topicPracticeLabel}
          />
        </div>

        <nav className="mt-10" aria-label="Temas relacionados">
          <h2 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
            Sigue practicando
          </h2>
          <ul className="mt-3 flex flex-col gap-1">
            {config.related.map((link) => (
              <li key={link.href}>
                <SeoTrackedLink
                  href={link.href}
                  page={config.slug}
                  position="related_links_bottom"
                  pageType={config.kind}
                  topic={config.topicId}
                  growthIntent={growthIntentFor(link.href)}
                  className={`inline-flex min-h-11 items-center ${textLinkClass}`}
                >
                  {link.label}
                </SeoTrackedLink>
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
          Cero Fallos no está afiliado a la DGT. Las explicaciones sirven para
          practicar; si una señal ordena otra cosa, manda la señal.
        </p>
      </article>
    </main>
  );
}
