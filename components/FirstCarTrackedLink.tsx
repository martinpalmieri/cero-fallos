"use client";

import Link from "next/link";
import {
  trackFirstCarCtaClicked,
  type FirstCarCtaSource,
} from "@/lib/analytics/events";

type FirstCarTrackedLinkProps = {
  href: string;
  source: FirstCarCtaSource;
  className?: string;
  children: React.ReactNode;
};

export function FirstCarTrackedLink({
  href,
  source,
  className,
  children,
}: FirstCarTrackedLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => trackFirstCarCtaClicked({ source })}
    >
      {children}
    </Link>
  );
}
