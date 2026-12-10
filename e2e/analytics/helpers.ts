import type { Page } from "@playwright/test";

/** Local collector started by scripts/analytics/e2e-server.mjs. */
export const POSTHOG_HOST = "http://127.0.0.1:3312";

export type CapturedEvent = {
  event: string;
  properties: Record<string, unknown>;
  $set?: Record<string, unknown>;
  $set_once?: Record<string, unknown>;
};

export type Transport = {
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
};

type CollectorRequest = { url: string; body: string };

/**
 * Connects a test to the local PostHog stand-in (scripts/analytics/
 * e2e-collector.mjs). The real SDK in the page sends over the real network
 * stack, so batched fetches and unload beacons are all observed. Vercel
 * Analytics requests are intercepted (and should never happen in test builds).
 */
export async function interceptAnalytics(page: Page, options: InterceptOptions = {}): Promise<Transport> {
  // Let any unload beacon from the previous test land before resetting.
  await new Promise((resolve) => setTimeout(resolve, 250));
  await fetch(`${POSTHOG_HOST}/__control/reset?delayMs=${options.delayMs ?? 0}`, { method: "POST" });
  const transport: Transport = {
    events: [],
    raw: [],
    analyticsRequests: [],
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
        transport.analyticsRequests.push(`${POSTHOG_HOST}${request.url}`);
        transport.requestSizes.push(events.length);
        transport.events.push(...events);
      }
    },
  };
  const timer = setInterval(() => {
    transport.sync().catch(() => {});
  }, 100);
  page.on("close", () => clearInterval(timer));
  await page.route("**/_vercel/insights/**", async (route) => {
    transport.analyticsRequests.push(route.request().url());
    await route.fulfill({ status: 204, body: "" });
  });
  page.on("request", (request) => {
    const url = request.url();
    if (/posthog\.com|i\.posthog|\/ingest\//.test(url)) {
      transport.analyticsRequests.push(url);
    }
  });
  return transport;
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
