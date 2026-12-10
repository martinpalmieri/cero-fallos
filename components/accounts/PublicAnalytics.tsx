"use client";
import { useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { isAccountPath } from "@/lib/accounts/paths";
import {
  buildEnvironment,
  decideWebAnalytics,
  hasBrowserPrivacySignal,
  productionCollectionApproved,
} from "@/lib/analytics/env";
import { normalizePublicPath } from "@/lib/analytics/sanitize";

function subscribeNoop(): () => void {
  return () => {};
}

/** Decided once in the browser; the server render never loads the script. */
function webAnalyticsAllowed(): boolean {
  try {
    return decideWebAnalytics({
      environment: buildEnvironment,
      hostname: window.location.hostname,
      privacySignal: hasBrowserPrivacySignal(window.navigator),
      collectionApproved: productionCollectionApproved,
    });
  } catch {
    return false;
  }
}

function serverSnapshot(): boolean {
  return false;
}

/**
 * Vercel Web Analytics under the same rules as PostHog: approved production
 * builds on the production host only, no GPC/DNT browsers, no private
 * routes, no query strings, fragments or challenge tokens.
 */
export function PublicAnalytics() {
  const pathname = usePathname();
  const allowed = useSyncExternalStore(subscribeNoop, webAnalyticsAllowed, serverSnapshot);
  if (!allowed) return null;
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (isAccountPath(pathname)) return null;
          const url = new URL(event.url);
          if (isAccountPath(url.pathname)) return null;
          const path = normalizePublicPath(url.pathname);
          if (!path) return null;
          url.pathname = path;
          url.search = "";
          url.hash = "";
          return { ...event, url: url.toString() };
        } catch {
          return null;
        }
      }}
    />
  );
}
