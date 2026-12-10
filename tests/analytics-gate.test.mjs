// Production collection gate: a production build without explicit approval
// never initialises PostHog, never queues, never sends. Separate file because
// the gate is a build-time constant read when the module is imported.
import { test, mock } from "node:test";
import assert from "node:assert/strict";

const fakePosthog = {
  __loaded: false,
  initCalls: 0,
  captures: 0,
  init() {
    this.initCalls += 1;
    this.__loaded = true;
  },
  capture() {
    this.captures += 1;
  },
};
mock.module("posthog-js", { defaultExport: fakePosthog });

import { createStorage, grantedRecord } from "./support/fake-browser-storage.mjs";
const { CONSENT_POLICY_VERSION, CONSENT_STORAGE_KEY } = await import("../lib/analytics/consent.ts");
// A valid acceptance does not open a closed gate.
globalThis.window = {
  location: { pathname: "/test", href: "https://www.cerofallos.es/test", hostname: "www.cerofallos.es" },
  navigator: {},
  localStorage: createStorage({ [CONSENT_STORAGE_KEY]: grantedRecord(CONSENT_POLICY_VERSION) }),
  matchMedia: () => ({ matches: false }),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
};
process.env.NEXT_PUBLIC_ANALYTICS_ENV = "production";
process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_synthetic_test_key";
// Anything but the exact value "approved" keeps the gate closed.
process.env.NEXT_PUBLIC_ANALYTICS_COLLECTION = "true";

const client = await import("../lib/analytics/client.ts");
const events = await import("../lib/analytics/events.ts");

test("unapproved production build: no init, no queue, no capture, even with consent", () => {
  events.trackPageView({ pathname: "/test" });
  client.captureEvent("exam_started", { total: 30 });
  client.initAnalytics();
  client.captureEvent("exam_started", { total: 30 });
  assert.equal(fakePosthog.initCalls, 0, "SDK must not initialise (no cookie/localStorage id)");
  assert.equal(fakePosthog.captures, 0);
  assert.deepEqual(client.getAnalyticsStatus(), { status: "disabled", reason: "collection_not_approved", queued: 0 });
});
