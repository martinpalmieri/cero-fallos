import Link from "next/link";
import { guideLocales, guidePath } from "@/lib/foreign-licences/routes";
import type { GuideId, GuideLocale } from "@/lib/foreign-licences/types";
import { GUIDE_DIR, GUIDE_UI } from "@/lib/foreign-licences/ui";

/**
 * Links to the same guide in every language it exists in, never to a
 * generic homepage. Each language name is written in its own language and
 * script, with lang/dir so screen readers pronounce it correctly.
 */
export function GuideLanguageSwitcher({ guide, locale }: { guide: GuideId; locale: GuideLocale }) {
  const locales = guideLocales(guide);
  if (locales.length < 2) return null;

  return (
    <nav aria-label={GUIDE_UI[locale].language} className="mb-6">
      <ul className="flex flex-wrap items-center gap-2">
        {locales.map((other) => {
          const name = GUIDE_UI[other].languageName;
          const common =
            "inline-flex min-h-11 items-center rounded-control border px-4 text-sm font-semibold";
          if (other === locale) {
            return (
              <li key={other}>
                <span
                  aria-current="page"
                  lang={other}
                  dir={GUIDE_DIR[other]}
                  className={`${common} border-foreground bg-primary text-primary-foreground`}
                >
                  {name}
                </span>
              </li>
            );
          }
          return (
            <li key={other}>
              <Link
                href={guidePath(guide, other) as string}
                hrefLang={other}
                lang={other}
                dir={GUIDE_DIR[other]}
                className={`${common} border-border-strong bg-surface text-foreground transition-colors hover:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground`}
              >
                {name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
