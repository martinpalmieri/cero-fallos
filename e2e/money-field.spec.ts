import { test, expect, type Page } from "@playwright/test";
import { componentPage } from "./components/bundle";

// Component-level: the real MoneyField in a real browser, no server or login.
const html = componentPage("e2e/components/MoneyFieldHarness.tsx");

async function mount(page: Page, cents: number | null = null) {
  await page.route("http://component.test/**", (route) =>
    route.fulfill({ contentType: "text/html", body: html }),
  );
  await page.goto(
    `http://component.test/${cents === null ? "" : `?cents=${cents}`}`,
  );
  const input = page.getByLabel("¿Cuánto pagaste?");
  await expect(input).toBeVisible();
  const value = async () =>
    JSON.parse((await page.getByTestId("value").textContent()) ?? "null");
  return { input, value };
}

test.describe("MoneyField", () => {
  test("keeps what was typed and reports clear amounts in cents", async ({ page }) => {
    const { input, value } = await mount(page);
    for (const [typed, cents] of [
      ["12,50", 1250],
      ["12.50", 1250],
      ["450", 45000],
      ["1.250,50", 125050],
      ["1,250.50", 125050],
    ] as const) {
      await input.fill(typed);
      await expect(input).toHaveValue(typed);
      expect(await value()).toMatchObject({ cents, invalid: false });
      await expect(page.getByText(/No entendemos ese importe/)).toHaveCount(0);
    }
  });

  test("never strips characters or guesses an ambiguous amount", async ({ page }) => {
    const { input, value } = await mount(page);
    for (const typed of ["-50", "1e3", "1,250", "1.250", "12,505", "12 EUR"]) {
      await input.fill(typed);
      // Previously "-50" became "50" and "1e3" became "13".
      await expect(input, typed).toHaveValue(typed);
      expect(await value(), typed).toMatchObject({ cents: null, invalid: true });
      await expect(input).toHaveAttribute("aria-invalid", "true");
      await expect(page.getByText(/No entendemos ese importe/)).toBeVisible();
    }
  });

  test("typing one key at a time behaves the same as pasting", async ({ page }) => {
    const { input, value } = await mount(page);
    await input.pressSequentially("-50");
    await expect(input).toHaveValue("-50");
    expect(await value()).toMatchObject({ cents: null, invalid: true });
    await input.fill("");
    await input.pressSequentially("12.5");
    expect(await value()).toMatchObject({ cents: 1250, invalid: false });
  });

  test("stored amounts are editable without thousands separators", async ({ page }) => {
    for (const [cents, text] of [
      [125000, "1250"],
      [125050, "1250,50"],
      [1234567, "12345,67"],
      [1234500, "12345"], // es-ES formatting used to give "12.345"
      [1250, "12,50"],
    ] as const) {
      const { input, value } = await mount(page, cents);
      await expect(input).toHaveValue(text);
      await expect(page.getByText(/No entendemos ese importe/)).toHaveCount(0);
      // Editing without changing the figure keeps the same amount.
      await input.press("End");
      await input.press("Space");
      expect(await value()).toMatchObject({ cents, invalid: false });
    }
  });

  test("“No sé el importe” sets an unreadable text aside", async ({ page }) => {
    const { input, value } = await mount(page);
    await input.fill("1e3");
    expect(await value()).toMatchObject({ invalid: true });
    await page.getByText("No sé el importe").click();
    expect(await value()).toMatchObject({ unknown: true, invalid: false, cents: null });
    await expect(page.getByText(/No entendemos ese importe/)).toHaveCount(0);
  });
});
