/**
 * First-party analytics consent (docs/analytics-consent.md).
 *
 * - One localStorage record holds the visitor's choice, the notice version it
 *   was given for and when. Nothing is written until the visitor chooses.
 * - A record that is missing, malformed, expired, from the future or for an
 *   older notice version counts as "no decision": analytics stays off.
 * - Changes are announced in this tab (custom event) and in other tabs (the
 *   browser's `storage` event).
 * - Withdrawal removes analytics-only storage; essential storage (auth,
 *   progress, mistakes, PWA, this record) is never touched.
 */

/** Bump when the analytics notice changes materially; older choices lapse. */
export const CONSENT_POLICY_VERSION = "2026-12-10";
/** Choices are remembered for 12 months, under the AEPD's 24-month maximum. */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;
export const CONSENT_STORAGE_KEY = "cero-fallos:analytics-consent";
export const CONSENT_CHANGE_EVENT = "cero-fallos:analytics-consent-change";
export const CONSENT_OPEN_EVENT = "cero-fallos:analytics-consent-open";

export type ConsentDecision = "granted" | "denied";
export type ConsentRecord = {
  decision: ConsentDecision;
  policyVersion: string;
  /** ISO 8601 time the visitor chose. */
  decidedAt: string;
};

function storage(): Storage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** Validates a stored value. Anything unexpected fails closed (null). */
export function parseConsentRecord(raw: string | null, now: number): ConsentRecord | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const { decision, policyVersion, decidedAt } = value as Record<string, unknown>;
    if (decision !== "granted" && decision !== "denied") return null;
    if (policyVersion !== CONSENT_POLICY_VERSION) return null;
    if (typeof decidedAt !== "string") return null;
    const at = Date.parse(decidedAt);
    if (!Number.isFinite(at)) return null;
    // Allow small clock skew; reject future-dated and expired records.
    if (at > now + 5 * 60 * 1000) return null;
    if (now - at > CONSENT_MAX_AGE_MS) return null;
    return { decision, policyVersion, decidedAt };
  } catch {
    return null;
  }
}

export function readConsent(now: number = Date.now()): ConsentRecord | null {
  const store = storage();
  if (!store) return null;
  try {
    return parseConsentRecord(store.getItem(CONSENT_STORAGE_KEY), now);
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(now: number = Date.now()): boolean {
  return readConsent(now)?.decision === "granted";
}

function announce(): void {
  try {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  } catch {
    // Ignore.
  }
}

/** Stores the visitor's choice. Rejection also clears analytics storage. */
export function setConsent(decision: ConsentDecision, now: number = Date.now()): void {
  const store = storage();
  const record: ConsentRecord = {
    decision,
    policyVersion: CONSENT_POLICY_VERSION,
    decidedAt: new Date(now).toISOString(),
  };
  try {
    store?.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage blocked: the choice applies to this page only.
  }
  if (decision === "denied") clearAnalyticsStorage();
  announce();
}

/** Subscribes to consent changes in this tab and in other tabs. */
export function subscribeConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === CONSENT_STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener(CONSENT_CHANGE_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Asks the consent UI to open (footer "Preferencias de analítica"). */
export function openConsentPreferences(): void {
  try {
    window.dispatchEvent(new Event(CONSENT_OPEN_EVENT));
  } catch {
    // Ignore.
  }
}

/**
 * Analytics-only storage written by posthog-js (current and earlier
 * versions of this site) and by our own analytics helpers. Nothing else
 * matches: Supabase (`sb-*`), progress, mistakes, PWA and the consent record
 * keep their keys.
 */
const ANALYTICS_KEY = /^(?:ph_|__ph_|_ph_|posthog|__posthog)|^cero-fallos:pwa-launched-tracked$/i;

export function isAnalyticsStorageKey(key: string): boolean {
  return ANALYTICS_KEY.test(key);
}

function clearKeys(store: Storage | null): void {
  if (!store) return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < store.length; i += 1) {
      const key = store.key(i);
      if (key && isAnalyticsStorageKey(key)) keys.push(key);
    }
    for (const key of keys) store.removeItem(key);
  } catch {
    // Ignore.
  }
}

function cookieDomains(hostname: string): string[] {
  const parts = hostname.split(".");
  const domains = [""];
  // posthog-js sets cross-subdomain cookies on the registrable domain.
  for (let i = 0; i < parts.length - 1; i += 1) {
    domains.push(`; domain=.${parts.slice(i).join(".")}`);
  }
  return domains;
}

/** Removes analytics cookies and storage (current and obsolete identifiers). */
export function clearAnalyticsStorage(): void {
  if (typeof window === "undefined") return;
  clearKeys(storage());
  try {
    clearKeys(window.sessionStorage);
  } catch {
    // Ignore.
  }
  try {
    const names = document.cookie
      .split(";")
      .map((part) => part.split("=")[0]?.trim() ?? "")
      .filter((name) => name && isAnalyticsStorageKey(name));
    const expired = "expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
    for (const name of names) {
      for (const domain of cookieDomains(window.location.hostname)) {
        document.cookie = `${name}=; ${expired}${domain}`;
        document.cookie = `${name}=; ${expired}${domain}; secure; samesite=lax`;
      }
    }
  } catch {
    // Ignore.
  }
}
