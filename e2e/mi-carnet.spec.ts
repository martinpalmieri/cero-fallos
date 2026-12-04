import { test, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { emptyJourney } from "../lib/mi-carnet/schema";

const url = process.env.ACCOUNT_TEST_URL;
if (!url || !["localhost", "127.0.0.1"].includes(new URL(url).hostname))
  throw new Error("Disposable localhost Supabase required");
const admin = createClient(url, process.env.ACCOUNT_TEST_SERVICE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const usedMail = new Set<string>();
async function otp(email: string) {
  const mail = process.env.ACCEPTANCE_MAIL_URL!;
  if (new URL(mail).hostname !== "127.0.0.1")
    throw new Error("Local mailbox required");
  let code = "";
  await expect
    .poll(
      async () => {
        const list = await (await fetch(`${mail}/api/v1/messages`)).json();
        const message = list.messages?.find(
          (m: { ID: string; To: { Address: string }[] }) =>
            !usedMail.has(m.ID) && m.To.some((t) => t.Address === email),
        );
        if (!message) return false;
        const detail = await (
          await fetch(`${mail}/api/v1/message/${message.ID}`)
        ).json();
        code = String(detail.Text ?? detail.HTML).match(/\b\d{6}\b/)?.[0] ?? "";
        if (code) usedMail.add(message.ID);
        return !!code;
      },
      { timeout: 20_000, message: "OTP arrives in isolated Mailpit" },
    )
    .toBe(true);
  return code;
}
async function login(page: Page, email: string) {
  await page.goto("/acceder");
  await page.getByLabel("Correo electrónico").fill(email);
  await page.getByLabel("Declaro que tengo 16 años o más.").check();
  await page.getByLabel(/He leído/).check();
  await page
    .getByRole("button", { name: "Recibir código", exact: true })
    .click();
  const code = await otp(email);
  await page.getByLabel("Código del correo", { exact: true }).fill(code);
  await page.getByRole("button", { name: "Verificar y entrar" }).click();
  await expect(page).toHaveURL(/\/cuenta$/);
}
async function save(page: Page) {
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
async function expense(page: Page, amount: string, refund = false) {
  await page.getByRole("button", { name: "Añadir gasto", exact: true }).click();
  await page.locator("[name=amount_cents]").fill(amount);
  await page.locator("[name=precision]").selectOption("exact");
  await page.locator("[name=category]").selectOption("lesson_pack");
  if (refund) await page.locator("[name=direction]").selectOption("refund");
  else await page.locator("[name=purchased_minutes]").fill("450");
  await save(page);
}
async function current(page: Page) {
  const response = await page.request.get("/api/account/tracker");
  expect(response.status()).toBe(200);
  return (await response.json()).journeys[0];
}

test("real OTP, cross-device tracker, conflicts, export, deletion and responsive isolation", async ({
  page,
  browser,
}, info) => {
  const users: { id: string; email: string }[] = [];
  const second = await browser.newContext({ baseURL: "http://127.0.0.1:3100" });
  const other = await browser.newContext({ baseURL: "http://127.0.0.1:3100" });
  const desktop = info.project.name === "desktop-chromium";
  try {
    const email = `browser-${randomUUID()}@example.test`;
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
    });
    expect(created.error).toBeNull();
    users.push({ id: created.data.user!.id, email });
    const stamp = new Date().toISOString();
    expect(
      (
        await admin
          .from("profiles")
          .insert({
            user_id: users[0].id,
            eligibility_attested_at: stamp,
            notice_acknowledged_at: stamp,
            notice_version: "test",
          })
      ).error,
    ).toBeNull();
    expect(
      (
        await admin
          .from("mi_carnet_rollout")
          .update({ enabled: true })
          .eq("singleton", true)
      ).error,
    ).toBeNull();
    await login(page, email);
    await page.goto("/mi-carnet");
    await page.getByRole("button", { name: "Empezar mi recorrido" }).click();
    await page.locator("[name=mode]").selectOption("independent");
    await page.locator("[name=municipality]").fill("Málaga sintética");
    await page
      .getByRole("button", { name: "Crear recorrido", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Añadir gasto", exact: true }),
    ).toBeVisible();
    await expense(page, "450");
    await page
      .getByRole("button", { name: "Añadir práctica", exact: true })
      .click();
    await page.locator("[name=count]").fill("10");
    await page.locator("[name=estimated]").check();
    await save(page);
    await expect(
      page.getByText("Duración desconocida", { exact: true }),
    ).toBeVisible();
    for (const result of ["fail", "pass"]) {
      await page
        .getByRole("button", { name: "Registrar examen", exact: true })
        .click();
      await page.locator("[name=kind]").selectOption("practical");
      await page.locator("[name=status]").selectOption("completed");
      await page.locator("[name=result]").selectOption(result);
      await save(page);
    }
    const laptop = await second.newPage();
    await login(laptop, email);
    await laptop.goto("/mi-carnet");
    expect((await current(laptop)).document.lessons[0].count).toBe(10);
    await laptop
      .getByRole("button", { name: "Añadir gasto", exact: true })
      .click();
    await laptop.locator("[name=amount_cents]").fill("100");
    await laptop.locator("[name=precision]").selectOption("exact");
    await expense(page, "50", true);
    const conflict = laptop.waitForResponse(
      (r) =>
        r.url().endsWith("/api/account/tracker") &&
        r.request().method() === "POST",
    );
    await laptop.getByRole("button", { name: "Guardar", exact: true }).click();
    expect((await conflict).status()).toBe(409);
    await expect(laptop.locator("[name=amount_cents]")).toHaveValue("100");
    laptop.once("dialog", (d) => d.accept());
    await laptop
      .getByRole("button", { name: "Recargar versión guardada" })
      .click();
    await expect(
      laptop.getByRole("button", { name: "Añadir gasto", exact: true }),
    ).toBeVisible();
    const before = await current(page);
    expect(before.document.payments.length).toBe(2);
    // Real same-origin HTTP retries share a mutation identity, not mocked responses.
    const payload = {
      id: before.id,
      expected_revision: before.revision,
      mutation_id: randomUUID(),
      document: before.document,
    };
    const post = () =>
      page.request.post("/api/account/tracker", {
        headers: { origin: "http://127.0.0.1:3100" },
        data: payload,
      });
    expect((await post()).status()).toBe(200);
    expect((await post()).status()).toBe(200);
    expect((await current(page)).revision).toBe(before.revision + 1);
    // Historical aggregate with explicit month/unknown precision and no fabricated detail.
    const historical = emptyJourney();
    historical.status = "completed";
    historical.started = { precision: "month", value: "2020-03" };
    historical.summaries = [
      {
        id: randomUUID(),
        school_period_id: null,
        dimension: "cost",
        amount_cents: 0,
        amount_precision: "exact",
        count: null,
        count_precision: "unknown",
        minutes: null,
        minutes_precision: "unknown",
      },
    ];
    expect(
      (
        await page.request.post("/api/account/tracker", {
          headers: { origin: "http://127.0.0.1:3100" },
          data: {
            id: randomUUID(),
            expected_revision: 0,
            mutation_id: randomUUID(),
            document: historical,
          },
        })
      ).status(),
    ).toBe(200);
    const active = await current(page); // Most recently updated historical row; export must include both.
    expect(active.document.started.precision).toBe("month");
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Añadir gasto", exact: true }),
    ).toBeVisible();
    await expect(page.getByText(/400,00/).first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("button", { name: "Añadir gasto", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Gasto", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
    await mkdir("acceptance-artifacts", { recursive: true });
    await page.screenshot({
      path: `acceptance-artifacts/${info.project.name}-dashboard.png`,
      fullPage: true,
    });
    const exported = await page.request.get("/api/account/export");
    expect(exported.status()).toBe(200);
    expect(exported.headers()["cache-control"]).toContain("no-store");
    const data = await exported.json();
    expect(data.licence_journeys).toHaveLength(2);
    expect(
      data.licence_journeys.find((j: { id: string }) => j.id === before.id)
        .document.exams,
    ).toHaveLength(2);
    expect(JSON.stringify(data)).not.toMatch(
      /access_token|refresh_token|service_role/,
    );
    expect(
      await page.evaluate(() =>
        Object.values(localStorage).some((v) => v.includes("Málaga sintética")),
      ),
    ).toBe(false);
    // No private payload in CacheStorage, including RSC navigation requests.
    expect(
      await page.evaluate(async () => {
        for (const key of await caches.keys())
          for (const request of await (await caches.open(key)).keys())
            if (/\/mi-carnet|\/cuenta|\/api\/account/.test(request.url))
              return true;
        return false;
      }),
    ).toBe(false);
    if (desktop) {
      const visitor = await other.newPage();
      await visitor.goto("/mi-carnet");
      expect((await visitor.request.get("/api/account/tracker")).status()).toBe(
        401,
      );
      expect((await visitor.request.get("/api/account/export")).status()).toBe(
        401,
      );
      const bEmail = `browser-${randomUUID()}@example.test`;
      const b = await admin.auth.admin.createUser({
        email: bEmail,
        email_confirm: true,
      });
      expect(b.error).toBeNull();
      users.push({ id: b.data.user!.id, email: bEmail });
      expect(
        (
          await admin
            .from("profiles")
            .insert({
              user_id: users[1].id,
              eligibility_attested_at: stamp,
              notice_acknowledged_at: stamp,
              notice_version: "test",
            })
        ).error,
      ).toBeNull();
      await login(visitor, bEmail);
      await visitor.goto("/mi-carnet");
      await expect(
        visitor.getByRole("button", { name: "Empezar mi recorrido" }),
      ).toBeVisible();
      expect((await visitor.request.get("/api/account/export")).status()).toBe(
        200,
      );
      expect(
        (await (await visitor.request.get("/api/account/export")).json())
          .licence_journeys,
      ).toHaveLength(0);
      await visitor.goto("/cuenta");
      await visitor
        .getByRole("button", {
          name: "Cerrar sesión en todos los dispositivos",
        })
        .click();
      await expect(visitor).toHaveURL(/\/acceder$/);
      expect((await visitor.request.get("/api/account/export")).status()).toBe(
        401,
      );
    }
    await page.goto("/cuenta/eliminar");
    await page
      .getByRole("button", { name: "Recibir código para eliminar" })
      .click();
    await page
      .getByLabel("Código del correo", { exact: true })
      .fill(await otp(email));
    await page.getByLabel("Escribe ELIMINAR para confirmar").fill("ELIMINAR");
    const deletion = page.waitForResponse((r) =>
      r.url().endsWith("/api/account/delete"),
    );
    await page
      .getByRole("button", { name: "Eliminar definitivamente mi cuenta" })
      .click();
    expect((await deletion).status()).toBe(200);
    expect(
      (
        await admin
          .from("licence_journeys")
          .select("id")
          .eq("user_id", users[0].id)
      ).data,
    ).toEqual([]);
    expect(
      (
        await admin
          .from("profiles")
          .select("user_id")
          .eq("user_id", users[0].id)
      ).data,
    ).toEqual([]);
    expect((await laptop.request.get("/api/account/export")).status()).toBe(
      401,
    );
    await laptop.reload();
    await expect(laptop.getByText(/400,00/)).toHaveCount(0);
    expect((await page.request.get("/test")).status()).toBe(200);
  } finally {
    await second.close();
    await other.close();
    for (const user of users) await admin.auth.admin.deleteUser(user.id);
    await admin
      .from("mi_carnet_rollout")
      .update({ enabled: false })
      .eq("singleton", true);
  }
});
