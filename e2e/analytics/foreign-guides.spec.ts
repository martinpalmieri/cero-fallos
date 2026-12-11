import { expect, test, type Page } from "@playwright/test";
import { forbiddenFindings, interceptAnalytics, waitForEvents, type Transport } from "./helpers";

/*
 * Foreign licence guides (Wave 2): the document checklist, the cost
 * calculator and the official CTA, checked with the real posthog-js SDK
 * against the local collector. All values are synthetic.
 */

const CHECKLIST_PAGE = "/carnet-extranjero/documentos-canje";
const CALCULATOR_PAGE = "/en/foreign-driving-licence/exchange-cost";

const banner = (page: Page) => page.getByTestId("analytics-consent");

/** Lets batches (3 s flush) and late requests land, then pulls them in. */
async function settle(page: Page, t: Transport, ms = 4500) {
  await page.waitForTimeout(ms);
  await t.sync();
}

/** Custom (non-SDK) properties of an event. */
function custom(props: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(props).filter(([k]) => !k.startsWith("$") && !["token", "distinct_id", "uuid"].includes(k)),
  );
}

const TOOL_KEYS = ["tool_id", "entry_point", "tool_attempt_id", "duration_seconds"];
const BASE_KEYS = ["schema_version", "environment", "app_version", "display_mode"];

function expectOnlyAllowedToolKeys(props: Record<string, unknown>) {
  const unexpected = Object.keys(custom(props)).filter((k) => !TOOL_KEYS.includes(k) && !BASE_KEYS.includes(k));
  expect(unexpected, "no tool input, choice, count or amount in the payload").toEqual([]);
}

async function tickAll(page: Page) {
  const boxes = page.locator("#lista-preparacion input[type=checkbox]");
  const count = await boxes.count();
  expect(count).toBe(6);
  for (let i = 0; i < count; i += 1) await boxes.nth(i).check();
}

