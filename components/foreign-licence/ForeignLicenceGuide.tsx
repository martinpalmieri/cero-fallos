import Link from "next/link";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import { TrackSeoLanding } from "@/components/TrackSeoLanding";
import { GuideCountryPicker } from "@/components/foreign-licence/GuideCountryPicker";
import { OfficialCtaLink } from "@/components/foreign-licence/OfficialCtaLink";
import { GuideLanguageSwitcher } from "@/components/foreign-licence/GuideLanguageSwitcher";
import { BidiLabel, GuideBlocks, sourceHrefLang } from "@/components/foreign-licence/GuideRichText";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { formatGuideDate, GUIDES_REVIEWED_AT } from "@/lib/foreign-licences/facts";
import { editionSources, getEdition, requireEdition } from "@/lib/foreign-licences/registry";
import { guidePath } from "@/lib/foreign-licences/routes";
import { sourceHost, sourceLabel, sourceUrl } from "@/lib/foreign-licences/sources";
import type { GuideCta, GuideEdition, GuideId, GuideLocale } from "@/lib/foreign-licences/types";
import { GUIDE_DIR, GUIDE_UI } from "@/lib/foreign-licences/ui";
import { siteConfig } from "@/lib/site";
import { buttonClass } from "@/lib/ui/buttonClasses";

const containerClass = "mx-auto w-full max-w-[48rem] px-4 py-8 sm:px-6 sm:py-14";

type Crumb = { href: string; label: string };

function breadcrumbs(edition: GuideEdition): Crumb[] {
  const { locale, guide } = edition;
  const home: Crumb = { href: "/", label: locale === "es" ? "Inicio" : siteConfig.name };
  const self: Crumb = { href: guidePath(guide, locale) as string, label: edition.shortLabel };
  if (guide === "hub") return [home, self];
  // Ukrainian and Arabic have no hub of their own: two levels only.
  const hub = getEdition("hub", locale);
  if (!hub) return [home, self];
  return [home, { href: guidePath("hub", locale) as string, label: hub.shortLabel }, self];
}

