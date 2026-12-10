// Capture lifecycle: readiness queue, attempt lifecycle, entry attribution,
// referral ids. The PostHog SDK is replaced by an in-memory fake.
import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const sent = [];
const fakePosthog = {
  __loaded: false,
  initCalls: 0,
  config: null,
  throwOnCapture: false,
  init(key, config) {
    this.initCalls += 1;
    this.config = config;
    this.__loaded = true;
  },
  capture(name, properties) {
    if (this.throwOnCapture) throw new Error("synthetic SDK failure");
    sent.push({ name, properties });
  },
  setConfigCalls: [],
  resets: 0,
  set_config(config) {
    this.setConfigCalls.push(config);
  },
  reset() {
    this.resets += 1;
  },
  unloads: 0,
  _handle_unload() {
    this.unloads += 1;
  },
};
mock.module("posthog-js", { defaultExport: fakePosthog });

const location = { pathname: "/", href: "https://www.cerofallos.es/", hostname: "www.cerofallos.es" };
import { createStorage, grantedRecord } from "./support/fake-browser-storage.mjs";
const localStorage = createStorage();
globalThis.window = {
  location,
  navigator: {},
  localStorage,
  sessionStorage: createStorage(),
  matchMedia: (query) => ({ matches: query === "(display-mode: browser)" }),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() {
    return true;
  },
};
function go(path) {
  location.pathname = path.split("?")[0];
  location.href = `https://www.cerofallos.es${path}`;
}

process.env.NEXT_PUBLIC_ANALYTICS_ENV = "production";
process.env.NEXT_PUBLIC_POSTHOG_KEY = "phc_synthetic_test_key";
process.env.NEXT_PUBLIC_APP_VERSION = "abc123def456";
// Simulates an approved production build (see the separate gate test).
process.env.NEXT_PUBLIC_ANALYTICS_COLLECTION = "approved";

const client = await import("../lib/analytics/client.ts");
const consent = await import("../lib/analytics/consent.ts");
const { StudyAttempt } = await import("../lib/analytics/studyAttempt.ts");
const entry = await import("../lib/analytics/entryContext.ts");
const events = await import("../lib/analytics/events.ts");
const { deriveReferralId, canonicalChallengeToken } = await import("../lib/analytics/referral.ts");
const { encodeChallenge } = await import("../lib/challenges/token.ts");

beforeEach(() => {
  // Most lifecycle tests run with a valid, current acceptance.
  consent.resetConsentForTests();
  localStorage.clear();
  localStorage.setItem(consent.CONSENT_STORAGE_KEY, grantedRecord(consent.CONSENT_POLICY_VERSION));
  sent.length = 0;
  fakePosthog.__loaded = false;
  fakePosthog.throwOnCapture = false;
  client.resetAnalyticsForTests();
  entry.resetEntryContextForTests();
  events.resetPageviewsForTests();
  go("/");
});

const names = () => sent.map((e) => e.name);

test("events before SDK init are queued in order with the URL of the moment they happened", () => {
  go("/test");
  events.trackPageView({ pathname: "/test" });
  client.captureEvent("exam_started", { total: 30 });
  go("/temas");
  client.initAnalytics();
  assert.deepEqual(names(), ["$pageview", "exam_started"]);
  assert.equal(sent[1].properties.$pathname, "/test");
  assert.equal(sent[1].properties.$current_url, "https://www.cerofallos.es/test");
  assert.equal(sent[1].properties.schema_version, 2);
  assert.equal(sent[1].properties.app_version, "abc123def456");
  assert.equal(sent[1].properties.environment, "production");
  assert.equal(sent[1].properties.display_mode, "browser");
  assert.equal(sent[1].properties.$geoip_disable, true);
  assert.equal(fakePosthog.config.autocapture, false);
  assert.equal(fakePosthog.config.capture_performance, false);
  assert.equal(fakePosthog.config.capture_exceptions, false);
  assert.equal(fakePosthog.config.disable_session_recording, true);
  assert.equal(fakePosthog.config.advanced_disable_flags, true);
  assert.equal(fakePosthog.config.disable_external_dependency_loading, true);
  assert.equal(typeof fakePosthog.config.before_send, "function");
});

