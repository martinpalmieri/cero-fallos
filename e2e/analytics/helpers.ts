import type { Page, Request } from "@playwright/test";
import { gunzipSync } from "node:zlib";

export const POSTHOG_HOST = "https://posthog-e2e.invalid";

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
  named(name: string): CapturedEvent[];
  props(name: string): Record<string, unknown>[];
};

function decodeBody(request: Request): string {
  const buffer = request.postDataBuffer();
  if (!buffer || buffer.length === 0) return "";
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) return gunzipSync(buffer).toString("utf8");
  const text = buffer.toString("utf8");
  if (text.startsWith("data=")) {
    const value = decodeURIComponent(text.slice(5));
    try {
      return Buffer.from(value, "base64").toString("utf8");
    } catch {
      return value;
    }
  }
  return text;
}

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

/**
 * Intercepts the PostHog transport (the real SDK runs in the page) and
 * Vercel Analytics, so no test traffic leaves the machine.
 */
export async function interceptAnalytics(page: Page): Promise<Transport> {
  const transport: Transport = {
    events: [],
    raw: [],
    analyticsRequests: [],
    named(name) {
      return transport.events.filter((event) => event.event === name);
    },
    props(name) {
      return transport.named(name).map((event) => event.properties);
    },
  };
  await page.route(`${POSTHOG_HOST}/**`, async (route) => {
    const request = route.request();
    const body = decodeBody(request);
    transport.analyticsRequests.push(request.url());
    transport.raw.push({ url: request.url(), body });
    transport.events.push(...parseEvents(body));
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"status":1}' });
  });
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