function breadcrumbJsonLd(items: Crumb[]) {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${base}${item.href}`,
    })),
  };
}

function Breadcrumbs({ items, locale }: { items: Crumb[]; locale: GuideLocale }) {
  return (
    <nav aria-label={GUIDE_UI[locale].breadcrumbLabel} className="mb-5 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.href} className="inline-flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden className="text-border-strong">
                  /
                </span>
              ) : null}
              {isLast ? (
                <span aria-current="page" className="font-medium text-foreground">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-sm font-medium transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function CtaLink({
  cta,
  edition,
  variant,
}: {
  cta: GuideCta;
  edition: GuideEdition;
  variant: "primary" | "secondary";
}) {
  const { guide, locale } = edition;
  const className = `${buttonClass({ variant, size: "lg" })} w-full text-center sm:w-auto`;
  const ui = GUIDE_UI[locale];
  switch (cta.kind) {
    case "official":
      return (
        <OfficialCtaLink
          href={sourceUrl(cta.source, locale)}
          hrefLang={sourceHrefLang(cta.source, locale)}
          className={className}
          guide={guide}
          locale={locale}
          source={cta.source}
        >
          {cta.label ?? ui.dgtProcedure}
        </OfficialCtaLink>
      );
    case "practice":
      // The study app is Spanish only; the label says so in every language.
      // Same SEO entry-point attribution as other editorial pages.
      return (
        <SeoTrackedLink
          href="/practice"
          hrefLang={locale === "es" ? undefined : "es"}
          page={guidePath(guide, locale) as string}
          position="hero"
          className={className}
        >
          {ui.practiceCta}
        </SeoTrackedLink>
      );
  }
}

/**
 * Related guides in the page language. For Ukrainian and Arabic, which have
 * no other guides, link the English and Spanish editions under their own
 * titles (marked with their language) instead of inventing translations.
 */
function RelatedGuides({ edition }: { edition: GuideEdition }) {
  const { locale } = edition;
  const links: { href: string; title: string; lang: GuideLocale }[] = [];
  for (const guide of edition.related) {
    const same = getEdition(guide, locale);
    if (same) {
      links.push({ href: guidePath(guide, locale) as string, title: same.title, lang: locale });
      continue;
    }
    for (const fallback of ["en", "es"] as const) {
      if (fallback === locale) continue;
      links.push({
        href: guidePath(guide, fallback) as string,
        title: requireEdition(guide, fallback).title,
        lang: fallback,
      });
    }
  }
  if (links.length === 0) return null;

  return (
    <section aria-labelledby="otras-guias" className="mt-12 border-t border-border pt-8">
      <h2 id="otras-guias" className="font-heading text-xl font-extrabold text-foreground">
        {GUIDE_UI[locale].relatedGuides}
      </h2>
      <ul className="mt-4 flex flex-col gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              hrefLang={link.lang === locale ? undefined : link.lang}
              lang={link.lang === locale ? undefined : link.lang}
              dir={link.lang === locale ? undefined : GUIDE_DIR[link.lang]}
              className="inline-flex min-h-11 items-center font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground"
            >
              {link.title}
              {link.lang === locale ? null : (
                <span className="ms-2 text-sm font-normal text-muted-foreground no-underline">
                  ({GUIDE_UI[link.lang].languageName})
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function OfficialSources({ edition }: { edition: GuideEdition }) {
  const { locale } = edition;
  return (
    <section id="fuentes" aria-labelledby="fuentes-titulo" className="mt-12 scroll-mt-20 border-t border-border pt-8">
      <h2 id="fuentes-titulo" className="font-heading text-xl font-extrabold text-foreground">
        {GUIDE_UI[locale].officialSources}
      </h2>
      <ul className="mt-4 flex flex-col gap-3">
        {editionSources(edition).map((id) => (
          <li key={id} className="text-sm leading-relaxed">
            <ExternalLink
              href={sourceUrl(id, locale)}
              hrefLang={sourceHrefLang(id, locale)}
              locale={locale}
              className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground"
            >
              <BidiLabel text={sourceLabel(id, locale)} locale={locale} />
            </ExternalLink>{" "}
            <bdi dir="ltr" className="text-muted-foreground">
              ({sourceHost(id, locale)})
            </bdi>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Shared layout for every foreign licence guide in every language. Server
 * rendered; client islands only for the landing view, CTA clicks and the
 * two practical tools. The page language and direction are set
 * on <main>: the root layout, header and footer stay Spanish (header and
 * footer carry lang="es"). <html lang> remains "es"; see
 * docs/foreign-licence-guides.md, "Future accessibility work".
 */
export function ForeignLicenceGuide({
  guide,
  locale,
  fontClassName = "",
}: {
  guide: GuideId;
  locale: GuideLocale;
  /** Overrides --font-body inside <main>, e.g. Inter with Cyrillic for Ukrainian. */
  fontClassName?: string;
}) {
  const edition = requireEdition(guide, locale);
  const ui = GUIDE_UI[locale];
  const crumbs = breadcrumbs(edition);
  const reviewed = formatGuideDate(GUIDES_REVIEWED_AT, locale);

  return (
    <main lang={locale} dir={GUIDE_DIR[locale]} className={`foreign-guide flex flex-1 flex-col font-sans ${fontClassName}`}>
      {/* Consented landing view: public guide id and page language only. */}
      <TrackSeoLanding pageType="guide" slug={`${guide}-${locale}`} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }}
      />
      <article className={containerClass}>
        <Breadcrumbs items={crumbs} locale={locale} />
        <GuideLanguageSwitcher guide={guide} locale={locale} />

        <header className="flex flex-col gap-3">
          <h1 className="font-heading text-[1.75rem] font-extrabold leading-tight text-foreground sm:text-4xl">
            {edition.title}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {ui.lastReviewed}: <time dateTime={GUIDES_REVIEWED_AT}>{reviewed}</time>
            <span aria-hidden> · </span>
            <a href="#fuentes" className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4">
              {ui.officialSources}
            </a>
          </p>
        </header>

        <div className="foreign-guide-answer mt-6 flex flex-col gap-3 rounded-card border border-border border-s-4 border-s-primary bg-surface p-5 text-base leading-relaxed text-foreground sm:p-6 sm:text-lg">
          <GuideBlocks blocks={edition.answer} locale={locale} />
        </div>

        {edition.primaryCta ? (
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <CtaLink cta={edition.primaryCta} edition={edition} variant="primary" />
            {edition.secondaryCta ? (
              <CtaLink cta={edition.secondaryCta} edition={edition} variant="secondary" />
            ) : null}
          </div>
        ) : null}

        <div className="foreign-guide-body mt-8 flex flex-col gap-4 text-base leading-relaxed text-foreground">
          <GuideBlocks blocks={edition.body} locale={locale} />
        </div>

        {guide === "hub" && (locale === "es" || locale === "en") ? (
          <div className="mt-8">
            <GuideCountryPicker locale={locale} />
          </div>
        ) : null}

        {edition.appendix ? (
          <div className="foreign-guide-body mt-10 flex flex-col gap-4 text-base leading-relaxed text-foreground">
            <GuideBlocks blocks={edition.appendix} locale={locale} />
          </div>
        ) : null}

        <p className="mt-10 rounded-card border border-border bg-muted p-4 text-sm leading-relaxed text-foreground">
          {ui.generalInformation}
        </p>

        <RelatedGuides edition={edition} />
        <OfficialSources edition={edition} />
      </article>
    </main>
  );
}