test("the queue expires stale events, is bounded, and is cleared on private routes", () => {
  const realNow = Date.now;
  let now = 1_000_000;
  Date.now = () => now;
  localStorage.setItem(consent.CONSENT_STORAGE_KEY, grantedRecord(consent.CONSENT_POLICY_VERSION, new Date(now).toISOString()));
  try {
    client.captureEvent("exam_started", { total: 30 });
    now += client.MAX_QUEUE_AGE_MS + 1;
    client.captureEvent("practice_started", { total: 10 });
    for (let i = 0; i < client.MAX_QUEUE_LENGTH + 5; i += 1) client.captureEvent("service_worker_registered");
    assert.equal(client.getAnalyticsStatus().queued, client.MAX_QUEUE_LENGTH);
    client.onAnalyticsRouteChange("/cuenta");
    assert.equal(client.getAnalyticsStatus().queued, 0);
  } finally {
    Date.now = realNow;
  }
});

test("no capture or init on private routes; later public navigation can still start analytics", () => {
  go("/mi-carnet");
  client.captureEvent("exam_started", { total: 30 });
  events.trackPageView({ pathname: "/mi-carnet" });
  client.initAnalytics();
  assert.equal(fakePosthog.__loaded, false);
  assert.equal(client.getAnalyticsStatus().queued, 0);
  go("/test");
  client.initAnalytics();
  assert.equal(client.getAnalyticsStatus().status, "ready");
  go("/cuenta");
  client.captureEvent("exam_started", { total: 30 });
  assert.equal(sent.length, 0);
});

test("SDK failures never reach product code", () => {
  client.initAnalytics();
  fakePosthog.throwOnCapture = true;
  assert.doesNotThrow(() => client.captureEvent("exam_started", { total: 30 }));
  assert.doesNotThrow(() => client.captureEvent("not_registered", { total: 30 }));
});

test("disabled capture (wrong host) sends nothing and keeps nothing", () => {
  location.hostname = "cero-fallos-preview.vercel.app";
  try {
    client.captureEvent("exam_started", { total: 30 });
    client.initAnalytics();
    assert.equal(client.getAnalyticsStatus().status, "disabled");
    assert.equal(client.getAnalyticsStatus().queued, 0);
    client.captureEvent("exam_started", { total: 30 });
    assert.equal(sent.length, 0);
    assert.equal(fakePosthog.__loaded, false);
  } finally {
    location.hostname = "www.cerofallos.es";
  }
});

test("one pageview per public path change; same-path retries do not add pageviews", () => {
  client.initAnalytics();
  events.trackPageView({ pathname: "/practice" });
  events.trackPageView({ pathname: "/practice" });
  events.trackPageView({ pathname: "/practice/" });
  events.trackPageView({ pathname: "/test" });
  events.trackPageView({ pathname: "/mi-carnet" });
  events.notePrivateRoute();
  events.trackPageView({ pathname: "/test" });
  assert.deepEqual(names(), ["$pageview", "$pageview", "$pageview"]);
});

test("three consecutive exams yield three attempt ids, each with one open, activation and completion", () => {
  client.initAnalytics();
  const ids = new Set();
  for (let run = 0; run < 3; run += 1) {
    const attempt = new StudyAttempt({ studyMode: "exam", entryPoint: "direct", total: 30 });
    ids.add(attempt.id);
    // Strict Mode / re-render / double click repetitions:
    attempt.open(); attempt.open();
    attempt.activate("q1"); attempt.activate("q1"); attempt.activate("q2");
    attempt.finalizeAnswer({ questionId: "q1", topic: "senales", questionIndex: 0, isCorrect: true });
    attempt.finalizeAnswer({ questionId: "q1", topic: "senales", questionIndex: 0, isCorrect: false });
    attempt.complete({ answeredCount: 1, correctCount: 1, finishReason: "submitted", durationSeconds: 90 });
    attempt.complete({ answeredCount: 1, correctCount: 1, finishReason: "timeout" });
    assert.equal(attempt.abandon({ answeredCount: 1, reason: "exit" }), false);
  }
  assert.equal(ids.size, 3);
  const count = (name) => sent.filter((e) => e.name === name).length;
  assert.equal(count("study_session_opened"), 3);
  assert.equal(count("study_session_activated"), 3);
  assert.equal(count("study_answer_finalized"), 3);
  assert.equal(count("study_session_completed"), 3);
  assert.equal(count("study_session_abandoned"), 0);
  assert.equal(new Set(sent.map((e) => e.properties.attempt_id)).size, 3);
});

