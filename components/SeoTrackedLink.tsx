"use client";

import Link from "next/link";
import {
  trackSeoCtaClicked,
  type SeoCtaPosition,
} from "@/lib/analytics/events";
import type { SeoCtaTarget } from "@/lib/seo/permisoBPages";

type SeoTrackedLinkProps = {
  href: SeoCtaTarget;
  page: string;
  position: SeoCtaPosition;
  className?: string;
  children: React.ReactNode;
};

export function SeoTrackedLink({
  href,
  page,
  position,
  className,
  children,
}: SeoTrackedLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackSeoCtaClicked({
          page,
          target: href,
          position,
        })
      }
    >
      {children}
    </Link>
  );
}
