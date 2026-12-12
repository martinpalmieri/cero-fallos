// Analytics privacy boundary: URL sanitisation, payload allowlist and
// capture gating. Synthetic values only.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizePublicPath,
  sanitizeUrl,
  sanitizeOutgoingEvent,
  sanitizeSdkProperty,
  containsForbiddenContext,
  toRouteLabel,
  REDACTED_CLICK_ID,
} from "../lib/analytics/sanitize.ts";
import { validateEventProperties, EVENT_REGISTRY, RETIRED_EVENTS } from "../lib/analytics/registry.ts";
import { decideAvailability, decideCapture, decideWebAnalytics, hasBrowserPrivacySignal, parseCollectionApproval, parseEnvironment } from "../lib/analytics/env.ts";

const TOKEN = Buffer.from(JSON.stringify({ v: 1, ids: Array.from({ length: 10 }, (_, i) => `q${i}`), wrong: 2, seconds: 100 })).toString("base64url");
const SITE = "https://www.cerofallos.es";

test("challenge tokens, queries and fragments never survive URL sanitisation", () => {
  assert.equal(normalizePublicPath(`/reto/${TOKEN}`), "/reto/:id");
  assert.equal(normalizePublicPath(`/reto/${TOKEN}/opengraph-image`), "/reto/:id/opengraph-image");
  assert.equal(sanitizeUrl(`${SITE}/reto/${TOKEN}?utm_source=x#frag`), `${SITE}/reto/:id`);
  assert.equal(sanitizeUrl(`${SITE}/practice?session=1712345&email=fake%40example.test#top`), `${SITE}/practice`);
  assert.equal(sanitizeUrl(`${SITE}/temas/senales/`), `${SITE}/temas/senales`);
  assert.equal(sanitizeUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeUrl(42), null);
});

test("private routes are rejected in every spelling", () => {
  for (const path of ["/acceder", "/cuenta", "/cuenta/eliminar", "/mi-carnet", "/api/account/export", "/CUENTA", "/mi%2Dcarnet"]) {
    assert.equal(normalizePublicPath(path), null, path);
    assert.equal(sanitizeUrl(`${SITE}${path}?code=12345678`), null, path);
  }
  assert.equal(normalizePublicPath("/cuentas-claras"), "/cuentas-claras");
  assert.equal(toRouteLabel("/mi-carnet"), null);
});

test("external referrers keep only the origin, so organic search classification still works", () => {
  assert.equal(sanitizeSdkProperty("$referrer", "https://www.google.com/search?q=fake+private+query"), "https://www.google.com/");
  assert.equal(sanitizeSdkProperty("$referring_domain", "www.google.com"), "www.google.com");
  assert.equal(sanitizeSdkProperty("$initial_referrer", "$direct"), "$direct");
  assert.equal(sanitizeSdkProperty("$session_entry_referrer", `${SITE}/cuenta?x=1`), undefined);
  assert.equal(sanitizeSdkProperty("$referrer", `${SITE}/reto/${TOKEN}`), `${SITE}/reto/:id`);
  assert.equal(sanitizeSdkProperty("$search_engine", "google"), "google");
});