test("completion aggregates reconcile, including zero-answer timeouts", () => {
  client.initAnalytics();
  const timeout = new StudyAttempt({ studyMode: "exam", entryPoint: "unknown", total: 30 });
  timeout.open();
  const summary = timeout.complete({ answeredCount: 0, correctCount: 0, finishReason: "timeout", durationSeconds: 1800, passed: false });
  assert.deepEqual(summary, {
    total: 30, answered_count: 0, correct_count: 0, incorrect_answer_count: 0,
    unanswered_count: 30, duration_seconds: 1800, finish_reason: "timeout",
  });
  const partial = new StudyAttempt({ studyMode: "challenge", entryPoint: "referral", total: 30, referralId: "0123456789abcdef0123456789abcdef" });
  const s = partial.complete({ answeredCount: 20, correctCount: 17, finishReason: "submitted", durationSeconds: 600, passed: false });
  assert.equal(s.answered_count, s.correct_count + s.incorrect_answer_count);
  assert.equal(s.total, s.answered_count + s.unanswered_count);
  const completed = sent.filter((e) => e.name === "study_session_completed");
  assert.equal(completed.length, 2);
  assert.equal(completed[1].properties.referral_id, "0123456789abcdef0123456789abcdef");
  assert.equal(completed[1].properties.study_mode, "challenge");
  // Practice has no pass criterion: passed is never invented.
  const practice = new StudyAttempt({ studyMode: "practice", entryPoint: "home", total: 10 });
  practice.complete({ answeredCount: 10, correctCount: 9, finishReason: "submitted" });
  assert.equal("passed" in sent.at(-1).properties, false);
});

test("abandonment only after open, only once, and never after completion", () => {
  client.initAnalytics();
  const unopened = new StudyAttempt({ studyMode: "exam", entryPoint: "home", total: 30 });
  assert.equal(unopened.abandon({ answeredCount: 0, reason: "exit" }), false);
  const a = new StudyAttempt({ studyMode: "exam", entryPoint: "home", total: 30 });
  a.open();
  assert.equal(a.abandon({ answeredCount: 3, reason: "restart" }), true);
  assert.equal(a.abandon({ answeredCount: 3, reason: "restart" }), false);
  assert.equal(a.complete({ answeredCount: 3, correctCount: 3, finishReason: "submitted" }), null);
  assert.equal(a.finalizeAnswer({ questionId: "q9", topic: "senales", questionIndex: 8, isCorrect: true }), false);
  assert.deepEqual(names().filter((n) => n.startsWith("study_session")), ["study_session_opened", "study_session_abandoned"]);
});

test("entry point follows the initiating control and is not guessed", () => {
  go("/");
  entry.noteRouteChange("/");
  assert.equal(entry.resolveEntryPoint("/"), "direct");
  entry.setPendingEntry("home", "/test");
  go("/test");
  assert.equal(entry.resolveEntryPoint("/test"), "home");
  entry.noteRouteChange("/test");
  // Same-route retry from a summary CTA.
  entry.setPendingEntry("summary", "/test");
  assert.equal(entry.resolveEntryPoint("/test"), "summary");
  // Navigation without a tracked control is unknown, not seo/direct.
  go("/practice");
  assert.equal(entry.resolveEntryPoint("/practice"), "unknown");
  entry.noteRouteChange("/practice");
  // Pending entries for another path are ignored.
  entry.setPendingEntry("seo", "/temas/senales");
  assert.equal(entry.resolveEntryPoint("/practice"), "unknown");
  assert.equal(entry.resolveEntryPoint("/practice", "referral"), "referral");
});

