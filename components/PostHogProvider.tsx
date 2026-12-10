"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import { isAccountPath } from "@/lib/accounts/paths";
import { initAnalytics, onAnalyticsRouteChange, stopAnalytics } from "@/lib/analytics/client";
import { clearAnalyticsStorage, hasAnalyticsConsent, subscribeConsent } from "@/lib/analytics/consent";
import { hasBrowserPrivacySignal } from "@/lib/analytics/env";
import { noteRouteChange } from "@/lib/analytics/entryContext";
import { notePrivateRoute, trackPageView } from "@/lib/analytics/events";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Layout effect: runs before child passive effects, so the pageview and the
  // route context are recorded before any study event of the new page.
  useLayoutEffect(() => {
    // Check the actual browser path as well as the router path.
    const actualPath = window.location.pathname;
    const routePath = pathname || actualPath;
    onAnalyticsRouteChange(routePath);
    if (isAccountPath(routePath) || isAccountPath(actualPath)) {
      notePrivateRoute();
      return;
    }
    noteRouteChange(routePath);
    // Record the pageview first so queued events keep their order.
    trackPageView({ pathname: routePath });
    initAnalytics();
  }, [pathname]);

  // Consent changes in this tab or another: start only for later events, or
  // stop at once. Without a valid consent (or with GPC/DNT), identifiers from
  // earlier visits or site versions are removed on load.
  useEffect(() => {
    if (!hasAnalyticsConsent() || hasBrowserPrivacySignal(window.navigator)) {
      stopAnalytics();
      clearAnalyticsStorage();
    }
    return subscribeConsent(() => {
      if (hasAnalyticsConsent() && !hasBrowserPrivacySignal(window.navigator)) {
        if (!isAccountPath(window.location.pathname)) initAnalytics();
      } else {
        stopAnalytics();
      }
    });
  }, []);

  return <>{children}</>;
}
