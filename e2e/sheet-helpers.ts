import { expect, test, type Page } from "@playwright/test";

/**
 * Lets a test shrink `window.visualViewport` the way the iOS keyboard does:
 * the layout viewport (and so `position: fixed`) keeps its size while the
 * visible area gets shorter and may be offset. Desktop Chromium and Playwright
 * WebKit never do this by themselves, which is why the production bug passed
 * acceptance. Until a test calls `keyboard()`, the probe reports the real
 * viewport and forwards its events.
 */
export async function installViewportProbe(page: Page) {
  await page.addInitScript(() => {
    const real = window.visualViewport;
    if (!real) return;
    const fake = new EventTarget();
    const state: { height: number | null; offsetTop: number } = {
      height: null,
      offsetTop: 0,
    };
    Object.defineProperties(fake, {
      height: { get: () => state.height ?? real.height },
      offsetTop: { get: () => (state.height === null ? real.offsetTop : state.offsetTop) },
      width: { get: () => real.width },
      offsetLeft: { get: () => real.offsetLeft },
      pageTop: { get: () => real.pageTop },
      pageLeft: { get: () => real.pageLeft },
      scale: { get: () => real.scale },
    });
    for (const type of ["resize", "scroll"])
      real.addEventListener(type, () => fake.dispatchEvent(new Event(type)));
    Object.defineProperty(window, "visualViewport", { value: fake });
    Object.defineProperty(window, "__keyboard", {
      value: (height: number | null, offsetTop = 0) => {
        state.height = height;
        state.offsetTop = offsetTop;
        fake.dispatchEvent(new Event("resize"));
      },
    });
  });
}

/** Simulates the on-screen keyboard: `null` closes it. */
export async function keyboard(page: Page, visibleFraction: number | null) {
  await page.evaluate((fraction) => {
    const set = (window as unknown as {
      __keyboard: (h: number | null, top?: number) => void;
    }).__keyboard;
    set(fraction === null ? null : Math.round(window.innerHeight * fraction));
  }, visibleFraction);
  // The sheet re-measures on the next animation frame.
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
}

type Geometry = {
  visibleTop: number;
  visibleBottom: number;
  panelTop: number;
  panelBottom: number;
  headerBottom: number;
  footerTop: number | null;
  footerBottom: number | null;
  bodyClient: number;
  bodyScroll: number;
  pageScrollY: number;
};

export async function sheetGeometry(page: Page): Promise<Geometry> {
  return page.evaluate(() => {
    const sheets = document.querySelectorAll("dialog[open][data-sheet]");
    const sheet = sheets[sheets.length - 1];
    if (!sheet) throw new Error("No open sheet");
    const rect = (sel: string) =>
      sheet.querySelector(sel)?.getBoundingClientRect() ?? null;
    const body = sheet.querySelector<HTMLElement>("[data-sheet-body]")!;
    const panel = rect("[data-sheet-panel]")!;
    const footer = sheet.querySelector("[data-sheet-panel] > footer");
    const vv = window.visualViewport!;
    return {
      visibleTop: vv.offsetTop,
      visibleBottom: vv.offsetTop + vv.height,
      panelTop: panel.top,
      panelBottom: panel.bottom,
      headerBottom: rect("[data-sheet-panel] > header")!.bottom,
      footerTop: footer ? footer.getBoundingClientRect().top : null,
      footerBottom: footer ? footer.getBoundingClientRect().bottom : null,
      bodyClient: body.clientHeight,
      bodyScroll: body.scrollHeight,
      pageScrollY: window.scrollY,
    };
  });
}

/**
 * The production failure, measured: the sheet must sit inside the visible
 * area, show its content (natural height when it fits, the whole screen when
 * it does not), keep its header and actions on screen, and let every control
 * be scrolled into view and hit.
 */
