"use client";

import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import { useEffect } from "react";
import { isAccountPath } from "@/lib/accounts/paths";
import { trackPageView } from "@/lib/analytics/events";

const posthogKey =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ??
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!posthogKey || posthog.__loaded || isAccountPath(pathname)) return;

    const host =
      process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://eu.i.posthog.com";

    posthog.init(posthogKey, {
      api_host: host,
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      disable_session_recording: true,
      persistence: "localStorage+cookie",
      loaded: (posthogInstance) => {
        if (process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true") {
          posthogInstance.debug();
        }
      },
    });
  }, [pathname]);

  useEffect(() => {
    if (!pathname || isAccountPath(pathname)) return;
    trackPageView({ pathname });
  }, [pathname]);

  return <>{children}</>;
}
