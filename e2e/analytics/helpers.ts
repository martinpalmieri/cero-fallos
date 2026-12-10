import type { BrowserContext, Page } from "@playwright/test";
import { CONSENT_POLICY_VERSION, CONSENT_STORAGE_KEY } from "../../lib/analytics/consent";

/** Local collector started by scripts/analytics/e2e-server.mjs. */
export const POSTHOG_HOST = "http://127.0.0.1:3312";

export type CapturedEvent = {
  event: string;
  properties: Record<string, unknown>;
  $set?: Record<string, unknown>;
  $set_once?: Record<string, unknown>;
};

/** Vercel Web Analytics page views seen by the browser (intercepted). */
export type VercelView = { url: string; receivedAt: number };

export type Transport = {
  /** Requests for the Vercel Web Analytics script. */
  vercelScriptLoads: number;
  /** Vercel Web Analytics page-view requests, in order. */
  vercelViews: VercelView[];
  /** Decoded events, in arrival order. */
  events: CapturedEvent[];
  /** Raw request URLs and decoded bodies, for whole-payload checks. */
  raw: { url: string; body: string }[];
  /** Every request the page made to any analytics host. */
  analyticsRequests: string[];
  /** Number of events in each PostHog request, in arrival order. */
  requestSizes: number[];
  named(name: string): CapturedEvent[];
  props(name: string): Record<string, unknown>[];
  /** Pulls everything the collector has received so far. */
  sync(): Promise<void>;
};

function parseEvents(body: string): CapturedEvent[] {
  if (!body) return [];
  try {
    const parsed: unknown = JSON.parse(body);
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && "batch" in parsed
        ? (parsed as { batch: unknown[] }).batch
        : [parsed];
    return list.filter(
      (item): item is CapturedEvent =>
        Boolean(item) && typeof item === "object" && "event" in (item as object),
    );
  } catch {
    return [];
  }
}

export type InterceptOptions = {
  /** Holds every collector response this long, like a slow mobile network. */
  delayMs?: number;
  /**
   * "granted" (default) stores a valid acceptance before the first page load,
   * as if the visitor had accepted on an earlier visit. "none" leaves the
   * visitor undecided. An existing record is never overwritten, so later
   * changes made in the page stick across reloads.
   */
  consent?: "granted" | "none";
  /** false: keep what the collector already holds (second tab of a test). */
  reset?: boolean;
};

/** Stores a consent record before any page script runs (if none exists). */
export async function presetConsent(target: Page | BrowserContext, value: string): Promise<void> {
  await target.addInitScript(
    ([key, raw]) => {
      try {
        if (window.localStorage.getItem(key) === null) window.localStorage.setItem(key, raw);
      } catch {
        // Ignore.
      }
    },
    [CONSENT_STORAGE_KEY, value] as const,
  );
}

export function consentRecord(decision: "granted" | "denied", options: { version?: string; decidedAt?: string } = {}): string {
  return JSON.stringify({
    decision,
    policyVersion: options.version ?? CONSENT_POLICY_VERSION,
    decidedAt: options.decidedAt ?? new Date().toISOString(),
  });
}

/*
 * Stand-in for Vercel's /_vercel/insights/script.js, which only Vercel's edge
 * serves (it is not in the npm package and cannot be fetched in CI). It
 * implements the documented `window.va` contract that @vercel/analytics uses
 * with auto-tracking disabled (the Next.js component reports each route):
 * queued calls in `window.vaq`, `beforeSend`, and one POST to
 * /_vercel/insights/view per page view that `beforeSend` keeps. Our
 * decisions (whether the script is requested at all, and what beforeSend
 * returns) are what the tests check.
 */
const VERCEL_SCRIPT_STAND_IN = `(() => {
  let beforeSend = null;
  function handle(params) {
    const [name, options] = params;
    if (name === "beforeSend") { beforeSend = options; return; }
    if (name !== "pageview") return;
    const path = (options && options.path) || location.pathname;
    let event = { type: "pageview", url: location.origin + path };
    if (beforeSend) event = beforeSend(event);
    if (!event) return;
    fetch("/_vercel/insights/view", { method: "POST", keepalive: true, body: JSON.stringify({ o: event.url }) });
  }
  for (const params of window.vaq || []) handle(params);
  window.vaq = [];
  window.va = (...params) => handle(params);
})();`;

type CollectorRequest = { url: string; body: string };

/**
 * Connects a test to the local PostHog stand-in (scripts/analytics/
 * e2e-collector.mjs). The real SDK in the page sends over the real network
 * stack, so batched fetches and unload beacons are all observed. Vercel
 * Analytics requests are intercepted (and should never happen in test builds).
 */
