import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { interceptAnalytics, waitForEvents } from "./helpers";

const seed = JSON.parse(readFileSync("data/dgt/combined.seed.json", "utf8")) as {
  generatedQuestions: { id: string; topic: string; status: string }[];
};
const bank = seed.generatedQuestions.filter(({ status }) => status === "published" || status === "draft");
const progressKey = "cero-fallos:question-progress:v1";
const heroTitle = "Prepárate para el examen teórico del permiso B";

async function seedCorrectAnswers(page: Page, ids = [bank[0].id]) {
  const progress = Object.fromEntries(ids.map((id) => [id, {
    questionId: id,
    timesSeen: 1,
    timesCorrect: 1,
    timesWrong: 0,
    lastAnsweredAt: "2026-12-12T10:00:00Z",
  }]));
  await page.addInitScript(([key, value]) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }, [progressKey, JSON.stringify(progress)] as const);
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 740 },
  { width: 430, height: 800 },
  { width: 1280, height: 900 },
]) {
  test(`returning study action precedes acquisition and is above the fold at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await seedCorrectAnswers(page);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    const main = page.getByRole("main");
    const prep = main.getByRole("region", { name: "Tu preparación" });
    const recommended = prep.getByRole("link", { name: "Practicar preguntas", exact: true });
    const hero = main.getByRole("heading", { name: heroTitle });
    await expect(recommended).toBeInViewport({ ratio: 1 });
    expect(await recommended.boundingBox()).not.toBeNull();
    expect((await recommended.boundingBox())!.y).toBeLessThan((await hero.boundingBox())!.y);
    await expect(main.getByRole("link").first()).toHaveText("Practicar preguntas");
    await main.getByRole("link").first().focus();
    await expect(recommended).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(prep.getByRole("link", { name: "Practicar por temas" })).toBeFocused();
    await expect(prep.getByText("1 de 30 preguntas")).toBeVisible();
    await expect(prep.getByText("1 de 5 temas")).toBeVisible();
    await expect(prep.getByText("100%", { exact: true })).toBeVisible();
    await expect(prep.getByText("de preparación estimada")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
    expect(errors).toEqual([]);
  });
}

test("sufficient evidence shows a preparation estimate and recommends a complete mock exam", async ({ page }) => {
  const topics = [...new Set(bank.map(({ topic }) => topic))].slice(0, 5);
  const ids = topics.flatMap((topic) => bank.filter((row) => row.topic === topic).slice(0, 6).map(({ id }) => id));
  expect(ids).toHaveLength(30);
  await seedCorrectAnswers(page, ids);
  await page.goto("/#progreso");
  const prep = page.getByRole("region", { name: "Tu preparación" });
  await expect(prep.getByText("86%", { exact: true })).toBeVisible();
  await expect(prep.getByText("de preparación estimada")).toBeVisible();
  await expect(prep.getByText("100%", { exact: true })).toBeVisible();
  const next = prep.getByRole("link", { name: "Hacer simulacro", exact: true });
  await expect(next).toBeInViewport({ ratio: 1 });
  await expect(next).toHaveAttribute("href", "/test");
});

test("an answer in practice is recognised when navigating home and on reload", async ({ page }) => {
  await page.goto("/practice");
  await page.locator("#practice-answer-A").click();
  await page.getByRole("banner").getByRole("link", { name: "Cero Fallos — inicio" }).click();
  const prep = page.getByRole("region", { name: "Tu preparación" });
  await expect(prep.getByText("1 de 30 preguntas")).toBeVisible();
  await page.reload();
  await expect(prep.getByText("1 de 30 preguntas")).toBeVisible();
});

test("first visit and unavailable storage keep the acquisition homepage", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("link").first()).toHaveText("Empezar simulacro");
  await expect(main.getByRole("heading", { name: heroTitle })).toBeVisible();
  await expect(page.locator("head link[rel=canonical]")).toHaveAttribute("href", "https://www.cerofallos.es");

  await page.evaluate((key) => localStorage.setItem(key, "{bad json"), progressKey);
  await page.reload();
  await expect(main.getByRole("link").first()).toHaveText("Empezar simulacro");
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() { throw new DOMException("Storage disabled", "SecurityError"); },
    });
  });
  await page.reload();
  await expect(main.getByRole("link").first()).toHaveText("Empezar simulacro");
  await expect(main.getByRole("heading", { name: heroTitle })).toBeVisible();
});

test("bridges the first paint without showing the hero or empty progress to returning learners", async ({ page }) => {
  await seedCorrectAnswers(page);
  await page.addInitScript(() => {
    const shifts: number[] = [];
    Object.assign(window, { homeLayoutShifts: shifts });
    new PerformanceObserver((entries) => {
      for (const entry of entries.getEntries() as (PerformanceEntry & { hadRecentInput: boolean; value: number })[]) {
        if (!entry.hadRecentInput) shifts.push(entry.value);
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  let releaseChunks: () => void = () => {};
  const wait = new Promise<void>((resolve) => { releaseChunks = resolve; });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await wait;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.getByText("Cargando tu progreso")).toBeVisible();
    await expect(page.getByRole("heading", { name: heroTitle })).toBeHidden();
    await expect(page.getByText("Empieza a practicar", { exact: true })).toBeHidden();
  } finally {
    releaseChunks();
  }
  await expect(page.getByRole("main").getByRole("link").first()).toHaveText("Practicar preguntas");
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await page.evaluate(() =>
    (window as Window & { homeLayoutShifts?: number[] }).homeLayoutShifts?.reduce((sum, shift) => sum + shift, 0)
  )).toBeLessThan(0.01);
});

test("late hydration fills progress without moving the acquisition fallback", async ({ page }) => {
  await seedCorrectAnswers(page);
  let releaseChunks: () => void = () => {};
  const wait = new Promise<void>((resolve) => { releaseChunks = resolve; });
  await page.route("**/_next/static/**/*.js", async (route) => {
    await wait;
    await route.continue();
  });
  const main = page.getByRole("main");
  const hero = main.getByRole("heading", { name: heroTitle });
  try {
    await page.goto("/", { waitUntil: "commit" });
    await expect(hero).toBeVisible({ timeout: 3500 });
    await expect(main.getByRole("link").first()).toHaveText("Empezar simulacro");
  } finally {
    releaseChunks();
  }
  await expect(main.getByText("1 de 30 preguntas")).toBeAttached();
  await expect(main.getByRole("link").first()).toHaveText("Empezar simulacro");
});

test("a failed hydration reveals the server-rendered acquisition content", async ({ page }) => {
  await seedCorrectAnswers(page);
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/");
  const hero = page.getByRole("heading", { name: heroTitle });
  await expect(hero).toBeVisible({ timeout: 3500 });
  await expect(page.getByRole("main").getByRole("link").first()).toHaveText("Empezar simulacro");
  await expect(page.getByText("Cargando tu progreso")).toBeHidden();
});

test("a no-JavaScript visit has crawlable acquisition and exam facts", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(baseURL!);
    await expect(page.getByRole("heading", { name: heroTitle })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Así es el examen teórico del permiso B" })).toBeAttached();
    await expect(page.getByRole("main").getByRole("link").first()).toHaveAttribute("href", "/test");
  } finally {
    await context.close();
  }
});

test("reports one consented v2 exposure before the first answer in the same session", async ({ page }) => {
  const transport = await interceptAnalytics(page);
  await seedCorrectAnswers(page);
  await page.goto("/?discard=private");
  const prep = page.getByRole("region", { name: "Tu preparación" });
  await prep.getByRole("link", { name: "Practicar preguntas", exact: true }).click();
  await page.locator("#practice-answer-A").click();
  await waitForEvents(page, transport, (events) => events.named("study_session_activated").length === 1);
  const eventNames = transport.events.map(({ event }) => event);
  const exposures = transport.props("returning_homepage_viewed");
  expect(exposures).toHaveLength(1);
  expect(eventNames.indexOf("returning_homepage_viewed")).toBeLessThan(eventNames.indexOf("study_session_activated"));
  const [activated] = transport.props("study_session_activated");
  expect(typeof activated.$session_id).toBe("string");
  expect(exposures[0]).toMatchObject({
    schema_version: 2,
    environment: "test",
    $session_id: activated.$session_id,
    $pathname: "/",
    $current_url: "http://127.0.0.1:3311/",
  });
  expect(Object.keys(exposures[0]).filter((key) => !key.startsWith("$")).sort()).toEqual(
    ["app_version", "display_mode", "distinct_id", "environment", "schema_version", "token"],
  );
  expect(activated.entry_point).toBe("recommendation");
  expect(transport.props("study_recommendation_clicked")).toEqual([
    expect.objectContaining({ recommendation_type: "daily_primary", target: "/practice" }),
  ]);
});

test("consenting after the card is visible does not replay the exposure", async ({ page }) => {
  const transport = await interceptAnalytics(page, { consent: "none" });
  await seedCorrectAnswers(page);
  await page.goto("/");
  const prep = page.getByRole("region", { name: "Tu preparación" });
  await expect(prep).toBeVisible();
  const consent = page.getByTestId("analytics-consent");
  await consent.getByRole("button", { name: /Aceptar/ }).click();
  await expect(consent).toBeHidden();
  // Accepting consent sends no events on its own. Wait for a later real
  // interaction so the collector has drained the same batch.
  await prep.getByRole("link", { name: "Practicar preguntas", exact: true }).click();
  await waitForEvents(page, transport, (events) => events.named("study_recommendation_clicked").length === 1);
  expect(transport.named("returning_homepage_viewed")).toHaveLength(0);
  await page.goto("/");
  await waitForEvents(page, transport, (events) => events.named("returning_homepage_viewed").length === 1);
});

for (const signal of ["globalPrivacyControl", "doNotTrack"]) {
  test(`returning progress still works under ${signal} with no analytics request`, async ({ page }) => {
    const transport = await interceptAnalytics(page);
    await seedCorrectAnswers(page);
    await page.addInitScript((name) => {
      Object.defineProperty(navigator, name, { get: () => name === "doNotTrack" ? "1" : true });
    }, signal);
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Tu preparación" }).getByText("1 de 30 preguntas")).toBeVisible();
    await page.getByRole("region", { name: "Tu preparación" }).getByRole("link", { name: "Practicar preguntas", exact: true }).click();
    await page.locator("#practice-answer-A").click();
    await page.waitForTimeout(3300);
    await transport.sync();
    expect(transport.analyticsRequests).toEqual([]);
  });
}