test("referral id: same for origin and recipient, canonical, opaque, and never from invalid tokens", async () => {
  const ids = Array.from({ length: 30 }, (_, i) => `synthetic_q${i}`);
  const token = encodeChallenge({ questionIds: ids, wrong: 2, seconds: 600 });
  const origin = await deriveReferralId(token);
  assert.match(origin, /^[0-9a-f]{32}$/);
  assert.equal(await deriveReferralId(encodeURIComponent(token)), origin);
  assert.equal(await deriveReferralId(` ${token} `), origin);
  assert.notEqual(await deriveReferralId(encodeChallenge({ questionIds: ids, wrong: 3, seconds: 600 })), origin);
  assert.equal(await deriveReferralId("not-a-token"), null);
  assert.equal(await deriveReferralId(origin), null, "a referral id is not a usable challenge token");
  assert.equal(canonicalChallengeToken(origin), null);
  assert.equal(token.includes(origin), false);
});

test("without consent nothing is captured, queued or initialised; earlier events are never replayed", () => {
  localStorage.clear();
  go("/test");
  events.trackPageView({ pathname: "/test" });
  client.captureEvent("exam_started", { total: 30 });
  client.initAnalytics();
  assert.equal(fakePosthog.__loaded, false);
  assert.deepEqual(client.getAnalyticsStatus(), { status: "pending", reason: null, queued: 0 });
  // Acceptance: only later events are sent.
  consent.setConsent("granted");
  client.initAnalytics();
  assert.equal(client.getAnalyticsStatus().status, "ready");
  assert.deepEqual(names(), []);
  client.captureEvent("exam_answered", { question_index: 1 });
  assert.deepEqual(names(), ["exam_answered"]);
});

test("rejection, expiry and outdated notice versions all fail closed", () => {
  for (const raw of [
    JSON.stringify({ decision: "denied", policyVersion: consent.CONSENT_POLICY_VERSION, decidedAt: new Date().toISOString() }),
    JSON.stringify({ decision: "granted", policyVersion: "2020-01-01", decidedAt: new Date().toISOString() }),
    JSON.stringify({ decision: "granted", policyVersion: consent.CONSENT_POLICY_VERSION, decidedAt: new Date(Date.now() - consent.CONSENT_MAX_AGE_MS - 1000).toISOString() }),
    JSON.stringify({ decision: "granted", policyVersion: consent.CONSENT_POLICY_VERSION, decidedAt: new Date(Date.now() + 86_400_000).toISOString() }),
    JSON.stringify({ decision: "yes", policyVersion: consent.CONSENT_POLICY_VERSION, decidedAt: new Date().toISOString() }),
    "granted",
    "{",
  ]) {
    client.resetAnalyticsForTests();
    consent.resetConsentForTests();
    sent.length = 0;
    localStorage.clear();
    localStorage.setItem(consent.CONSENT_STORAGE_KEY, raw);
    assert.equal(consent.hasAnalyticsConsent(), false, raw);
    client.captureEvent("exam_started", { total: 30 });
    client.initAnalytics();
    assert.equal(client.getAnalyticsStatus().queued, 0, raw);
    assert.equal(sent.length, 0, raw);
  }
});

test("withdrawal stops capture at once, empties the queue, refuses pending sends and forgets the id", () => {
  client.initAnalytics();
  client.captureEvent("exam_started", { total: 30 });
  assert.equal(sent.length, 1);
  localStorage.setItem("ph_phc_synthetic_test_key_posthog", "{}");
  localStorage.setItem("cero-fallos:question-progress:v1", "{}");
  consent.setConsent("denied");
  client.stopAnalytics();
  assert.equal(client.getAnalyticsStatus().status, "withdrawn");
  assert.equal(fakePosthog.resets, 1);
  assert.deepEqual(fakePosthog.setConfigCalls.at(-1), { disable_persistence: true });
  // The dispatcher is switched off before pending batches are pushed through it.
  assert.equal(fakePosthog.__loaded, false);
  assert.equal(fakePosthog.unloads, 1);
  // An event the SDK still holds is refused by before_send.
  assert.equal(client.beforeSend({ event: "exam_answered", properties: {} }), null);
  client.captureEvent("exam_answered", { question_index: 1 });
  assert.equal(sent.length, 1);
  assert.equal(localStorage.getItem("ph_phc_synthetic_test_key_posthog"), null);
  assert.equal(localStorage.getItem("cero-fallos:question-progress:v1"), "{}");
  // Accepting again resumes for later events only.
  consent.setConsent("granted");
  client.initAnalytics();
  assert.equal(client.getAnalyticsStatus().status, "ready");
  assert.equal(fakePosthog.__loaded, true);
  assert.deepEqual(fakePosthog.setConfigCalls.at(-1), { disable_persistence: false });
  client.captureEvent("exam_answered", { question_index: 2 });
  assert.equal(sent.length, 2);
});

