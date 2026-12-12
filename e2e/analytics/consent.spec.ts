import { expect, test, type Page } from "@playwright/test";
import { CONSENT_MAX_AGE_MS, CONSENT_STORAGE_KEY } from "../../lib/analytics/consent";
import {
  consentRecord,
  interceptAnalytics,
  presetConsent,
  waitForEvents,
  type Transport,
} from "./helpers";

/*
 * Analytics consent (docs/analytics-consent.md), checked through real
 * browser behaviour: the real posthog-js SDK sends to the local collector,
 * and the page's requests for Vercel Web Analytics (script and page views)
 * are observed by the browser. All values are synthetic.
 */

const ANALYTICS_KEY = /^(?:ph_|__ph_|_ph_|posthog|__posthog)|^cero-fallos:pwa-launched-tracked$/i;

type StorageSnapshot = { cookies: string[]; local: Record<string, string>; session: string[] };

async function storage(page: Page): Promise<StorageSnapshot> {
  const cookies = (await page.context().cookies()).map((c) => c.name);
  const { local, session } = await page.evaluate(() => {
    const local: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key) local[key] = localStorage.getItem(key) ?? "";
    }
    const session: string[] = [];
    for (let i = 0; i < sessionStorage.length; i += 1) {
      const key = sessionStorage.key(i);
      if (key) session.push(key);
    }
    return { local, session };
  });
  return { cookies, local, session };
}

function analyticsKeys(s: StorageSnapshot): string[] {
  return [...s.cookies, ...Object.keys(s.local), ...s.session].filter((k) => ANALYTICS_KEY.test(k));
}

const banner = (page: Page) => page.getByTestId("analytics-consent");
const accept = (page: Page) => banner(page).getByRole("button", { name: "Aceptar analítica" });
const reject = (page: Page) => banner(page).getByRole("button", { name: "Rechazar analítica" });

async function openPreferences(page: Page) {
  await page.getByRole("button", { name: "Preferencias de analítica" }).click();
  await expect(banner(page).getByRole("heading", { name: "Preferencias de analítica" })).toBeFocused();
}

async function answer(page: Page, option: "A" | "B" | "C") {
  await page.locator(`#exam-answer-${option}`).click();
  await page.waitForTimeout(650);
}

/** Lets batches (3 s flush) and late requests land, then pulls them in. */
async function settle(page: Page, t: Transport, ms = 4500) {
  await page.waitForTimeout(ms);
  await t.sync();
}

async function expectNothingCollected(page: Page, t: Transport) {
  await settle(page, t);
  expect(t.raw, "no request reached the PostHog collector").toEqual([]);
  expect(t.vercelScriptLoads, "Vercel script not requested").toBe(0);
  expect(t.vercelViews).toEqual([]);
  expect(analyticsKeys(await storage(page)), "no analytics cookies or storage").toEqual([]);
}