test.describe("foreign licence guides", () => {
  test("landing view uses the <guide id>-<locale> slug", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/uk/inozemne-vodiiske-posvidchennia/zapys-na-obmin");
    await waitForEvents(page, t, (x) => x.named("seo_landing_viewed").length === 1);
    const landing = t.props("seo_landing_viewed")[0];
    expect(landing.slug).toBe("exchange-appointment-uk");
    expect(landing.page_type).toBe("guide");
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("checklist: one start and one completion per attempt; reset starts a new attempt; no labels or counts sent", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto(CHECKLIST_PAGE);
    await expect(page.locator("#lista-preparacion")).toBeVisible();
    // Nothing is focused automatically, so no on-screen keyboard opens.
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");

    await page.locator("#lista-preparacion input[type=checkbox]").first().check();
    await waitForEvents(page, t, (x) => x.named("tool_started").length === 1, 15_000);
    await page.locator("#lista-preparacion input[type=checkbox]").first().uncheck();
    await tickAll(page);
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 1, 15_000);
    // Unticking and re-ticking within the same attempt does not complete it again.
    await page.locator("#lista-preparacion input[type=checkbox]").nth(2).uncheck();
    await page.locator("#lista-preparacion input[type=checkbox]").nth(2).check();
    await settle(page, t, 5000);
    expect(t.named("tool_started")).toHaveLength(1);
    expect(t.named("tool_completed")).toHaveLength(1);

    await page.getByRole("button", { name: "Reiniciar" }).click();
    await tickAll(page);
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 2, 15_000);

    const started = t.props("tool_started");
    const completed = t.props("tool_completed");
    expect(started).toHaveLength(2);
    expect(new Set(started.map((p) => p.tool_attempt_id)).size).toBe(2);
    expect(completed.map((p) => p.tool_attempt_id)).toEqual(started.map((p) => p.tool_attempt_id));
    for (const p of started) {
      expect(p.tool_id).toBe("exchange_document_checklist");
      expect(p.entry_point).toBe("seo");
      expectOnlyAllowedToolKeys(p);
    }
    for (const p of completed) {
      expect(typeof p.duration_seconds).toBe("number");
      expectOnlyAllowedToolKeys(p);
    }
    expect(forbiddenFindings(t, ["Pasaporte", "Certificado", "checked", "6 de 6"])).toEqual([]);
  });

  test("calculator: no completion while invalid; one per attempt for a settled valid total; amounts never sent", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto(CALCULATOR_PAGE);
    const medical = page.getByLabel("Medical examination (€)");
    const extras = page.getByLabel("Other expenses (€) · optional");
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
    await expect(medical).toHaveAttribute("inputmode", "decimal");

    await medical.fill("12.345");
    await waitForEvents(page, t, (x) => x.named("tool_started").length === 1, 15_000);
    await expect(medical).toHaveAttribute("aria-invalid", "true");
    await settle(page, t, 5000);
    expect(t.named("tool_completed")).toHaveLength(0);

    await medical.fill("");
    await medical.pressSequentially("47.53", { delay: 40 });
    await extras.fill("19.99");
    await expect(page.getByRole("status").filter({ hasText: "Estimated total" })).toContainText("€96.39");
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 1, 15_000);
    await extras.fill("20.01");
    await settle(page, t, 5000);
    expect(t.named("tool_started")).toHaveLength(1);
    expect(t.named("tool_completed")).toHaveLength(1);

    const started = t.props("tool_started")[0];
    const completed = t.props("tool_completed")[0];
    expect(started.tool_id).toBe("exchange_cost_calculator");
    expect(started.entry_point).toBe("seo");
    expect(completed.tool_attempt_id).toBe(started.tool_attempt_id);
    for (const p of [started, completed]) {
      expectOnlyAllowedToolKeys(p);
      const values = Object.values(custom(p)).map(String);
      for (const amount of ["12.345", "47.53", "19.99", "20.01", "96.39", "28.87", "9639", "2887"]) {
        expect(values).not.toContain(amount);
      }
    }
    expect(forbiddenFindings(t, ["47.53", "19.99", "20.01", "96.39", "12.345", "EUR"])).toEqual([]);
  });

  test("without consent nothing is sent; accepting later sends nothing retroactively", async ({ page }) => {
    const t = await interceptAnalytics(page, { consent: "none" });
    await page.goto(CHECKLIST_PAGE);
    await expect(banner(page)).toBeVisible();
    await tickAll(page);
    await settle(page, t, 3000);
    expect(t.raw, "no request before consent").toEqual([]);

    await banner(page).getByRole("button", { name: "Aceptar analítica" }).click();
    await expect(banner(page)).toBeHidden();
    await settle(page, t, 5000);
    expect(t.named("tool_started"), "the earlier interaction is not replayed").toHaveLength(0);
    expect(t.named("tool_completed")).toHaveLength(0);

    // A new interaction after acceptance is a fresh attempt.
    await page.locator("#lista-preparacion input[type=checkbox]").nth(1).uncheck();
    await page.locator("#lista-preparacion input[type=checkbox]").nth(1).check();
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 1, 15_000);
    expect(t.named("tool_started")).toHaveLength(1);
  });

  test("withdrawal stops tool events immediately", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto(CALCULATOR_PAGE);
    await page.getByLabel("Medical examination (€)").fill("50");
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 1, 15_000);
    const before = t.events.length;

    await page.getByRole("button", { name: "Preferencias de analítica" }).click();
    await banner(page).getByRole("button", { name: "Rechazar analítica" }).click();
    await expect(banner(page)).toBeHidden();
    await page.getByRole("button", { name: "Reset" }).click();
    await page.getByLabel("Medical examination (€)").fill("60");
    await settle(page, t, 5000);
    expect(t.events.length, "no event after withdrawal").toBe(before);
  });

  test("GPC and DNT: tools work and nothing is sent", async ({ browser }) => {
    for (const signal of ["gpc", "dnt"] as const) {
      const context = await browser.newContext();
      const page = await context.newPage();
      const t = await interceptAnalytics(page);
      await page.addInitScript((s) => {
        if (s === "gpc") Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
        else Object.defineProperty(navigator, "doNotTrack", { value: "1" });
      }, signal);
      await page.goto(CALCULATOR_PAGE);
      await page.getByLabel("Medical examination (€)").fill("50");
      await expect(page.getByRole("status").filter({ hasText: "Estimated total" })).toContainText("€78.87");
      await settle(page, t, 5000);
      expect(t.raw, `${signal}: nothing reaches the collector`).toEqual([]);
      await context.close();
    }
  });

  test("official CTA click sends fixed ids only and keeps the official URL unchanged", async ({ page }) => {
    const t = await interceptAnalytics(page);
    // Never reach the real official site from tests.
    const visited: string[] = [];
    await page.context().route(/^https:\/\/[a-z0-9.-]+\.(gob\.es|dgt\.es|gov\.ua)\//, async (route) => {
      visited.push(route.request().url());
      await route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>stub</title>" });
    });
    await page.goto("/carnet-extranjero/cita-canje");
    await waitForEvents(page, t, (x) => x.named("seo_landing_viewed").length === 1);
    const cta = page.getByRole("link", { name: "Portal de citas" }).first();
    const href = await cta.getAttribute("href");
    expect(href).not.toContain("?");
    // The page's own click handler runs first (React listens at the root);
    // this window listener then cancels the navigation so the page stays to
    // observe delivery. Real unload beacons are best-effort in every browser
    // (see analytics.spec.ts), so the SDK's pagehide flush is fired explicitly.
    await page.evaluate(() =>
      window.addEventListener("click", (event) => {
        const link = (event.target as Element | null)?.closest?.("a");
        if (link && link.getAttribute("href") === link.href && /^https:/.test(link.href)) event.preventDefault();
      }),
    );
    await cta.click();
    await expect(page).toHaveURL(/\/carnet-extranjero\/cita-canje$/);
    expect(await cta.getAttribute("href"), "destination unchanged by the click").toBe(href);
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await waitForEvents(page, t, (x) => x.named("foreign_guide_official_link_clicked").length === 1, 15_000);
    const props = t.props("foreign_guide_official_link_clicked")[0];
    expect(props).toEqual(
      expect.objectContaining({ guide_id: "exchange-appointment", locale: "es", source_id: "DGT-APPOINT" }),
    );
    const extra = Object.keys(custom(props)).filter(
      (k) => !["guide_id", "locale", "source_id", ...BASE_KEYS].includes(k),
    );
    expect(extra).toEqual([]);
    expect(JSON.stringify(props)).not.toContain(String(href));
  });
});