test("an attempt that started before consent never sends attempt data; the next attempt is complete", () => {
  localStorage.clear();
  go("/test");
  const early = new StudyAttempt({ studyMode: "exam", entryPoint: "direct", total: 30 });
  early.open();
  early.activate("q1");
  early.finalizeAnswer({ questionId: "q1", topic: "senales", questionIndex: 0, isCorrect: true });
  consent.setConsent("granted");
  client.initAnalytics();
  // Same attempt after acceptance: answers, completion and attempt-linked events stay silent.
  early.finalizeAnswer({ questionId: "q2", topic: "senales", questionIndex: 1, isCorrect: false });
  early.complete({ answeredCount: 2, correctCount: 1, finishReason: "submitted", passed: false });
  client.captureEvent("exam_completed", { total: 30, correct: 1, wrong: 1, passed: false, ...early.context });
  client.captureEvent("challenge_available", { attempt_id: early.id, origin: "exam", total: 30 });
  assert.equal(client.isAttemptCollectable(early.id), false);
  assert.deepEqual(names(), []);
  // Events without an attempt still flow.
  client.captureEvent("service_worker_registered");
  assert.deepEqual(names(), ["service_worker_registered"]);
  // A new attempt in the consent period: full lifecycle.
  const next = new StudyAttempt({ studyMode: "exam", entryPoint: "direct", total: 30 });
  next.open();
  next.activate("q3");
  next.finalizeAnswer({ questionId: "q3", topic: "senales", questionIndex: 0, isCorrect: true });
  next.complete({ answeredCount: 1, correctCount: 1, finishReason: "submitted", passed: false });
  assert.deepEqual(names().slice(1), ["study_session_opened", "study_session_activated", "study_answer_finalized", "study_session_completed"]);
  assert.ok(sent.slice(1).every((e) => e.properties.attempt_id === next.id));
});

test("an attempt that lives through a withdrawal and re-acceptance does not send its completion", () => {
  client.initAnalytics();
  const attempt = new StudyAttempt({ studyMode: "practice", entryPoint: "direct", total: 10 });
  attempt.open();
  assert.deepEqual(names(), ["study_session_opened"]);
  consent.setConsent("denied");
  client.stopAnalytics();
  consent.setConsent("granted");
  client.initAnalytics();
  attempt.complete({ answeredCount: 3, correctCount: 2, finishReason: "submitted" });
  assert.deepEqual(names(), ["study_session_opened"]);
  // Tool attempts follow the same rule.
  const tool = client.beginAttemptScope();
  client.captureEvent("tool_started", { tool_id: "trailer_eligibility", entry_point: "direct", tool_attempt_id: tool });
  assert.equal(names().at(-1), "tool_started");
  client.captureEvent("tool_completed", { tool_id: "trailer_eligibility", tool_attempt_id: "unregistered-id-123456", duration_seconds: 3 });
  assert.equal(names().at(-1), "tool_started");
});

