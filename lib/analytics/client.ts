/**
 * Single capture path for product analytics.
 *
 * - Payloads are built from the registry allowlist at the moment the action
 *   happens (properties and the page URL are snapshotted then).
 * - Events that happen before the SDK is initialised wait in a small
 *   in-memory queue (no storage) and are flushed in order once it is ready.
 *   Stale events expire, and the queue is cleared on private routes and when
 *   capture is disabled.
 * - Nothing here may throw into product code.
 */
import posthog from "posthog-js";
import { isAccountPath } from "@/lib/accounts/paths";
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

type Status = "pending" | "ready" | "disabled";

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

/** Records one event. Safe to call anywhere; never throws. */
export function captureEvent(name: AnalyticsEventName, input?: AnalyticsInput): void {
  try {
    if (!isBrowser()) return;
    if (isAccountPath(currentPathname())) return;
    if (status === "disabled" && !analyticsDebug) return;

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

    if (status === "disabled") return;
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
  });
}

/**
 * Initialises the SDK once, on a public route only. Private routes keep the
 * status pending so a later public navigation can still start analytics.
 */
export function initAnalytics(): void {
  try {
    if (!isBrowser() || status !== "pending") return;
    if (isAccountPath(currentPathname())) {
      queue.length = 0;
      return;
    }
    const decision = resolveDecision();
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
  status = "pending";
  disabledReason = null;
  queue.length = 0;
}
