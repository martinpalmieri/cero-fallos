/**
 * Single capture path for product analytics.
 *
 * - Payloads are built from the registry allowlist at the moment the action
 *   happens (properties and the page URL are snapshotted then).
 * - Nothing is captured, queued or stored without a valid analytics consent
 *   (lib/analytics/consent.ts). Events from before consent are dropped, never
 *   replayed.
 * - With consent, events that happen before the SDK is initialised wait in a
 *   small in-memory queue (no storage) and are flushed in order once it is
 *   ready. Stale events expire, and the queue is cleared on private routes,
 *   when capture is disabled and when consent is withdrawn.
 * - Withdrawal stops the SDK, discards its unsent batches and removes
 *   analytics storage.
 * - Nothing here may throw into product code.
 */
import posthog from "posthog-js";
import { isAccountPath } from "@/lib/accounts/paths";
import { clearAnalyticsStorage, currentConsentPeriod, hasAnalyticsConsent } from "@/lib/analytics/consent";
import { createOpaqueId } from "@/lib/analytics/ids";
import {
  analyticsDebug,
  appVersion,
  buildEnvironment,
  decideCapture,
  hasBrowserPrivacySignal,
  posthogHost,
  productionCollectionApproved,
  posthogKey,
  type CaptureDecision,
} from "@/lib/analytics/env";
import {
  EVENT_REGISTRY,
  validateEventProperties,
  type AnalyticsEventName,
  type DisplayMode,
  type EventSpec,
} from "@/lib/analytics/registry";
import {
  normalizePublicPath,
  sanitizeOutgoingEvent,
  sanitizeUrl,
  type SendableEvent,
} from "@/lib/analytics/sanitize";

export type AnalyticsValue = string | number | boolean | null | undefined;
export type AnalyticsInput = Record<string, AnalyticsValue>;

type Pending = {
  name: AnalyticsEventName;
  properties: Record<string, string | number | boolean>;
  occurredAt: number;
};

/**
 * pending: not initialised yet (no consent yet, or a private route).
 * ready: SDK initialised and capturing.
 * withdrawn: SDK initialised, then consent was withdrawn; capture is stopped
 *   until consent is given again.
 * disabled: this build or browser never collects.
 */
type Status = "pending" | "ready" | "withdrawn" | "disabled";

export const MAX_QUEUE_LENGTH = 50;
export const MAX_QUEUE_AGE_MS = 30_000;

let status: Status = "pending";
let disabledReason: string | null = null;
const queue: Pending[] = [];

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function currentPathname(): string {
  return isBrowser() ? window.location.pathname : "";
}

export function getDisplayMode(): DisplayMode {
  if (!isBrowser()) return "unknown";
  try {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) return "standalone";
    if (window.matchMedia?.("(display-mode: browser)").matches) return "browser";
  } catch {
    // Unsupported matchMedia.
  }
  return "unknown";
}

function commonProperties(): AnalyticsInput {
  return {
    schema_version: 2,
    app_version: appVersion,
    environment: buildEnvironment,
    display_mode: getDisplayMode(),
  };
}

function debugLog(message: string, detail?: unknown): void {
  if (!analyticsDebug) return;
  try {
    // Only allowlisted, validated values ever reach this log.
    console.info("[analytics]", message, detail ?? "");
  } catch {
    // Ignore console failures.
  }
}

function urlSnapshot(): Record<string, string> {
  const href = isBrowser() ? window.location.href : "";
  const url = sanitizeUrl(href, [window.location.hostname]);
  const path = normalizePublicPath(currentPathname());
  const snapshot: Record<string, string> = {};
  if (url) snapshot.$current_url = url;
  if (path) snapshot.$pathname = path;
  return snapshot;
}

function send(item: Pending): void {
  try {
    posthog.capture(item.name, {
      ...item.properties,
      $geoip_disable: true,
    });
  } catch {
    // Analytics must never break the product.
  }
}

function pruneQueue(now: number): void {
  while (queue.length > 0 && now - queue[0].occurredAt > MAX_QUEUE_AGE_MS) {
    queue.shift();
  }
  while (queue.length > MAX_QUEUE_LENGTH) queue.shift();
}

function flushQueue(): void {
  const now = Date.now();
  pruneQueue(now);
  const items = queue.splice(0, queue.length);
  for (const item of items) send(item);
}