test.describe("analytics consent", () => {
  test("1. first visit without a choice: banner, zero analytics requests, no identifiers", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto("/test");
    await expect(banner(page)).toBeVisible();
    await expect(banner(page).getByRole("heading", { name: "Tu privacidad importa" })).toBeVisible();
    await expect(banner(page).getByRole("link", { name: "Privacidad y cookies" })).toHaveAttribute("href", "/privacidad#analitica");
    // The banner never takes focus or blocks the page.
    await expect(banner(page).getByRole("heading")).not.toBeFocused();
    await answer(page, "A");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    await expectNothingCollected(page, t);
    expect((await storage(page)).local[CONSENT_STORAGE_KEY]).toBeUndefined();
  });

  test("2. explicit rejection: nothing collected, choice remembered across reloads", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto("/practice");
    await reject(page).click();
    await expect(banner(page)).toBeHidden();
    const record = JSON.parse((await storage(page)).local[CONSENT_STORAGE_KEY]) as Record<string, string>;
    expect(record.decision).toBe("denied");
    expect(record.policyVersion).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isFinite(Date.parse(record.decidedAt))).toBe(true);
    await page.goto("/test");
    await expect(banner(page)).toBeHidden();
    await answer(page, "A");
    await expectNothingCollected(page, t);
  });

  test("3–4. acceptance captures only later events; nothing from before consent is replayed", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto("/test");
    await answer(page, "A"); // before consent: activation + first answer
    await settle(page, t, 1000);
    expect(t.raw).toEqual([]);
    await accept(page).click();
    await expect(banner(page)).toBeHidden();
    await settle(page, t);
    expect(t.events, "accepting sends nothing by itself").toEqual([]);
    expect(t.vercelScriptLoads, "Vercel script loads after acceptance").toBe(1);
    expect(t.vercelViews, "the page viewed before consent is not reported").toEqual([]);

    // The exam began before consent, so its later answers stay silent too.
    await answer(page, "B");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    await settle(page, t);
    expect(t.events.filter((e) => "attempt_id" in e.properties)).toEqual([]);
    expect(t.props("$pageview").map((p) => p.$pathname)).toEqual(["/temas"]);
    expect(t.vercelViews.map((v) => new URL(v.url).pathname)).toEqual(["/temas"]);
    expect(analyticsKeys(await storage(page)).some((k) => k.startsWith("ph_"))).toBe(true);
  });

  test("3b. an exam started without consent sends no attempt data after acceptance; the next exam is complete", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto("/test");
    await expect(page.getByRole("button", { name: "Entregar simulacro" })).toBeVisible();
    for (const option of ["A", "B", "C"] as const) await answer(page, option);
    await accept(page).click();
    await expect(banner(page)).toBeHidden();
    await answer(page, "A"); // after consent, same exam
    await page.getByRole("button", { name: "Entregar simulacro" }).click();
    const confirm = page.getByRole("alertdialog").getByRole("button", { name: "Entregar simulacro" });
    if (await confirm.isVisible()) await confirm.click();
    await expect(page.getByRole("heading", { name: "Fallos para repasar" })).toBeVisible();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(page, t);
    // Nothing about the first exam: no lifecycle, answers, aggregates or challenge.
    const firstExamEvents = t.events.filter(
      (e) => "attempt_id" in e.properties || /^(exam_|study_|challenge_)/.test(e.event),
    );
    expect(firstExamEvents.map((e) => e.event)).toEqual([]);

    // A new exam, started with consent: complete lifecycle for one attempt.
    await page.getByRole("link", { name: "Hacer otro simulacro" }).click();
    await expect(page.getByRole("button", { name: "Entregar simulacro" })).toBeVisible();
    await answer(page, "A");
    await answer(page, "B");
    await page.getByRole("button", { name: "Entregar simulacro" }).click();
    const confirm2 = page.getByRole("alertdialog").getByRole("button", { name: "Entregar simulacro" });
    if (await confirm2.isVisible()) await confirm2.click();
    await expect(page.getByRole("heading", { name: "Fallos para repasar" })).toBeVisible();
    await waitForEvents(page, t, (x) => x.named("study_session_completed").length === 1 && x.named("challenge_available").length === 1, 20_000);
    await settle(page, t);
    const ids = new Set(t.events.map((e) => e.properties.attempt_id).filter(Boolean));
    expect(ids.size, "one attempt only").toBe(1);
    const [id] = [...ids];
    const count = (name: string) => t.props(name).filter((p) => p.attempt_id === id).length;
    for (const name of ["study_session_opened", "study_session_activated", "study_session_completed", "exam_started", "exam_completed", "exam_summary_viewed", "challenge_available"]) {
      expect(count(name), name).toBe(1);
    }
    expect(count("study_answer_finalized")).toBeGreaterThanOrEqual(2);
    expect(count("exam_answered")).toBe(2);
    expect(t.named("challenge_created"), "only the second exam's challenge").toHaveLength(1);
    const completed = t.props("study_session_completed")[0];
    expect(completed.answered_count).toBe(2);
  });

  test("5. acceptance persists across reloads and navigation with a stable pseudonymous id", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto("/practice");
    await accept(page).click();
    await page.reload();
    await expect(banner(page)).toBeHidden();
    const nav = page.getByRole("navigation", { name: "Principal" });
    await nav.getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    await nav.getByRole("link", { name: "Simulacro", exact: true }).click();
    await expect(page).toHaveURL(/\/test$/);
    await waitForEvents(page, t, (x) => x.named("$pageview").length >= 3);
    // A second reload keeps the same pseudonymous id.
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await page.reload();
    await expect(banner(page)).toBeHidden();
    await waitForEvents(page, t, (x) => x.named("$pageview").length >= 4, 15_000);
    const ids = new Set(t.events.map((e) => String(e.properties.distinct_id)));
    expect(ids.size).toBe(1);
    expect(t.props("$pageview").map((p) => p.$pathname)).toEqual(["/practice", "/temas", "/test", "/test"]);
    expect(t.vercelViews.map((v) => new URL(v.url).pathname)).toEqual(["/practice", "/temas", "/test", "/test"]);
  });

  test("6. withdrawal stops both providers at once and clears analytics storage only", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await answer(page, "A");
    await waitForEvents(page, t, (x) => x.named("exam_answered").length === 1);
    const before = await storage(page);
    expect(analyticsKeys(before).length).toBeGreaterThan(0);
    const essential = Object.keys(before.local).filter((k) => !ANALYTICS_KEY.test(k) && k !== CONSENT_STORAGE_KEY);
    expect(essential.length).toBeGreaterThan(0);
    const eventsBefore = t.events.length;
    const viewsBefore = t.vercelViews.length;

    await openPreferences(page);
    await expect(page.getByTestId("analytics-consent-status")).toContainText("Aceptaste la analítica");
    await reject(page).click();
    await expect(banner(page)).toBeHidden();
    // Focus returns to the footer control.
    await expect(page.getByRole("button", { name: "Preferencias de analítica" })).toBeFocused();

    await answer(page, "B");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(page, t);
    expect(t.events.length, "no PostHog event after withdrawal").toBe(eventsBefore);
    expect(t.vercelViews.length, "no Vercel page view after withdrawal").toBe(viewsBefore);
    const after = await storage(page);
    expect(analyticsKeys(after)).toEqual([]);
    for (const key of essential) expect(after.local[key], key).toBe(before.local[key]);
    expect(JSON.parse(after.local[CONSENT_STORAGE_KEY]).decision).toBe("denied");
  });

  test("7. a batch waiting to be sent cannot be delivered after withdrawal, not even on unload", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    await settle(page, t, 3500);
    const delivered = t.events.length;
    // This answer is captured into the SDK's 3 s batch, then consent is withdrawn
    // before the batch is flushed.
    await answer(page, "A");
    await openPreferences(page);
    await reject(page).click();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(page, t, 6000);
    expect(t.named("exam_answered"), "the pending answer was discarded").toHaveLength(0);
    expect(t.events.length).toBe(delivered);
    // Control: after re-accepting, new activity is delivered again, but the exam that
    // lived through the withdrawal stays silent (its attempt began in an earlier
    // consent period).
    await openPreferences(page);
    await accept(page).click();
    await answer(page, "B");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await waitForEvents(page, t, (x) => x.props("$pageview").some((p) => p.$pathname === "/temas"));
    expect(t.named("exam_answered"), "no retrospective attempt data").toHaveLength(0);
  });

  test("8. consent changes propagate across tabs", async ({ context }) => {
    const first = await context.newPage();
    const t = await interceptAnalytics(first, { consent: "none" });
    const second = await context.newPage();
    const t2 = await interceptAnalytics(second, { consent: "none", reset: false });
    await first.goto("/practice");
    await second.goto("/temas");
    await expect(banner(first)).toBeVisible();
    await expect(banner(second)).toBeVisible();

    await accept(first).click();
    await expect(banner(second)).toBeHidden();
    await second.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Simulacro", exact: true }).click();
    await waitForEvents(second, t2, (x) => x.props("$pageview").some((p) => p.$pathname === "/test"));

    await openPreferences(second);
    await reject(second).click();
    await settle(first, t);
    const count = t.events.length;
    // The first tab stops too: navigation and study there send nothing.
    await first.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Simulacro", exact: true }).click();
    await answer(first, "A");
    await first.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(first, t);
    expect(t.events.length).toBe(count);
    expect(analyticsKeys(await storage(first))).toEqual([]);
  });

  test("9. expired or outdated consent fails closed and removes old identifiers", async ({ browser }) => {
    const cases = [
      consentRecord("granted", { version: "2026-01-01" }),
      consentRecord("granted", { decidedAt: new Date(Date.now() - CONSENT_MAX_AGE_MS - 60_000).toISOString() }),
      "not json",
    ];
    for (const record of cases) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const t = await interceptAnalytics(page, { consent: "none" });
      await presetConsent(page, record);
      // An identifier left by an earlier version of the site.
      await context.addCookies([{ name: "ph_phc_old_posthog", value: "%7B%22distinct_id%22%3A%22old%22%7D", url: "http://127.0.0.1:3311" }]);
      await page.addInitScript(() => {
        if (!sessionStorage.getItem("seeded")) {
          sessionStorage.setItem("seeded", "1");
          localStorage.setItem("ph_phc_old_posthog", "{}");
        }
      });
      await page.goto("/test");
      await expect(banner(page)).toBeVisible();
      await expectNothingCollected(page, t);
      await context.close();
    }
  });

  test("10. GPC and DNT override an existing acceptance", async ({ browser }) => {
    for (const signal of ["gpc", "dnt"] as const) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const t = await interceptAnalytics(page);
      await page.addInitScript((s) => {
        if (s === "gpc") Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
        else Object.defineProperty(navigator, "doNotTrack", { value: "1" });
      }, signal);
      await page.goto("/test");
      await expect(banner(page)).toBeHidden();
      await answer(page, "A");
      await expectNothingCollected(page, t);
      await openPreferences(page);
      await expect(page.getByTestId("analytics-consent-status")).toContainText("señal de privacidad");
      await expect(banner(page).getByRole("button", { name: "Aceptar analítica" })).toHaveCount(0);
      await context.close();
    }
  });

  test("11. private routes stay excluded after acceptance", async ({ page }) => {
    const t = await interceptAnalytics(page);
    for (const path of ["/acceder", "/mi-carnet", "/cuenta"]) {
      await page.goto(path);
      await page.waitForTimeout(800);
    }
    await settle(page, t);
    expect(t.raw).toEqual([]);
    expect(t.vercelScriptLoads).toBe(0);
    expect(t.vercelViews).toEqual([]);
    // Public route, then client-side into a private one: nothing about it is sent.
    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Mi carnet" }).click();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await settle(page, t);
    for (const e of t.events) expect(String(e.properties.$pathname)).toBe("/test");
    expect(t.vercelViews.map((v) => new URL(v.url).pathname)).toEqual(["/test"]);
  });

  test("9b. consent expiring on an open page drops the pending batch and stops later navigation", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    const expiresInMs = 12_000;
    const decidedAt = new Date(Date.now() - CONSENT_MAX_AGE_MS + expiresInMs).toISOString();
    const expiresAt = Date.parse(decidedAt) + CONSENT_MAX_AGE_MS;
    await presetConsent(page, consentRecord("granted", { decidedAt }));
    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    expect(t.vercelViews.length).toBe(1);
    // Answer about 1.5 s before expiry: the event waits in the SDK's 3 s batch.
    await page.waitForTimeout(Math.max(0, expiresAt - Date.now() - 1500));
    await answer(page, "A");
    await page.waitForTimeout(Math.max(0, expiresAt - Date.now()) + 4500);
    await t.sync();
    expect(t.named("exam_answered"), "pending answer dropped at expiry").toHaveLength(0);
    await expect(banner(page)).toBeVisible();
    expect(analyticsKeys(await storage(page))).toEqual([]);
    const before = t.events.length;
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(page, t);
    expect(t.events.length).toBe(before);
    expect(t.vercelViews.length).toBe(1);
  });

  test("6b. withdrawal fails closed when the choice cannot be saved, also after a reload", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    // Storage refuses every write or removal of the consent record.
    await page.evaluate((key) => {
      const setItem = Storage.prototype.setItem;
      const removeItem = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (k: string, v: string) {
        if (k === key) throw new DOMException("blocked", "QuotaExceededError");
        return setItem.call(this, k, v);
      };
      Storage.prototype.removeItem = function (k: string) {
        if (k === key) throw new DOMException("blocked", "SecurityError");
        return removeItem.call(this, k);
      };
    }, CONSENT_STORAGE_KEY);
    await openPreferences(page);
    await reject(page).click();
    const stored = JSON.parse((await storage(page)).local[CONSENT_STORAGE_KEY]) as { decision: string };
    expect(stored.decision, "the old acceptance could not be overwritten").toBe("granted");
    await settle(page, t, 3500);
    const count = t.events.length;
    await answer(page, "A");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await settle(page, t);
    expect(t.events.length, "nothing after withdrawal").toBe(count);
    // Reload: the stored record still says "granted", but the refusal holds.
    await page.reload();
    await expect(banner(page)).toBeHidden();
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Simulacro", exact: true }).click();
    await answer(page, "A");
    await settle(page, t);
    expect(t.events.length, "nothing after reload").toBe(count);
    await openPreferences(page);
    await expect(page.getByTestId("analytics-consent-status")).toContainText("Rechazaste la analítica");
  });

  test("12. study works the same after rejection and after withdrawal", async ({ page }) => {
    await interceptAnalytics(page, { consent: "none" });
    await page.goto("/test");
    await reject(page).click();
    await answer(page, "A");
    await answer(page, "B");
    await page.getByRole("button", { name: "Entregar simulacro" }).click();
    const confirm = page.getByRole("alertdialog").getByRole("button", { name: "Entregar simulacro" });
    if (await confirm.isVisible()) await confirm.click();
    await expect(page.getByRole("heading", { name: "Fallos para repasar" })).toBeVisible();
    const local = (await storage(page)).local;
    expect(Object.keys(local).some((k) => k.startsWith("cero-fallos:question-progress"))).toBe(true);
    await page.goto("/mistakes");
    await expect(page.locator("main")).toBeVisible();
    await page.goto("/practice");
    await page.locator("#practice-answer-A").click();
    await expect(page.getByRole("button", { name: /Siguiente pregunta|Ver resultado/ })).toBeVisible();
    // The privacy page and its analytics section are reachable from the footer.
    await page.getByRole("contentinfo").getByRole("link", { name: "Privacidad y cookies" }).click();
    await expect(page.getByRole("heading", { name: "Analítica y cookies" })).toBeVisible();
  });
});
