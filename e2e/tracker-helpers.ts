import { expect, type Page } from "@playwright/test";
export async function save(page: Page) {
  const response = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/account/tracker") &&
      r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Guardar", exact: true }).click();
  expect((await response).status()).toBe(200);
  await expect(
    page.getByText("Guardado en tu cuenta.", { exact: false }),
  ).toBeVisible();
}
export async function expense(page: Page, amount: string, refund = false) {
  await page.getByRole("button", { name: "Añadir gasto", exact: true }).click();
  await page.locator("[name=amount_cents]").fill(amount);
  await page.locator("[name=precision]").selectOption("exact");
  await page.locator("[name=category]").selectOption("lesson_pack");
  if (refund) await page.locator("[name=direction]").selectOption("refund");
  else await page.locator("[name=purchased_minutes]").fill("450");
  await save(page);
}
export async function current(page: Page) {
  const response = await page.request.get("/api/account/tracker");
  expect(response.status()).toBe(200);
  return (await response.json()).journeys[0];
}