/*
 * Attempt scopes. A study attempt, tool attempt or game run records the
 * consent period it started in. Its events (anything carrying its
 * `attempt_id` or `tool_attempt_id`) are sent only while that same period
 * is still current: an attempt that started before consent, or that lived
 * through a withdrawal, expiry or re-acceptance, never sends attempt data,
 * not even its completion. The study itself is not affected.
 */
const attemptPeriods = new Map<string, number | null>();
const MAX_TRACKED_ATTEMPTS = 500;

/** Registers an attempt (once) and returns its id. */
export function beginAttemptScope(id: string = createOpaqueId()): string {
  try {
    if (!attemptPeriods.has(id)) {
      if (attemptPeriods.size >= MAX_TRACKED_ATTEMPTS) {
        const oldest = attemptPeriods.keys().next().value;
        if (oldest !== undefined) attemptPeriods.delete(oldest);
      }
      attemptPeriods.set(id, isBrowser() ? currentConsentPeriod() : null);
    }
  } catch {
    attemptPeriods.set(id, null);
  }
  return id;
}

/** True only if the attempt started in the consent period that is current now. */
export function isAttemptCollectable(id: string | undefined): boolean {
  if (!id) return false;
  const period = attemptPeriods.get(id);
  if (period === undefined || period === null) return false;
  try {
    return period === currentConsentPeriod();
  } catch {
    return false;
  }
}

function attemptIdOf(input: AnalyticsInput | undefined): string | undefined {
  const id = input?.attempt_id ?? input?.tool_attempt_id;
  return typeof id === "string" ? id : undefined;
}

/** Records one event. Safe to call anywhere; never throws. */
export function captureEvent(name: AnalyticsEventName, input?: AnalyticsInput): void {
  try {
    if (!isBrowser()) return;
    if (isAccountPath(currentPathname())) return;
    if (status === "disabled" && !analyticsDebug) return;
    // No consent: drop, never queue. Checked per event, so expiry and changes
    // in other tabs apply immediately.
    if (!hasAnalyticsConsent()) {
      if (status === "ready") stopAnalytics();
      return;
    }
    // Attempt data only from attempts that began in the current consent period.
    const attemptId = attemptIdOf(input);
    if (attemptId !== undefined && !isAttemptCollectable(attemptId)) return;

    const spec: EventSpec = EVENT_REGISTRY[name];
    const merged = spec.v2 ? { ...commonProperties(), ...input } : { ...input };
    const result = validateEventProperties(name, merged);
    if (!result.ok) {
      debugLog(`dropped ${name}: ${result.reason}`, { droppedKeys: result.dropped });
      return;
    }
    if (result.dropped.length > 0) {
      debugLog(`${name}: dropped keys`, result.dropped);
    }

    const item: Pending = {
      name,
      properties: { ...result.properties, ...urlSnapshot() },
      occurredAt: Date.now(),
    };
    debugLog(name, item.properties);

    if (status === "disabled" || status === "withdrawn") return;
    if (status === "ready") {
      send(item);
      return;
    }
    queue.push(item);
    pruneQueue(item.occurredAt);
  } catch {
    // Analytics must never break the product.
  }
}

/** PostHog `before_send` hook. Exported for tests. */
export function beforeSend<T extends SendableEvent>(event: T | null): T | null {
  try {
    // Last line of defence: nothing leaves without current consent.
    if (status !== "ready" || !hasAnalyticsConsent()) return null;
    return sanitizeOutgoingEvent(event, {
      currentPathname: currentPathname(),
      extraHosts: isBrowser() ? [window.location.hostname.toLowerCase()] : [],
    });
  } catch {
    return null;
  }
}

function resolveDecision(): CaptureDecision {
  return decideCapture({
    environment: buildEnvironment,
    hostname: window.location.hostname,
    hasKey: Boolean(posthogKey),
    apiHost: posthogHost,
    privacySignal: hasBrowserPrivacySignal(window.navigator),
    collectionApproved: productionCollectionApproved,
    consent: hasAnalyticsConsent(),
  });
}

/**
 * Initialises the SDK once, on a public route only. Private routes keep the
 * status pending so a later public navigation can still start analytics.
 */