test("bounded campaign values are kept; click ids keep presence only; free-text campaign fields are dropped", () => {
  assert.equal(sanitizeSdkProperty("utm_source", "google"), "google");
  assert.equal(sanitizeSdkProperty("$initial_utm_medium", "organic"), "organic");
  assert.equal(sanitizeSdkProperty("utm_campaign", "fake name with spaces and @email"), undefined);
  assert.equal(sanitizeSdkProperty("utm_term", "anything"), undefined);
  assert.equal(sanitizeSdkProperty("gclid", "Cj0KCQ-synthetic"), REDACTED_CLICK_ID);
  assert.equal(sanitizeSdkProperty("$initial_fbclid", "IwAR-synthetic"), REDACTED_CLICK_ID);
  assert.equal(sanitizeSdkProperty("$prev_pageview_pathname", "/cuenta"), undefined);
  assert.equal(sanitizeSdkProperty("$geoip_city_name", "X"), undefined);
  assert.equal(sanitizeSdkProperty("$some_new_url_field", `${SITE}/`), undefined);
  assert.equal(sanitizeSdkProperty("$browser", "Chrome"), "Chrome");
  // SDK fields are allowlisted: search keywords derived from the referrer,
  // titles and unknown future fields fail closed.
  assert.equal(sanitizeSdkProperty("$session_entry_ph_keyword", "fake private query"), undefined);
  assert.equal(sanitizeSdkProperty("ph_keyword", "fake private query"), undefined);
  assert.equal(sanitizeSdkProperty("$title", "Mi carnet"), undefined);
  assert.equal(sanitizeSdkProperty("$some_future_sdk_field", "x"), undefined);
  assert.equal(sanitizeSdkProperty("$session_entry_search_engine", "google"), "google");
});

function sdkEvent(event, properties, extra = {}) {
  return {
    uuid: "synthetic",
    event,
    properties: {
      token: "phc_synthetic",
      distinct_id: "anon-synthetic",
      $current_url: `${SITE}/test?email=fake@example.test`,
      $pathname: "/test",
      $host: "www.cerofallos.es",
      $referrer: "https://www.google.com/search?q=x",
      $prev_pageview_pathname: "/mi-carnet",
      title: "Mi carnet | Cero Fallos",
      ...properties,
    },
    ...extra,
  };
}

test("custom events: unknown keys dropped, URL fields cleaned, private context removed", () => {
  const out = sanitizeOutgoingEvent(
    sdkEvent("exam_completed", { total: 30, wrong: 2, email: "fake@example.test", note: "free text", supabase_user_id: "u-1" }),
    { currentPathname: "/test" },
  );
  assert.ok(out);
  assert.equal(out.properties.total, 30);
  assert.equal(out.properties.email, undefined);
  assert.equal(out.properties.note, undefined);
  assert.equal(out.properties.supabase_user_id, undefined);
  assert.equal(out.properties.title, undefined);
  assert.equal(out.properties.$prev_pageview_pathname, undefined);
  assert.equal(out.properties.$current_url, `${SITE}/test`);
  assert.equal(out.properties.$referrer, "https://www.google.com/");
  assert.equal(out.properties.token, "phc_synthetic");
  assert.equal(containsForbiddenContext(out), false);
});

test("SDK auto-events and unregistered names are dropped (web vitals, exceptions, autocapture)", () => {
  for (const name of ["$web_vitals", "$exception", "$autocapture", "$pageleave", "$rageclick", "$dead_click", "$identify", "made_up_event", ...RETIRED_EVENTS]) {
    assert.equal(sanitizeOutgoingEvent(sdkEvent(name, {}), { currentPathname: "/test" }), null, name);
  }
});

test("nothing is sent while the browser is on a private route, even a public-looking event", () => {
  for (const path of ["/acceder", "/cuenta", "/mi-carnet", "/api/account/logout"]) {
    assert.equal(sanitizeOutgoingEvent(sdkEvent("$pageview", {}), { currentPathname: path }), null);
  }
  // An event whose SDK-computed URL is private is dropped even if the current path looks public.
  assert.equal(
    sanitizeOutgoingEvent(sdkEvent("$pageview", { $current_url: `${SITE}/mi-carnet`, $pathname: "/mi-carnet" }), { currentPathname: "/" }),
    null,
  );
});

