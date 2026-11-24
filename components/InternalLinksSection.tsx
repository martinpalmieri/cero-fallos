"use client";

import Link from "next/link";
import { trackSeoCtaClicked } from "@/lib/analytics/events";
import type { InternalLinksBlock } from "@/lib/seo/internalLinks";

type InternalLinksSectionProps = InternalLinksBlock & {
  sourcePage?: string;
  position?: string;
  className?: string;
};

const linkClass =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-foreground decoration-primary decoration-2 underline-offset-4 transition-colors hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export function InternalLinksSection({
  heading,
  links,
  sourcePage,
  position,
  className = "",
}: InternalLinksSectionProps) {
  if (links.length === 0) return null;

  return (
    <section
      className={`rounded-card border border-border bg-surface p-4 sm:p-5 ${className}`.trim()}
    >
      <h2 className="font-heading text-sm font-bold text-foreground">{heading}</h2>
      <ul className="mt-3 flex flex-col gap-1">
        {links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <Link
              href={link.href}
              className={linkClass}
              onClick={
                sourcePage && position
                  ? () =>
                      trackSeoCtaClicked({
                        page: sourcePage,
                        target: link.href,
                        position,
                      })
                  : undefined
              }
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
