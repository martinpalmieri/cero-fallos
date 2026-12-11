// Feedback #008 (P1): private pages revalidate the session without reloading
// the document, keep client state across tab switches, and still leave at once
// on sign-out, revocation or deletion.
import { test, expect, login } from "./fixtures";
import { createJourney, dialog, quick } from "./tracker-helpers";
import type { BrowserContext, Page } from "@playwright/test";

const origin = "https://127.0.0.1:3443";

/** A value that only survives while the same document stays loaded. */
async function markDocument(page: Page) {
  await page.evaluate(() => {
    (window as unknown as { __sameDocument?: boolean }).__sameDocument = true;
  });
}
async function sameDocument(page: Page) {
  return page.evaluate(
    () =>
      (window as unknown as { __sameDocument?: boolean }).__sameDocument ===
      true,
  );
}
/** What Safari does when a page leaves for and returns from the back/forward cache. */
async function leaveToHistoryCache(page: Page) {
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })),
  );
}
async function restoreFromHistoryCache(page: Page) {
  await page.evaluate(() =>
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
  );
}
const documentHidden = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.documentElement).visibility === "hidden");
/** What a phone does when the person comes back from another app. */
async function returnToTab(page: Page) {
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
}
function countDocumentLoads(page: Page) {
  const loads: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "document" && request.frame() === page.mainFrame())
      loads.push(new URL(request.url()).pathname);
  });
  return loads;
}
function countRefreshes(page: Page) {
  const refreshes: string[] = [];
  page.on("request", (request) => {
    if (request.headers()["rsc"] === "1")
      refreshes.push(new URL(request.url()).pathname);
  });
  return refreshes;
}
async function newContext(context: BrowserContext) {
  const browser = context.browser()!;
  return browser.newContext({ baseURL: origin, ignoreHTTPSErrors: true });
}

test("Moving between Mi cuenta and Mi carnet and returning to the tab never reloads the document", async ({
  page,
  account,
}) => {
  await login(page, account.email);
  await createJourney(page);
  await page.goto("/cuenta");
  await markDocument(page);
  const loads = countDocumentLoads(page);
  const refreshes = countRefreshes(page);

  await test.step("Mi cuenta → Mi carnet → Gastos → Mi cuenta stays client-side", async () => {
    await page.getByRole("link", { name: "Ir a Mi carnet" }).click();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await expect(page.getByRole("region", { name: "Anotar rápido" })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/cuenta$/);
    await expect(page.getByRole("heading", { name: "Mi cuenta", exact: true })).toBeVisible();
    await page.goForward();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await expect(page.getByRole("region", { name: "Anotar rápido" })).toBeVisible();
    expect(await sameDocument(page)).toBe(true);
    expect(loads).toEqual([]);
  });

  await test.step("Returning to the tab revalidates on the server without a reload", async () => {
    const before = refreshes.length;
    await returnToTab(page);
    await expect.poll(() => refreshes.length).toBeGreaterThan(before);
    await expect(page.getByRole("region", { name: "Anotar rápido" })).toBeVisible();
    expect(await sameDocument(page)).toBe(true);
    expect(loads).toEqual([]);
  });

  await test.step("An open sheet survives a tab switch", async () => {
    await quick(page, "Gasto");
    await page.waitForTimeout(5_100); // Past the de-duplication gap.
    const before = refreshes.length;
    await returnToTab(page);
    await expect.poll(() => refreshes.length).toBeGreaterThan(before);
    await expect(dialog(page)).toBeVisible();
    expect(await sameDocument(page)).toBe(true);
  });

  await test.step("Typed, unsaved input defers the check until the form is discarded", async () => {
    await dialog(page).getByLabel("¿Cuánto pagaste?").fill("12,50");
    await page.waitForTimeout(5_100);
    const before = refreshes.length;
    await returnToTab(page);
    await page.waitForTimeout(1_000);
    expect(refreshes.length).toBe(before);
    await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toHaveValue(/12[,.]50?/);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Descartar cambios" }).click();
    await expect(dialog(page)).toHaveCount(0);
    // The deferred check runs at once, without waiting for another tab return.
    await expect.poll(() => refreshes.length).toBeGreaterThan(before);
    expect(await sameDocument(page)).toBe(true);
    expect(loads).toEqual([]);
  });

  await test.step("A back/forward-cache restore is hidden until checked, even with unsaved input, and keeps it", async () => {
    await quick(page, "Gasto");
    await dialog(page).getByLabel("¿Cuánto pagaste?").fill("8");
    await leaveToHistoryCache(page);
    expect(await documentHidden(page)).toBe(true);
    const before = refreshes.length;
    await restoreFromHistoryCache(page);
    await expect.poll(() => refreshes.length).toBeGreaterThan(before);
    await expect.poll(() => documentHidden(page)).toBe(false);
    await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toHaveValue("8");
    expect(await sameDocument(page)).toBe(true);
    expect(loads).toEqual([]);
  });
});

test("Sign-out in another tab, revocation from another device and local sign-out stay secure", async ({
  page,
  context,
  account,
}) => {
  await login(page, account.email);
  const other = await newContext(context);
  try {
    const phone = await other.newPage();
    await login(phone, account.email);

    await test.step("Cerrar sesión ends only this browser", async () => {
      await phone.goto("/cuenta");
      await phone.getByRole("button", { name: "Cerrar sesión", exact: true }).click();
      await expect(phone).toHaveURL(/\/acceder$/);
      expect((await phone.request.get("/api/account/export")).status()).toBe(401);
      await page.goto("/cuenta");
      await returnToTab(page);
      await expect(page.getByRole("heading", { name: "Mi cuenta", exact: true })).toBeVisible();
      expect((await page.request.get("/api/account/export")).status()).toBe(200);
    });

    // Sign-in requests are limited per IP (10 per 10 min), shared with the
    // rest of the suite: this test signs in three times only.
    await login(phone, account.email);
    await createJourney(phone);
    await test.step("All-device sign-out from another tab: this browser's tabs leave at once, another device on return", async () => {
      await page.goto("/mi-carnet");
      await phone.goto("/mi-carnet");
      await quick(phone, "Gasto");
      await dialog(phone).getByLabel("¿Cuánto pagaste?").fill("30");
      await leaveToHistoryCache(phone);
      const second = await context.newPage();
      await second.goto("/cuenta");
      await second
        .getByRole("button", { name: "Cerrar sesión en todos los dispositivos" })
        .click();
      await expect(second).toHaveURL(/\/acceder$/);
      // Same browser: told by the other tab, no user action needed.
      await expect(page).toHaveURL(/\/acceder$/);
      expect((await page.request.get("/api/account/export")).status()).toBe(401);
      await second.close();
      // Other device, restored from history with unsaved input: its session
      // was revoked, so the private tracker goes, unsaved input or not.
      await restoreFromHistoryCache(phone);
      await expect(phone.getByRole("link", { name: "Acceder a mi cuenta" })).toBeVisible();
      await expect(phone.locator("[data-mi-carnet]")).toHaveCount(0);
      await expect(phone.getByText("Vélez-Málaga")).toHaveCount(0);
      expect(await documentHidden(phone)).toBe(false);
      // Opening Mi cuenta again on that device goes to sign-in.
      await phone.goto("/cuenta");
      await expect(phone).toHaveURL(/\/acceder$/);
    });
  } finally {
    await other.close().catch(() => {});
  }
});
