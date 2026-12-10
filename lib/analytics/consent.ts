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
/**
 * Fallback refusal marker, written only when the localStorage record cannot
 * be written or removed, so a withdrawal still holds after a reload.
 */
export const CONSENT_DENIED_COOKIE = "cero-fallos-analytics-denied";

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

/**
 * The choice made on this page. It wins over storage, so a withdrawal applies
 * at once even if it could not be saved. Cleared when another tab changes the
 * stored choice (a newer decision).
 */
let pageDecision: ConsentRecord | null = null;

function hasDeniedCookie(): boolean {
  try {
    return document.cookie.split(";").some((part) => part.trim().startsWith(`${CONSENT_DENIED_COOKIE}=`));
  } catch {
    return false;
  }
}

function setDeniedCookie(on: boolean): void {
  try {
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = on
      ? `${CONSENT_DENIED_COOKIE}=1; path=/; max-age=${Math.floor(CONSENT_MAX_AGE_MS / 1000)}; samesite=lax${secure}`
      : `${CONSENT_DENIED_COOKIE}=; path=/; max-age=0; samesite=lax${secure}`;
  } catch {
    // Ignore.
  }
}

export function readConsent(now: number = Date.now()): ConsentRecord | null {
  ensureListeners();
  if (pageDecision) return withExpiry(parseConsentRecord(JSON.stringify(pageDecision), now), now);
  if (hasDeniedCookie()) {
    return { decision: "denied", policyVersion: CONSENT_POLICY_VERSION, decidedAt: new Date(now).toISOString() };
  }
  const store = storage();
  if (!store) return null;
  try {
    return withExpiry(parseConsentRecord(store.getItem(CONSENT_STORAGE_KEY), now), now);
  } catch {
    return null;
  }
}

// Every valid acceptance, stored or decided on this page, gets an expiry timer.
function withExpiry(record: ConsentRecord | null, now: number): ConsentRecord | null {
  if (record?.decision === "granted") scheduleExpiry(record, now);
  return record;
}

export function hasAnalyticsConsent(now: number = Date.now()): boolean {
  return readConsent(now)?.decision === "granted";
}

/*
 * Expiry while a page stays open: when a valid acceptance reaches its
 * 12-month limit, listeners are told, so collection stops (and unsent events
 * are dropped) and the banner returns, without waiting for the next event.
 */
let expiryTimer: ReturnType<typeof setTimeout> | null = null;
let expiryAt = 0;
const MAX_TIMER_MS = 2 ** 31 - 1;

function scheduleExpiry(record: ConsentRecord, now: number): void {
  if (typeof window === "undefined") return;
  const at = Date.parse(record.decidedAt) + CONSENT_MAX_AGE_MS + 1;
  if (expiryTimer !== null && expiryAt === at) return;
  if (expiryTimer !== null) clearTimeout(expiryTimer);
  expiryAt = at;
  expiryTimer = setTimeout(() => {
    expiryTimer = null;
    expiryAt = 0;
    if (Date.now() >= at) announce();
    else readConsent();
  }, Math.min(Math.max(at - now, 0), MAX_TIMER_MS));
  // Never keep a non-browser runtime (tests, SSR) alive for this timer.
  (expiryTimer as { unref?: () => void }).unref?.();
}

/*
 * Consent periods: one uninterrupted stretch of valid acceptance in this
 * page. Attempt-level analytics are sent only for attempts that started and
 * end in the same period (lib/analytics/client.ts).
 */
let periodId = 0;
let periodActive = false;
let periodListenerInstalled = false;

function syncPeriod(): void {
  const granted = hasAnalyticsConsent();
  if (granted && !periodActive) {
    periodId += 1;
    periodActive = true;
  } else if (!granted && periodActive) {
    periodActive = false;
  }
}

/** The current consent period, or null when there is no valid acceptance. */
export function currentConsentPeriod(): number | null {
  ensureListeners();
  syncPeriod();
  return periodActive ? periodId : null;
}

/**
 * Installed on first use, before any component subscribes, so the page's own
 * state (decision, period) is updated before other listeners run.
 */
function ensureListeners(): void {
  if (periodListenerInstalled || typeof window === "undefined") return;
  periodListenerInstalled = true;
  try {
    window.addEventListener(CONSENT_CHANGE_EVENT, syncPeriod);
    window.addEventListener("storage", (event) => {
      if (event.key === CONSENT_STORAGE_KEY || event.key === null) {
        // Another tab made a newer choice.
        pageDecision = null;
        syncPeriod();
      }
    });
  } catch {
    // Ignore.
  }
}

function announce(): void {
  try {
    window.dispatchEvent(new Event(CONSENT_CHANGE_EVENT));
  } catch {
    // Ignore.
  }
}

/**
 * Stores the visitor's choice. It applies to this page at once, whatever
 * happens to storage. A refusal that cannot be saved removes any earlier
 * acceptance, or else leaves a refusal cookie, so it also holds after a
 * reload. Rejection clears analytics storage.
 */
export function setConsent(decision: ConsentDecision, now: number = Date.now()): void {
  const store = storage();
  const record: ConsentRecord = {
    decision,
    policyVersion: CONSENT_POLICY_VERSION,
    decidedAt: new Date(now).toISOString(),
  };
  pageDecision = record;
  let saved = false;
  try {
    if (store) {
      store.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
      saved = store.getItem(CONSENT_STORAGE_KEY) === JSON.stringify(record);
    }
  } catch {
    saved = false;
  }
  if (decision === "denied") {
    if (!saved) {
      let removed = false;
      try {
        store?.removeItem(CONSENT_STORAGE_KEY);
        removed = store?.getItem(CONSENT_STORAGE_KEY) === null;
      } catch {
        removed = false;
      }
      if (!removed) setDeniedCookie(true);
    }
    clearAnalyticsStorage();
  } else if (saved) {
    setDeniedCookie(false);
  }
  // Every change of choice on this page ends or starts a consent period.
  syncPeriod();
  announce();
}

/** Subscribes to consent changes in this tab and in other tabs. */
export function subscribeConsent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  ensureListeners();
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

/** Test-only reset of this page's in-memory consent state. */
export function resetConsentForTests(): void {
  pageDecision = null;
  periodActive = false;
  if (expiryTimer !== null) clearTimeout(expiryTimer);
  expiryTimer = null;
  expiryAt = 0;
}
