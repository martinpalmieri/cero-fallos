"use client";
import { useSyncExternalStore } from "react";
import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { isAccountPath } from "@/lib/accounts/paths";
import { hasAnalyticsConsent, subscribeConsent } from "@/lib/analytics/consent";
import {
  buildEnvironment,
  decideWebAnalytics,
  hasBrowserPrivacySignal,
  productionCollectionApproved,
} from "@/lib/analytics/env";
import { normalizePublicPath } from "@/lib/analytics/sanitize";

/**
 * Re-evaluated on every consent change (this tab or another) and before every
 * send; the server render never loads the script.
 */
function webAnalyticsAllowed(): boolean {
  try {
    return decideWebAnalytics({
      environment: buildEnvironment,
      hostname: window.location.hostname,
      privacySignal: hasBrowserPrivacySignal(window.navigator),
      collectionApproved: productionCollectionApproved,
      consent: hasAnalyticsConsent(),
    });
  } catch {
    return false;
  }
}

/*
 * When consent is given part-way through a page, <Analytics> mounts and
 * reports the current page at once. That view happened before consent, so
 * the first report for that path is dropped; only later views are sent.
 */
let lastAllowed: boolean | null = null;
let skipViewOfPath: string | null = null;

function subscribeAllowance(onChange: () => void): () => void {
  if (lastAllowed === null) lastAllowed = webAnalyticsAllowed();
  return subscribeConsent(() => {
    const allowed = webAnalyticsAllowed();
    if (allowed && !lastAllowed) skipViewOfPath = window.location.pathname;
    if (!allowed) skipViewOfPath = null;
    lastAllowed = allowed;
    onChange();
  });
}

function serverSnapshot(): boolean {
  return false;
}

/**
 * Vercel Web Analytics under the same rules as PostHog: valid consent,
 * approved production builds on the production host only, no GPC/DNT
 * browsers, no private routes, no query strings, fragments or challenge
 * tokens. The script is not requested before consent. Once loaded it cannot
 * be unloaded, so `beforeSend` re-checks consent and drops every later
 * page view after withdrawal. The script itself sets no cookies.
 */
export function PublicAnalytics() {
  const pathname = usePathname();
  const allowed = useSyncExternalStore(subscribeAllowance, webAnalyticsAllowed, serverSnapshot);
  // Private routes never load or report, even with consent.
  if (!allowed || isAccountPath(pathname)) return null;
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (!webAnalyticsAllowed()) return null;
          if (isAccountPath(pathname)) return null;
          const url = new URL(event.url);
          if (skipViewOfPath !== null) {
            const skip = event.type === "pageview" && url.pathname === skipViewOfPath;
            skipViewOfPath = null;
            if (skip) return null;
          }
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
