/**
 * Decides whether this browser may send analytics, from a trusted build-time
 * classification plus the runtime hostname. `NODE_ENV` alone is never used.
 *
 * - `NEXT_PUBLIC_ANALYTICS_ENV` is set by next.config.ts from Vercel's
 *   `VERCEL_ENV` at build time (see docs/analytics.md).
 * - production capture only runs on the canonical production hostname.
 * - test capture only runs on loopback hosts and never to a PostHog cloud
 *   host, so automated tests cannot reach the production project by default.
 * - preview and development builds never send.
 */
import {
  ANALYTICS_ENVIRONMENTS,
  type AnalyticsEnvironment,
} from "@/lib/analytics/registry";

export const PRODUCTION_HOSTNAMES = ["www.cerofallos.es"] as const;
export const TEST_HOSTNAMES = ["127.0.0.1", "localhost"] as const;

export function parseEnvironment(raw: string | undefined): AnalyticsEnvironment {
  return (ANALYTICS_ENVIRONMENTS as readonly string[]).includes(raw ?? "")
    ? (raw as AnalyticsEnvironment)
    : "development";
}

/** Build-time classification inlined by Next.js. */
export const buildEnvironment: AnalyticsEnvironment = parseEnvironment(
  process.env.NEXT_PUBLIC_ANALYTICS_ENV,
);

/** Stable build revision (short commit SHA), never a secret. */
export const appVersion: string = (() => {
  const raw = process.env.NEXT_PUBLIC_APP_VERSION ?? "";
  return /^[A-Za-z0-9._-]{1,40}$/.test(raw) ? raw : "unknown";
})();

export const posthogKey: string | undefined =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ||
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
  undefined;

export const posthogHost: string =
  process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

export const analyticsDebug = process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true";

/**
 * Production collection gate. Disabled unless the build was made with
 * `ANALYTICS_PRODUCTION_COLLECTION=approved` (mapped in next.config.ts).
 * It stays disabled until the owner approves a consent and persistence
 * policy (docs/analytics-consent-proposal.md). Browser privacy signals are
 * honoured in addition to, not instead of, this gate.
 */
export function parseCollectionApproval(raw: string | undefined): boolean {
  return raw === "approved";
}
export const productionCollectionApproved: boolean = parseCollectionApproval(
  process.env.NEXT_PUBLIC_ANALYTICS_COLLECTION,
);

export type CaptureDecision =
  | { enabled: true }
  | {
      enabled: false;
      reason:
        | "no_key"
        | "environment"
        | "hostname"
        | "test_destination"
        | "privacy_signal"
        | "collection_not_approved"
        | "no_consent";
    };

function isPostHogCloudHost(apiHost: string): boolean {
  try {
    const host = new URL(apiHost, "https://placeholder.invalid").hostname;
    return host === "posthog.com" || host.endsWith(".posthog.com");
  } catch {
    return true;
  }
}

function isRelativeHost(apiHost: string): boolean {
  return apiHost.startsWith("/") && !apiHost.startsWith("//");
}

export function decideCapture(input: {
  environment: AnalyticsEnvironment;
  hostname: string;
  hasKey: boolean;
  apiHost: string;
  privacySignal: boolean;
  /** Production collection gate; ignored outside production. */
  collectionApproved: boolean;
  /** A valid, current "granted" choice (lib/analytics/consent.ts). */
  consent: boolean;
}): CaptureDecision {
  const available = decideAvailability(input);
  if (!available.enabled) return available;
  return input.consent ? { enabled: true } : { enabled: false, reason: "no_consent" };
}

/**
 * Whether this build and browser could collect at all, before asking for
 * consent. The consent banner is only shown when this is enabled.
 */
export function decideAvailability(input: {
  environment: AnalyticsEnvironment;
  hostname: string;
  hasKey: boolean;
  apiHost: string;
  privacySignal: boolean;
  collectionApproved: boolean;
}): CaptureDecision {
  if (!input.hasKey) return { enabled: false, reason: "no_key" };
  if (input.privacySignal) return { enabled: false, reason: "privacy_signal" };
  const hostname = input.hostname.toLowerCase();
  if (input.environment === "production") {
    if (!input.collectionApproved) return { enabled: false, reason: "collection_not_approved" };
    return (PRODUCTION_HOSTNAMES as readonly string[]).includes(hostname)
      ? { enabled: true }
      : { enabled: false, reason: "hostname" };
  }
  if (input.environment === "test") {
    if (!(TEST_HOSTNAMES as readonly string[]).includes(hostname)) {
      return { enabled: false, reason: "hostname" };
    }
    // A relative host (/ingest) proxies to the production project.
    if (isRelativeHost(input.apiHost) || isPostHogCloudHost(input.apiHost)) {
      return { enabled: false, reason: "test_destination" };
    }
    return { enabled: true };
  }
  return { enabled: false, reason: "environment" };
}

/** Global Privacy Control or Do Not Track. */
export function hasBrowserPrivacySignal(nav: Navigator | undefined): boolean {
  if (!nav) return false;
  const withSignals = nav as Navigator & {
    globalPrivacyControl?: boolean;
    msDoNotTrack?: string;
  };
  if (withSignals.globalPrivacyControl === true) return true;
  const dnt = nav.doNotTrack ?? withSignals.msDoNotTrack;
  return dnt === "1" || dnt === "yes";
}

/**
 * Vercel Web Analytics follows the same environment, hostname, privacy-signal,
 * approval and consent rules as PostHog. In production it only loads on
 * approved builds served from the production host. In `test` builds it loads
 * on loopback hosts only, so the browser suite can observe its requests
 * (Playwright intercepts them; nothing reaches Vercel).
 */
export function decideWebAnalytics(input: {
  environment: AnalyticsEnvironment;
  hostname: string;
  privacySignal: boolean;
  collectionApproved: boolean;
  consent: boolean;
}): boolean {
  if (!input.consent || input.privacySignal) return false;
  const hostname = input.hostname.toLowerCase();
  if (input.environment === "test") {
    return (TEST_HOSTNAMES as readonly string[]).includes(hostname);
  }
  return (
    input.environment === "production" &&
    input.collectionApproved &&
    (PRODUCTION_HOSTNAMES as readonly string[]).includes(hostname)
  );
}