export async function interceptAnalytics(page: Page, options: InterceptOptions = {}): Promise<Transport> {
  // Let any unload beacon from the previous test land before resetting.
  if (options.reset !== false) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    await fetch(`${POSTHOG_HOST}/__control/reset?delayMs=${options.delayMs ?? 0}`, { method: "POST" });
  }
  if ((options.consent ?? "granted") === "granted") {
    await presetConsent(page, consentRecord("granted"));
  }
  const posthogRequests: string[] = [];
  const transport: Transport = {
    vercelScriptLoads: 0,
    vercelViews: [],
    events: [],
    raw: [],
    analyticsRequests: posthogRequests,
    requestSizes: [],
    named(name) {
      return transport.events.filter((event) => event.event === name);
    },
    props(name) {
      return transport.named(name).map((event) => event.properties);
    },
    async sync() {
      const response = await fetch(`${POSTHOG_HOST}/__control/requests`);
      const requests = (await response.json()) as CollectorRequest[];
      for (const request of requests.slice(transport.raw.length)) {
        const events = parseEvents(request.body);
        transport.raw.push({ url: request.url, body: request.body });
        posthogRequests.push(`${POSTHOG_HOST}${request.url}`);
        transport.requestSizes.push(events.length);
        transport.events.push(...events);
      }
    },
  };
  const timer = setInterval(() => {
    transport.sync().catch(() => {});
  }, 100);
  page.on("close", () => clearInterval(timer));
  // Routed on the context: once the site's service worker controls the page,
  // its fetches are only visible to context-level routing.
  const vercel = await routeVercel(page.context());
  Object.defineProperty(transport, "vercelScriptLoads", { get: () => vercel.loads });
  Object.defineProperty(transport, "analyticsRequests", { get: () => [...posthogRequests, ...vercel.requests] });
  transport.vercelViews = vercel.views;
  page.on("request", (request) => {
    const url = request.url();
    if (/posthog\.com|i\.posthog|\/ingest\//.test(url)) {
      posthogRequests.push(url);
    }
  });
  return transport;
}

type VercelRecord = { loads: number; views: VercelView[]; requests: string[] };
const vercelByContext = new WeakMap<BrowserContext, VercelRecord>();

/** Serves the Vercel stand-in and records its requests, once per context. */
async function routeVercel(context: BrowserContext): Promise<VercelRecord> {
  const existing = vercelByContext.get(context);
  if (existing) return existing;
  const record: VercelRecord = { loads: 0, views: [], requests: [] };
  vercelByContext.set(context, record);
  await context.route("**/_vercel/insights/**", async (route) => {
    const url = route.request().url();
    record.requests.push(url);
    if (url.endsWith("/script.js")) {
      record.loads += 1;
      await route.fulfill({ status: 200, contentType: "text/javascript", body: VERCEL_SCRIPT_STAND_IN });
      return;
    }
    if (url.includes("/_vercel/insights/view")) {
      const body = route.request().postData() ?? "";
      let viewUrl = "";
      try {
        viewUrl = String((JSON.parse(body) as { o?: unknown }).o ?? "");
      } catch {
        viewUrl = body;
      }
      record.views.push({ url: viewUrl, receivedAt: Date.now() });
    }
    await route.fulfill({ status: 204, body: "" });
  });
  return record;
}

/** Waits until the predicate holds for the captured events. */
export async function waitForEvents(
  page: Page,
  transport: Transport,
  predicate: (t: Transport) => boolean,
  timeout = 10_000,
): Promise<void> {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    await transport.sync();
    if (predicate(transport)) return;
    await page.waitForTimeout(100);
  }
  throw new Error("Timed out waiting for analytics events");
}

const PRIVATE = /\/(acceder|cuenta|mi-carnet|api\/account)(?=$|[/?#"\\\s])/i;

/** Whole-payload privacy assertion over everything the transport received. */
export function forbiddenFindings(transport: Transport, extra: string[] = []): string[] {
  const findings: string[] = [];
  for (const { url, body } of transport.raw) {
    const text = `${url}\n${body}`;
    if (PRIVATE.test(text)) findings.push("private route context");
    if (/\/reto\/(?!:id)[A-Za-z0-9_%-]{8,}/.test(text)) findings.push("raw challenge token");
    for (const value of extra) {
      if (!value || !text.includes(value)) continue;
      const at = text.indexOf(value);
      findings.push(`forbidden value near: ${text.slice(Math.max(0, at - 80), at + value.length + 20)}`);
    }
  }
  return findings;
}
