"use client";

import {
  trackFirstCarCtaClicked,
  type FirstCarCtaSource,
} from "@/lib/analytics/events";

type FirstCarTrackedAnchorProps = {
  href: string;
  source: FirstCarCtaSource;
  className?: string;
  children: React.ReactNode;
};

export function FirstCarTrackedAnchor({
  href,
  source,
  className,
  children,
}: FirstCarTrackedAnchorProps) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackFirstCarCtaClicked({ source })}
    >
      {children}
    </a>
  );
}