test("person property updates are cleaned the same way", () => {
  const out = sanitizeOutgoingEvent(
    sdkEvent("$pageview", {}, {
      $set_once: {
        $initial_current_url: `${SITE}/reto/${TOKEN}?a=1`,
        $initial_pathname: `/reto/${TOKEN}`,
        $initial_referrer: "https://www.bing.com/search?q=private",
        $initial_gclid: "synthetic",
        email: "fake@example.test",
      },
      $set: { name: "Fake Name" },
    }),
    { currentPathname: "/reto/x" },
  );
  assert.ok(out);
  assert.deepEqual(out.$set_once, {
    $initial_current_url: `${SITE}/reto/:id`,
    $initial_pathname: "/reto/:id",
    $initial_referrer: "https://www.bing.com/",
    $initial_gclid: REDACTED_CLICK_ID,
  });
  assert.deepEqual(out.$set, {});
  assert.equal(JSON.stringify(out).includes(TOKEN), false);
});

test("fail closed if any serialised field still carries private or token context", () => {
  assert.equal(containsForbiddenContext({ a: `${SITE}/cuenta` }), true);
  assert.equal(containsForbiddenContext({ a: `/reto/${TOKEN}` }), true);
  assert.equal(containsForbiddenContext({ a: "/reto/:id" }), false);
  assert.equal(containsForbiddenContext({ a: "/temas/señales" }), false);
});

test("registry validation drops unexpected keys and invalid values and enforces required fields", () => {
  const ok = validateEventProperties("study_answer_finalized", {
    attempt_id: "3f1c2a7e-8b9d-4c1e-9f2a-1b2c3d4e5f60",
    study_mode: "exam",
    entry_point: "home",
    question_id: "q_1",
    topic: "senales",
    question_index: 0,
    is_correct: true,
    total: 30,
    selected_answer_text: "free text",
    extra: 1,
  });
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.dropped.sort(), ["extra", "selected_answer_text"]);
  assert.equal("selected_answer_text" in ok.properties, false);

  const bad = validateEventProperties("study_answer_finalized", { attempt_id: "not-a-uuid", study_mode: "exam" });
  assert.deepEqual(bad, { ok: false, reason: "missing_required", dropped: ["attempt_id"] });
  assert.equal(validateEventProperties("nope", {}).ok, false);
  assert.equal(validateEventProperties("share_failed", {
    source: "exam", target: "exam", share_attempt_id: "3f1c2a7e-8b9d-4c1e-9f2a-1b2c3d4e5f60", failure_category: "TypeError: secret at line 1",
  }).ok, false);
  assert.equal(validateEventProperties("seo_cta_clicked", { page: "/cuenta?x=1", target: "/test", position: "body" }).ok, false);
});

test("every registry property spec is bounded (no unbounded free-text strings)", () => {
  for (const [name, spec] of Object.entries(EVENT_REGISTRY)) {
    for (const [key, prop] of Object.entries(spec.props)) {
      if (prop.type === "string") {
        assert.ok("values" in prop || (prop.max <= 200 && prop.pattern instanceof RegExp), `${name}.${key}`);
        if (!("values" in prop)) assert.equal(prop.pattern.test("fake person@example.test"), false, `${name}.${key} accepts free text`);
      }
    }
  }
});

test("route labels keep public paths and static anchors only", () => {
  assert.equal(toRouteLabel("test-senales"), "/test-senales");
  assert.equal(toRouteLabel("/#progreso"), "/#progreso");
  assert.equal(toRouteLabel("/temas?x=1"), "/temas");
  assert.equal(toRouteLabel("https://example.com/"), null);
});

