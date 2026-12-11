import { expect, test, type Page } from "@playwright/test";
const isSave = (r: { url(): string; request(): { method(): string } }) =>
  new URL(r.url()).pathname === "/api/account/tracker" &&
  r.request().method() === "POST";
/** Opens one of the quick "Anotar" actions on Resumen. */
export async function quick(page: Page, name: "Clase" | "Gasto" | "Examen") {
  await page
    .getByRole("region", { name: "Anotar rápido" })
    .getByRole("button", { name, exact: true })
    .click();
  await expect(page.locator("dialog[open]")).toBeVisible();
}
export function dialog(page: Page) {
  return page.locator("dialog[open]");
}
export async function save(page: Page) {
  const response = page.waitForResponse(isSave);
  await dialog(page)
    .getByRole("button", { name: "Guardar", exact: true })
    .click();
  expect((await response).status()).toBe(200);
  await expect(dialog(page)).toHaveCount(0);
}
/** A lesson pack (10 × 45 min) or a refund, with an exact amount. */
export async function expense(page: Page, amount: string, refund = false) {
  await quick(page, "Gasto");
  if (refund) {
    await dialog(page).locator("summary", { hasText: "Más opciones" }).click();
    await dialog(page).getByText("Devolución", { exact: true }).click();
    await dialog(page).getByLabel("¿Cuánto te devolvieron?").fill(amount);
  } else await dialog(page).getByLabel("¿Cuánto pagaste?").fill(amount);
  await dialog(page).getByText("Pack de clases", { exact: true }).click();
  if (!refund) {
    await dialog(page).locator("#pack-count").fill("10");
    await dialog(page).locator("#pack-min").fill("45");
  }
  await save(page);
}
export async function current(page: Page) {
  const response = await page.request.get("/api/account/tracker");
  expect(response.status()).toBe(200);
  return (await response.json()).journeys[0];
}
export async function createJourney(page: Page) {
  await test.step("Create an ongoing por-libre journey through guided onboarding", async () => {
    await page.goto("/mi-carnet");
    await page.getByText("Estoy empezando", { exact: true }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByText("Por libre", { exact: true }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    await page.getByRole("combobox", { name: /Municipio/ }).fill("velez-mal");
    await page.getByRole("option", { name: /Vélez-Málaga/ }).click();
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    // Optional start date: left unknown.
    await page.getByRole("button", { name: "Continuar", exact: true }).click();
    const response = page.waitForResponse(isSave);
    await page
      .getByRole("button", { name: "Crear mi recorrido", exact: true })
      .click();
    expect((await response).status()).toBe(200);
    await expect(
      page.getByRole("region", { name: "Anotar rápido" }),
    ).toBeVisible();
    const row = await current(page);
    expect(row.document.mode).toBe("independent");
    expect(row.document.municipality).toBe("Vélez-Málaga");
    expect(row.document.province).toBe("Málaga");
    expect(row.document.started).toEqual({ value: null, precision: "unknown" });
  });
}
export { isSave };

