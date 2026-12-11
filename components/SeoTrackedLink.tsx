"use client";

import Link from "next/link";
import { setPendingEntry } from "@/lib/analytics/entryContext";
import {
  trackSeoCtaClicked,
  trackSeoToFullTestClicked,
  trackSeoToTopicPracticeClicked,
  type SeoCtaPosition,
  type SeoLandingPageType,
} from "@/lib/analytics/events";

type SeoTrackedLinkProps = {
  href: string;
  page: string;
  position: SeoCtaPosition | string;
  className?: string;
  children: React.ReactNode;
  pageType?: SeoLandingPageType;
  topic?: string;
  growthIntent?: "full_test" | "topic_practice";
  /** Language of the destination when it differs from the page (study pages are Spanish). */
  hrefLang?: string;
};

export function SeoTrackedLink({
  href,
  page,
  position,
  className,
  children,
  pageType,
  topic,
  growthIntent,
  hrefLang,
}: SeoTrackedLinkProps) {
  return (
    <Link
      href={href}
      hrefLang={hrefLang}
      className={className}
      onClick={() => {
        setPendingEntry("seo", href);
        trackSeoCtaClicked({
          page,
          target: href,
          position,
        });
        if (!pageType || !growthIntent) return;
        const payload = { page_type: pageType, slug: page, topic };
        if (growthIntent === "full_test") {
          trackSeoToFullTestClicked(payload);
          return;
        }
        trackSeoToTopicPracticeClicked(payload);
      }}
    >
      {children}
    </Link>
  );
}