test("capture runs only for production on the production host, or test on loopback to a non-PostHog destination", () => {
  const base = { hasKey: true, apiHost: "https://eu.i.posthog.com", privacySignal: false, collectionApproved: true, consent: true };
  assert.deepEqual(decideCapture({ ...base, environment: "production", hostname: "www.cerofallos.es" }), { enabled: true });
  assert.equal(decideCapture({ ...base, environment: "production", hostname: "cero-fallos-git-x.vercel.app" }).enabled, false);
  assert.equal(decideCapture({ ...base, environment: "production", hostname: "localhost" }).enabled, false);
  assert.equal(decideCapture({ ...base, environment: "preview", hostname: "www.cerofallos.es" }).enabled, false);
  assert.equal(decideCapture({ ...base, environment: "development", hostname: "localhost" }).enabled, false);
  assert.deepEqual(decideCapture({ ...base, environment: "test", hostname: "127.0.0.1" }), { enabled: false, reason: "test_destination" });
  assert.deepEqual(decideCapture({ ...base, environment: "test", hostname: "127.0.0.1", apiHost: "/ingest" }), { enabled: false, reason: "test_destination" });
  assert.deepEqual(decideCapture({ ...base, environment: "test", hostname: "127.0.0.1", apiHost: "https://posthog-mock.invalid" }), { enabled: true });
  assert.deepEqual(decideCapture({ ...base, environment: "test", hostname: "www.cerofallos.es", apiHost: "https://posthog-mock.invalid" }), { enabled: false, reason: "hostname" });
  assert.deepEqual(decideCapture({ ...base, hasKey: false, environment: "production", hostname: "www.cerofallos.es" }), { enabled: false, reason: "no_key" });
  assert.deepEqual(decideCapture({ ...base, privacySignal: true, environment: "production", hostname: "www.cerofallos.es" }), { enabled: false, reason: "privacy_signal" });
  assert.equal(parseEnvironment(undefined), "development");
  assert.equal(parseEnvironment("prod"), "development");
  assert.equal(hasBrowserPrivacySignal({ globalPrivacyControl: true }), true);
  assert.equal(hasBrowserPrivacySignal({ doNotTrack: "1" }), true);
  assert.equal(hasBrowserPrivacySignal({ doNotTrack: "unspecified" }), false);
});

test("production collection is off unless explicitly approved; privacy signals are not a substitute", () => {
  const prod = { hasKey: true, apiHost: "https://eu.i.posthog.com", environment: "production", hostname: "www.cerofallos.es", consent: true };
  assert.deepEqual(decideCapture({ ...prod, privacySignal: false, collectionApproved: false }), { enabled: false, reason: "collection_not_approved" });
  assert.deepEqual(decideCapture({ ...prod, privacySignal: false, collectionApproved: true }), { enabled: true });
  assert.equal(decideCapture({ ...prod, privacySignal: true, collectionApproved: true }).enabled, false);
  // The gate is a strict opt-in value, never a truthy guess.
  for (const raw of [undefined, "", "true", "1", "yes", "enabled", "APPROVED", " approved"]) {
    assert.equal(parseCollectionApproval(raw), false, String(raw));
  }
  assert.equal(parseCollectionApproval("approved"), true);
});

test("collection needs both the master gate and a valid consent; GPC/DNT override consent", () => {
  const prod = { hasKey: true, apiHost: "https://eu.i.posthog.com", environment: "production", hostname: "www.cerofallos.es", privacySignal: false };
  assert.deepEqual(decideCapture({ ...prod, collectionApproved: true, consent: false }), { enabled: false, reason: "no_consent" });
  assert.deepEqual(decideCapture({ ...prod, collectionApproved: false, consent: true }), { enabled: false, reason: "collection_not_approved" });
  assert.deepEqual(decideCapture({ ...prod, collectionApproved: true, consent: true, privacySignal: true }), { enabled: false, reason: "privacy_signal" });
  assert.deepEqual(decideAvailability({ ...prod, collectionApproved: true }), { enabled: true });
  const web = { environment: "production", hostname: "www.cerofallos.es", privacySignal: false, collectionApproved: true };
  assert.equal(decideWebAnalytics({ ...web, consent: false }), false);
  assert.equal(decideWebAnalytics({ ...web, consent: true, collectionApproved: false }), false);
  assert.equal(decideWebAnalytics({ ...web, consent: true, privacySignal: true }), false);
});

