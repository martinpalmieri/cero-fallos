import Link from "next/link";
import { EXCHANGE_STATUS } from "@/lib/foreign-licences/facts";
import { requireEdition } from "@/lib/foreign-licences/registry";
import { guideLocales, guidePath } from "@/lib/foreign-licences/routes";
import { PRACTICAL_GUIDE_IDS, type GuideId } from "@/lib/foreign-licences/types";
import { GUIDE_DIR, GUIDE_UI, HUB_HEADINGS, HUB_STATUS_LABELS } from "@/lib/foreign-licences/ui";
import { cardClass, interactiveCardClass } from "@/lib/ui/layout";

const GENERAL: GuideId[] = ["exchange", "eu", "no-agreement"];
const COUNTRIES: GuideId[] = [
  "ukraine",
  "morocco",
  "argentina",
  "colombia",
  "peru",
  "united-kingdom",
  "venezuela",
];

function GuideCard({ guide, locale }: { guide: GuideId; locale: "es" | "en" }) {
  const edition = requireEdition(guide, locale);
  const status = EXCHANGE_STATUS[guide];
  const otherLanguages = guideLocales(guide).filter((other) => other !== "es" && other !== "en");

  return (
    <li className="relative">
      <Link
        href={guidePath(guide, locale) as string}
        className={`flex h-full min-h-11 flex-col gap-1.5 p-4 ${cardClass} ${interactiveCardClass}`}
      >
        <span className="font-heading text-base font-extrabold leading-snug text-foreground">
          {edition.shortLabel}
        </span>
        {status !== "general" ? (
          <span
            className={`text-sm leading-snug ${status === "suspended" ? "font-semibold text-danger" : "text-muted-foreground"}`}
          >
            {HUB_STATUS_LABELS[locale][status]}
          </span>
        ) : null}
        {otherLanguages.length > 0 ? (
          <span className="text-sm text-muted-foreground">
            {otherLanguages.map((other) => (
              <span key={other} lang={other} dir={GUIDE_DIR[other]} className="me-2 inline-block">
                {GUIDE_UI[other].languageName}
              </span>
            ))}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

/** Country picker for the ES and EN hubs. Labels come from each guide's own edition. */
export function GuideCountryPicker({ locale }: { locale: "es" | "en" }) {
  const headings = HUB_HEADINGS[locale];
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="guias-pais" className="flex flex-col gap-3">
        <h2 id="guias-pais" className="font-heading text-xl font-extrabold text-foreground sm:text-2xl">
          {headings.countries}
        </h2>
        <ul className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3">
          {COUNTRIES.map((guide) => (
            <GuideCard key={guide} guide={guide} locale={locale} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="guias-practicas" className="flex flex-col gap-3">
        <h2 id="guias-practicas" className="font-heading text-xl font-extrabold text-foreground sm:text-2xl">
          {headings.practical}
        </h2>
        <ul className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:grid-cols-3">
          {PRACTICAL_GUIDE_IDS.map((guide) => (
            <GuideCard key={guide} guide={guide} locale={locale} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="guias-generales" className="flex flex-col gap-3">
        <h2 id="guias-generales" className="font-heading text-xl font-extrabold text-foreground sm:text-2xl">
          {headings.general}
        </h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {GENERAL.map((guide) => (
            <GuideCard key={guide} guide={guide} locale={locale} />
          ))}
        </ul>
      </section>
    </div>
  );
}
