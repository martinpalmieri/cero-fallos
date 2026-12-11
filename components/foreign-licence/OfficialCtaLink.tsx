"use client";

import type { ReactNode } from "react";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { trackForeignGuideOfficialLinkClicked } from "@/lib/analytics/events";
import type { GuideId, GuideLocale, SourceId } from "@/lib/foreign-licences/types";

/**
 * A guide's primary or secondary official CTA. Plain external link: the
 * destination URL is never changed and never sent. The click event carries
 * three fixed ids only, and only with consent (captureEvent).
 */
export function OfficialCtaLink({
  href,
  hrefLang,
  className,
  guide,
  locale,
  source,
  children,
}: {
  href: string;
  hrefLang?: string;
  className: string;
  guide: GuideId;
  locale: GuideLocale;
  source: SourceId;
  children: ReactNode;
}) {
  return (
    <ExternalLink
      href={href}
      hrefLang={hrefLang}
      locale={locale}
      className={className}
      onClick={() => trackForeignGuideOfficialLinkClicked({ guide_id: guide, locale, source_id: source })}
    >
      {children}
    </ExternalLink>
  );
}