test("consent records: strict parsing, version and expiry", async () => {
  const { parseConsentRecord, CONSENT_POLICY_VERSION, CONSENT_MAX_AGE_MS, isAnalyticsStorageKey } = await import("../lib/analytics/consent.ts");
  const now = Date.parse("2027-01-01T00:00:00Z");
  const rec = (o) => JSON.stringify({ decision: "granted", policyVersion: CONSENT_POLICY_VERSION, decidedAt: "2026-12-31T00:00:00Z", ...o });
  assert.equal(parseConsentRecord(rec({}), now)?.decision, "granted");
  assert.equal(parseConsentRecord(rec({ decision: "denied" }), now)?.decision, "denied");
  assert.equal(parseConsentRecord(rec({ policyVersion: "old" }), now), null);
  assert.equal(parseConsentRecord(rec({ decidedAt: new Date(now - CONSENT_MAX_AGE_MS - 1).toISOString() }), now), null);
  assert.equal(parseConsentRecord(rec({ decidedAt: "2027-02-01T00:00:00Z" }), now), null);
  assert.equal(parseConsentRecord(rec({ decidedAt: "not a date" }), now), null);
  assert.equal(parseConsentRecord(rec({ decision: true }), now), null);
  assert.equal(parseConsentRecord("[]", now), null);
  assert.equal(parseConsentRecord(null, now), null);
  // Only analytics keys are ever removed.
  for (const key of ["ph_phc_x_posthog", "__ph_opt_in_out_phc_x", "ph_phc_x_window_id", "cero-fallos:pwa-launched-tracked"]) {
    assert.equal(isAnalyticsStorageKey(key), true, key);
  }
  for (const key of ["sb-abc-auth-token", "cero-fallos:question-progress:v1", "cero-fallos:streak:v1", "cero-fallos:question-reports:v1", "cero-fallos:visit-count", "cero-fallos:exam-completed", "cero-fallos:pwa-install-dismissed-at", "cero-fallos:analytics-consent", "phone"]) {
    assert.equal(isAnalyticsStorageKey(key), false, key);
  }
});

test("Vercel Web Analytics follows the same environment, host, approval, consent and privacy-signal rules", () => {
  const ok = { environment: "production", hostname: "www.cerofallos.es", privacySignal: false, collectionApproved: true, consent: true };
  assert.equal(decideWebAnalytics(ok), true);
  assert.equal(decideWebAnalytics({ ...ok, collectionApproved: false }), false);
  assert.equal(decideWebAnalytics({ ...ok, privacySignal: true }), false);
  assert.equal(decideWebAnalytics({ ...ok, environment: "preview" }), false);
  // Test builds load it on loopback only (requests are intercepted by the browser suite).
  assert.equal(decideWebAnalytics({ ...ok, environment: "test", hostname: "127.0.0.1" }), true);
  assert.equal(decideWebAnalytics({ ...ok, environment: "test", hostname: "www.cerofallos.es" }), false);
  assert.equal(decideWebAnalytics({ ...ok, environment: "development", hostname: "localhost" }), false);
  assert.equal(decideWebAnalytics({ ...ok, hostname: "cero-fallos-git-x.vercel.app" }), false);
});