test("expiry while a page is open ends the consent period", () => {
  const realNow = Date.now;
  let now = Date.parse("2027-06-01T00:00:00Z");
  Date.now = () => now;
  try {
    localStorage.setItem(consent.CONSENT_STORAGE_KEY, grantedRecord(consent.CONSENT_POLICY_VERSION, new Date(now - consent.CONSENT_MAX_AGE_MS + 60_000).toISOString()));
    client.initAnalytics();
    const attempt = new StudyAttempt({ studyMode: "exam", entryPoint: "direct", total: 30 });
    attempt.open();
    assert.equal(sent.length, 1);
    now += 61_000; // the acceptance is now older than 12 months
    attempt.complete({ answeredCount: 1, correctCount: 1, finishReason: "submitted" });
    client.captureEvent("service_worker_registered");
    assert.equal(sent.length, 1);
    assert.equal(client.getAnalyticsStatus().status, "withdrawn");
    assert.equal(consent.currentConsentPeriod(), null);
  } finally {
    Date.now = realNow;
  }
});

test("an acceptance made on the open page also expires on that page", () => {
  localStorage.clear();
  const announced = [];
  const realDispatch = window.dispatchEvent;
  window.dispatchEvent = (event) => {
    announced.push(event.type);
    return true;
  };
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: Date.parse("2027-06-01T00:00:00Z") });
  try {
    consent.setConsent("granted");
    assert.equal(consent.hasAnalyticsConsent(), true);
    const before = announced.length;
    mock.timers.tick(consent.CONSENT_MAX_AGE_MS - 1000);
    assert.equal(announced.length, before, "no announcement before the expiry moment");
    mock.timers.tick(2000);
    assert.equal(announced.length, before + 1, "the expiry is announced at the expiry moment");
    assert.equal(consent.hasAnalyticsConsent(), false);
  } finally {
    mock.timers.reset();
    window.dispatchEvent = realDispatch;
  }
});

test("withdrawal fails closed when the choice cannot be saved", () => {
  const cookies = new Map();
  globalThis.document = {
    get cookie() {
      return [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    },
    set cookie(value) {
      const [pair, ...attrs] = String(value).split(";");
      const [name, v] = pair.split("=");
      if (attrs.some((a) => /max-age=0|expires=Thu, 01 Jan 1970/i.test(a))) cookies.delete(name.trim());
      else cookies.set(name.trim(), v);
    },
  };
  const realSet = localStorage.setItem;
  const realRemove = localStorage.removeItem;
  try {
    client.initAnalytics();
    // 1. Writing fails, removing works: the old acceptance is removed.
    localStorage.setItem = () => {
      throw new Error("QuotaExceededError");
    };
    consent.setConsent("denied");
    client.stopAnalytics();
    assert.equal(consent.hasAnalyticsConsent(), false);
    assert.equal(localStorage.getItem(consent.CONSENT_STORAGE_KEY), null);
    consent.resetConsentForTests(); // simulates a reload
    assert.equal(consent.hasAnalyticsConsent(), false);

    // 2. Writing and removing both fail: the refusal cookie keeps it closed after a reload.
    localStorage.setItem = realSet;
    localStorage.setItem(consent.CONSENT_STORAGE_KEY, grantedRecord(consent.CONSENT_POLICY_VERSION));
    localStorage.setItem = () => {
      throw new Error("blocked");
    };
    localStorage.removeItem = () => {
      throw new Error("blocked");
    };
    consent.setConsent("denied");
    assert.equal(consent.hasAnalyticsConsent(), false);
    assert.ok(cookies.has(consent.CONSENT_DENIED_COOKIE));
    consent.resetConsentForTests(); // reload: the stored record still says "granted"
    assert.equal(localStorage.getItem(consent.CONSENT_STORAGE_KEY) !== null, true);
    assert.equal(consent.hasAnalyticsConsent(), false);
    client.captureEvent("service_worker_registered");
    assert.equal(sent.filter((e) => e.name === "service_worker_registered").length, 0);

    // A later acceptance that is saved clears the refusal cookie.
    localStorage.setItem = realSet;
    localStorage.removeItem = realRemove;
    consent.setConsent("granted");
    assert.equal(cookies.has(consent.CONSENT_DENIED_COOKIE), false);
    consent.resetConsentForTests();
    assert.equal(consent.hasAnalyticsConsent(), true);
  } finally {
    localStorage.setItem = realSet;
    localStorage.removeItem = realRemove;
    delete globalThis.document;
  }
});