export function initAnalytics(): void {
  try {
    if (!isBrowser()) return;
    if (status === "withdrawn") {
      resumeAfterConsent();
      return;
    }
    if (status !== "pending") return;
    if (isAccountPath(currentPathname())) {
      queue.length = 0;
      return;
    }
    const decision = resolveDecision();
    if (!decision.enabled && decision.reason === "no_consent") {
      // Stay pending: the visitor may still accept on this page.
      queue.length = 0;
      return;
    }
    if (!decision.enabled || !posthogKey) {
      status = "disabled";
      disabledReason = decision.enabled ? "no_key" : decision.reason;
      queue.length = 0;
      debugLog(`capture disabled: ${disabledReason}`);
      return;
    }

    posthog.init(posthogKey, {
      api_host: posthogHost,
      persistence: "localStorage+cookie",
      autocapture: false,
      capture_pageview: false,
      capture_pageleave: false,
      rageclick: false,
      disable_session_recording: true,
      capture_performance: false,
      capture_exceptions: false,
      capture_heatmaps: false,
      capture_dead_clicks: false,
      disable_surveys: true,
      disable_product_tours: true,
      disable_conversations: true,
      disable_web_experiments: true,
      disable_external_dependency_loading: true,
      advanced_disable_flags: true,
      disable_scroll_properties: true,
      disableDeviceModel: true,
      mask_personal_data_properties: true,
      person_profiles: "identified_only",
      // Identical in every environment: the browser tests exercise the
      // production batching, retry and bot-filter behaviour.
      before_send: (event) => beforeSend(event),
    });
    status = posthog.__loaded ? "ready" : "disabled";
    if (status === "ready") flushQueue();
    else queue.length = 0;
  } catch {
    status = "disabled";
    disabledReason = "init_failed";
    queue.length = 0;
  }
}

type SdkSwitch = { __loaded: boolean; _handle_unload?: () => void };

/**
 * Makes the SDK drop everything it has not sent yet. posthog-js has no public
 * API for this. Its dispatcher sends nothing while `__loaded` is false, and
 * `_handle_unload` (the SDK's own pagehide handler) pushes the pending batch
 * and retries through that dispatcher at once, so they are dropped rather
 * than sent by the next 3 s flush or unload beacon. Both names are unmangled
 * in the bundle of the pinned version (1.457.1); the browser suite checks the
 * behaviour ("pending batches cannot send after withdrawal").
 */
function dropUnsent(): void {
  const sdk = posthog as unknown as SdkSwitch;
  sdk.__loaded = false;
  try {
    sdk._handle_unload?.();
  } catch {
    // Nothing can be dispatched while __loaded is false.
  }
}

/**
 * Consent withdrawn (here or in another tab), expired or replaced by a GPC/DNT
 * signal: stop capturing at once, discard unsent events, forget the
 * pseudonymous id and remove analytics storage.
 */
export function stopAnalytics(): void {
  try {
    queue.length = 0;
    if (status === "ready") {
      status = "withdrawn";
      try {
        // Stop writing storage, then replace the ids in memory only, so a
        // later acceptance is not linked to the earlier one.
        posthog.set_config({ disable_persistence: true });
        posthog.reset(true);
      } catch {
        // Capture is already blocked by status and before_send.
      }
      dropUnsent();
    }
  } catch {
    // Never break the product.
  }
  clearAnalyticsStorage();
}

/** Acceptance after a withdrawal on the same page. */
function resumeAfterConsent(): void {
  try {
    if (isAccountPath(currentPathname())) return;
    const decision = resolveDecision();
    if (!decision.enabled) return;
    (posthog as unknown as SdkSwitch).__loaded = true;
    posthog.set_config({ disable_persistence: false });
    status = "ready";
  } catch {
    status = "withdrawn";
  }
}

/** Called on every client-side route change. */
export function onAnalyticsRouteChange(pathname: string): void {
  if (isAccountPath(pathname)) queue.length = 0;
}

/** Test-only inspection. */
export function getAnalyticsStatus(): { status: Status; reason: string | null; queued: number } {
  return { status, reason: disabledReason, queued: queue.length };
}

/** Test-only reset. */
export function resetAnalyticsForTests(): void {
  attemptPeriods.clear();
  status = "pending";
  disabledReason = null;
  queue.length = 0;
}