export async function expectUsableSheet(page: Page, label: string) {
  await expect(page.locator("dialog[open][data-sheet]").last()).toBeVisible();
  // Let the opening animation and first measurement settle.
  await page.waitForTimeout(250);
  const g = await sheetGeometry(page);
  const msg = (what: string) => `${label}: ${what} ${JSON.stringify(g)}`;
  expect(g.panelTop, msg("panel starts above the visible area")).toBeGreaterThanOrEqual(g.visibleTop - 1);
  expect(g.panelBottom, msg("panel ends below the visible area")).toBeLessThanOrEqual(g.visibleBottom + 1);
  expect(g.headerBottom - g.panelTop, msg("header missing")).toBeGreaterThan(40);
  if (g.footerBottom !== null)
    expect(g.footerBottom, msg("actions hidden")).toBeLessThanOrEqual(g.visibleBottom + 1);
  // Content is never collapsed to a sliver.
  expect(g.bodyClient, msg("content collapsed")).toBeGreaterThanOrEqual(
    Math.min(g.bodyScroll, 120),
  );
  if (g.bodyScroll > g.bodyClient + 1) {
    // Long content: the sheet uses most of the visible height (phones:
    // all of it but the top gap; desktop: the 86vh centred panel).
    expect(g.panelBottom - g.panelTop, msg("long sheet does not use the screen")).toBeGreaterThanOrEqual(
      Math.min(g.visibleBottom - g.visibleTop - 64, (g.visibleBottom - g.visibleTop) * 0.85),
    );
  } else {
    expect(g.bodyClient, msg("short sheet cut")).toBeGreaterThanOrEqual(g.bodyScroll - 1);
  }
  // Every control can be scrolled to and actually receives the tap.
  const report = (what: string, data: unknown) =>
    // Layout numbers and the app's own control labels only: no user data.
    test.info().annotations.push({
      type: "safe-diagnostic",
      description: JSON.stringify({ sheet: label, what, data }),
    });
  report("geometry", g);
  const unreachable = await page.evaluate(() => {
    const sheets = document.querySelectorAll("dialog[open][data-sheet]");
    const sheet = sheets[sheets.length - 1];
    const body = sheet.querySelector<HTMLElement>("[data-sheet-body]")!;
    const controls = [
      ...body.querySelectorAll<HTMLElement>(
        "button, input:not(.sr-only), select, textarea, summary, label:has(> input.sr-only)",
      ),
    ].filter(
      (el) =>
        el.getClientRects().length > 0 &&
        // Content of a closed <details> keeps a box in Chromium but is hidden.
        !el.closest("details:not([open]) > :not(summary)"),
    );
    const missed: unknown[] = [];
    for (const el of controls) {
      el.scrollIntoView({ block: "nearest" });
      const r = el.getBoundingClientRect();
      const b = body.getBoundingClientRect();
      const x = Math.min(Math.max(r.left + r.width / 2, b.left + 1), b.right - 1);
      const y = Math.min(Math.max(r.top + Math.min(r.height / 2, 20), b.top + 1), b.bottom - 1);
      const hit = document.elementFromPoint(x, y);
      if (!hit || !(el === hit || el.contains(hit) || hit.contains(el)))
        missed.push({
          control: (el.getAttribute("aria-label") || el.tagName).slice(0, 40),
          rect: [r.left, r.top, r.width, r.height].map(Math.round),
          body: [b.left, b.top, b.width, b.height].map(Math.round),
          hit: hit ? `${hit.tagName}.${String(hit.className).slice(0, 60)}` : null,
        });
    }
    body.scrollTop = 0;
    return missed;
  });
  if (unreachable.length) report("unreachable", unreachable);
  expect(unreachable, `${label}: controls that cannot be reached`).toEqual([]);
  return g;
}

/** Whether the browser itself reports a touch screen (iOS Safari does;
 *  Playwright's Linux WebKit does not, even with `hasTouch`). */
export function reportsTouch(page: Page) {
  return page.evaluate(
    () =>
      matchMedia("(hover: none), (pointer: coarse), (any-pointer: coarse)")
        .matches || navigator.maxTouchPoints > 0,
  );
}