test("every real public route survives path sanitisation unchanged", async () => {
  const { SEO_PAGE_SLUGS } = await import("../lib/seo/permisoBPages.ts");
  const { getStudyPageSlugs } = await import("../lib/seo/studyPages.ts");
  const { readFileSync, readdirSync, statSync } = await import("node:fs");
  const topics = JSON.parse(readFileSync(new URL("../data/dgt/topics.json", import.meta.url), "utf8"));
  // Static page routes from the app directory (route groups removed, dynamic segments skipped).
  const staticRoutes = [];
  const walk = (dir, prefix) => {
    for (const name of readdirSync(dir)) {
      const full = `${dir}/${name}`;
      if (!statSync(full).isDirectory()) {
        if (name === "page.tsx") staticRoutes.push(prefix || "/");
        continue;
      }
      if (name.startsWith("[") || name.startsWith("_") || name === "api") continue;
      walk(full, name.startsWith("(") ? prefix : `${prefix}/${name}`);
    }
  };
  walk(new URL("../app", import.meta.url).pathname, "");
  const publicRoutes = staticRoutes.filter((route) => normalizePublicPath(route) !== null || /acceder|cuenta|mi-carnet/.test(route));
  const expectedSame = [
    ...publicRoutes.filter((route) => !/acceder|cuenta|mi-carnet/.test(route)),
    ...SEO_PAGE_SLUGS.map((slug) => `/${slug}`),
    ...getStudyPageSlugs().map((slug) => `/${slug}`),
    ...topics.map((topic) => `/temas/${topic.id}`),
    "/reto/:id",
    "/reto/:id/opengraph-image",
  ];
  assert.ok(expectedSame.length > 40, `route inventory looks too small: ${expectedSame.length}`);
  const changed = expectedSame.filter((route) => normalizePublicPath(route) !== route);
  assert.deepEqual(changed, []);
});

test("unknown paths cannot carry emails, numbers, ids or tokens", () => {
  const cases = {
    "/fake.person@example.test": "/:redacted",
    "/fake.person%40example.test": "/:redacted",
    "/temas/600123456": "/temas/:redacted",
    "/usuario/8f14e45f-ceea-467a-9575-8d1c2b3a4c5d": "/usuario/:redacted",
    "/a1b2c3d4e5f6a7b8c9d0": "/:redacted",
    "/Juan Perez": "/:redacted",
    "/Test": "/:redacted",
    "/a/b/c/d/e": "/a/b/c/:redacted",
    "/test-senales/": "/test-senales",
  };
  for (const [input, expected] of Object.entries(cases)) {
    assert.equal(normalizePublicPath(input), expected, input);
  }
  assert.equal(sanitizeUrl(`${SITE}/fake.person@example.test?x=1`), `${SITE}/:redacted`);
});

test("campaign values must be short labels; utm_medium must be a known medium", () => {
  assert.equal(sanitizeSdkProperty("utm_source", "Google"), "google");
  assert.equal(sanitizeSdkProperty("utm_source", "chatgpt.com"), "chatgpt.com");
  assert.equal(sanitizeSdkProperty("utm_campaign", "spring_2027"), "spring_2027");
  assert.equal(sanitizeSdkProperty("utm_medium", "cpc"), "cpc");
  assert.equal(sanitizeSdkProperty("utm_medium", "juan"), undefined);
  for (const value of ["fake.person@example.test", "fake+tag", "600123456", "a1b2c3d4e5f6a7b8c9d0", "two words", "x".repeat(41), "%40"]) {
    assert.equal(sanitizeSdkProperty("utm_campaign", value), undefined, value);
    assert.equal(sanitizeSdkProperty("$initial_utm_source", value), undefined, value);
  }
});

test("returning homepage exposure accepts common v2 fields and no additional properties", () => {
  const result = sanitizeOutgoingEvent(sdkEvent("returning_homepage_viewed", {
    schema_version: 2,
    environment: "production",
    app_version: "synthetic",
    display_mode: "browser",
    $session_id: "synthetic-session",
    $current_url: `${SITE}/?email=fake@example.test`,
    $pathname: "/",
    accuracy: 100,
    answered_questions: 30,
    question_id: "q-private",
    attempt_id: "synthetic-attempt",
  }), { currentPathname: "/" });
  assert.ok(result);
  assert.deepEqual(
    Object.keys(result.properties).filter((key) => !key.startsWith("$")).sort(),
    ["app_version", "display_mode", "distinct_id", "environment", "schema_version", "token"],
  );
  assert.equal(result.properties.$current_url, `${SITE}/`);
  assert.equal(result.properties.$session_id, "synthetic-session");
});
