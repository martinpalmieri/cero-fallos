import { test, expect, login, admin, requestCode, codeFor } from "./fixtures";
import { save, expense, current } from "./tracker-helpers";
import { emptyJourney, unknownDate } from "../lib/mi-carnet/schema";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import type { Page } from "@playwright/test";
async function createJourney(page: Page) {
  await test.step("Create an ongoing por-libre journey through UI", async () => {
    await page.goto("/mi-carnet");
    await page.getByRole("button", { name: "Empezar mi recorrido" }).click();
    await page.locator("[name=mode]").selectOption("independent");
    await page.locator("[name=municipality]").fill("Málaga sintética");
    const response = page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === "/api/account/tracker" &&
        r.request().method() === "POST",
    );
    await page
      .getByRole("button", { name: "Crear recorrido", exact: true })
      .click();
    expect((await response).status()).toBe(200);
    await expect(
      page.getByRole("button", { name: "Añadir gasto", exact: true }),
    ).toBeVisible();
  });
}
const origin = "https://127.0.0.1:3443";

test("OTP and responsive tracker entry, totals and keyboard controls", async ({
  page,
  account,
}, info) => {
  await login(page, account.email);
  await createJourney(page);
  await test.step("Record pack, unknown-duration classes and refund", async () => {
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
    await expense(page, "50", true);
  });
  await test.step("Record failed and passed attempts without duplicate charges", async () => {
    for (const result of ["fail", "pass"]) {
      await page
        .getByRole("button", { name: "Registrar examen", exact: true })
        .click();
      await page.locator("[name=kind]").selectOption("practical");
      await page.locator("[name=status]").selectOption("completed");
      await page.locator("[name=result]").selectOption(result);
      await save(page);
    }
    const row = await current(page);
    expect(row.document.payments).toHaveLength(2);
    expect(row.document.exams).toHaveLength(2);
    expect(row.document.lessons[0].count).toBe(10);
    await expect(page.getByText(/400,00/).first()).toBeVisible();
  });
  await test.step("Check responsive width, keyboard and safe dashboard screenshot", async () => {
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
  });
});

test("Independent OTP sessions, concurrent edits and idempotent retry", async ({
  page,
  browser,
  account,
}) => {
  await login(page, account.email);
  await createJourney(page);
  const secondary = await browser.newContext({
    baseURL: origin,
    ignoreHTTPSErrors: true,
  });
  try {
    const laptop = await secondary.newPage();
    await login(laptop, account.email);
    await test.step("Open a stale edit on a separately authenticated device", async () => {
      await laptop.goto("/mi-carnet");
      await laptop
        .getByRole("button", { name: "Añadir gasto", exact: true })
        .click();
      await laptop.locator("[name=amount_cents]").fill("100");
      await laptop.locator("[name=precision]").selectOption("exact");
      await expense(page, "450");
    });
    await test.step("Reject stale save and retain input until explicit reload", async () => {
      const response = laptop.waitForResponse(
        (r) =>
          new URL(r.url()).pathname === "/api/account/tracker" &&
          r.request().method() === "POST",
      );
      await laptop
        .getByRole("button", { name: "Guardar", exact: true })
        .click();
      expect((await response).status()).toBe(409);
      await expect(laptop.locator("[name=amount_cents]")).toHaveValue("100");
      laptop.once("dialog", (d) => d.accept());
      await laptop
        .getByRole("button", { name: "Recargar versión guardada" })
        .click();
      await expect(
        laptop.getByRole("button", { name: "Añadir gasto", exact: true }),
      ).toBeVisible();
      expect((await current(laptop)).document.payments).toHaveLength(1);
    });
    await test.step("Retry real HTTP mutation with same identity exactly once", async () => {
      const before = await current(page);
      const payload = {
        id: before.id,
        expected_revision: before.revision,
        mutation_id: randomUUID(),
        document: before.document,
      };
      for (let i = 0; i < 2; i++)
        expect(
          (
            await page.request.post("/api/account/tracker", {
              headers: { origin },
              data: payload,
            })
          ).status(),
        ).toBe(200);
      expect((await current(page)).revision).toBe(before.revision + 1);
    });
  } finally {
    await secondary.close().catch(() => {
      /* Browser teardown may already have closed this context. */
    });
  }
});

test("Complete private export and fresh-code account deletion cascade", async ({
  page,
  account,
}) => {
  await login(page, account.email);
  await createJourney(page);
  await test.step("Save every private record kind and a historical journey", async () => {
    const row = await current(page);
    const period = randomUUID(),
      payment = randomUUID(),
      lesson = randomUUID(),
      exam = randomUUID();
    row.document.periods = [
      {
        id: period,
        private_label: "Escuela sintética",
        province: null,
        municipality: null,
        start: unknownDate(),
        end: unknownDate(),
      },
    ];
    row.document.payments = [
      {
        id: payment,
        school_period_id: period,
        date: unknownDate(),
        kind: "paid",
        category: "lesson_pack",
        direction: "payment",
        amount_cents: 40000,
        precision: "exact",
        purchased_minutes: 450,
      },
    ];
    row.document.lessons = [
      {
        id: lesson,
        school_period_id: period,
        date: { value: "2020-03-20", precision: "exact" },
        end_date: unknownDate(),
        count: 1,
        minutes_per_lesson: 45,
        estimated: false,
        payment_id: payment,
      },
    ];
    row.document.milestones = [
      {
        id: randomUUID(),
        school_period_id: period,
        kind: "theory_pass",
        date: unknownDate(),
      },
    ];
    row.document.exams = [
      {
        id: exam,
        school_period_id: period,
        kind: "practical",
        status: "completed",
        scheduled: unknownDate(),
        taken: unknownDate(),
        result: "fail",
        payment_id: payment,
      },
    ];
    row.document.waits = [
      {
        id: randomUUID(),
        school_period_id: period,
        kind: "first_practice",
        ready: unknownDate(),
        requested: { value: "2020-03-01", precision: "exact" },
        quoted_from: unknownDate(),
        quoted_to: unknownDate(),
        status: "completed",
        service_id: lesson,
        as_of: unknownDate(),
      },
    ];
    expect(
      (
        await page.request.post("/api/account/tracker", {
          headers: { origin },
          data: {
            id: row.id,
            expected_revision: row.revision,
            mutation_id: randomUUID(),
            document: row.document,
          },
        })
      ).status(),
    ).toBe(200);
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
          headers: { origin },
          data: {
            id: randomUUID(),
            expected_revision: 0,
            mutation_id: randomUUID(),
            document: historical,
          },
        })
      ).status(),
    ).toBe(200);
  });
  await test.step("Export all record kinds and history without auth secrets", async () => {
    const response = await page.request.get("/api/account/export");
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    const data = await response.json();
    expect(data.licence_journeys).toHaveLength(2);
    for (const key of [
      "periods",
      "payments",
      "lessons",
      "milestones",
      "exams",
      "waits",
      "summaries",
    ])
      expect(
        data.licence_journeys.flatMap(
          (j: { document: Record<string, unknown[]> }) => j.document[key],
        ),
      ).toHaveLength(1);
    expect(JSON.stringify(data)).not.toMatch(
      /access_token|refresh_token|service_role/,
    );
    expect(
      data.licence_journeys.find(
        (j: { document: { status: string } }) =>
          j.document.status === "completed",
      ).document.started,
    ).toEqual({ precision: "month", value: "2020-03" });
  });
  await page.goto("/cuenta/eliminar");
  await requestCode(
    page,
    account.email,
    "Recibir código para eliminar",
    "/api/account/delete-code",
  );
  const code = await test.step("Receive independent fresh deletion OTP", () =>
    codeFor(account.email));
  await test.step("Confirm deletion through UI and verify cascading removal", async () => {
    await page.getByRole("textbox", { name: /^Código del correo/ }).fill(code);
    await page.getByLabel("Escribe ELIMINAR para confirmar").fill("ELIMINAR");
    const response = page.waitForResponse(
      (r) => new URL(r.url()).pathname === "/api/account/delete",
    );
    await page
      .getByRole("button", { name: "Eliminar definitivamente mi cuenta" })
      .click();
    expect((await response).status()).toBe(200);
    expect(
      (
        await admin
          .from("licence_journeys")
          .select("id")
          .eq("user_id", account.id)
      ).data,
    ).toEqual([]);
    expect(
      (await admin.from("profiles").select("user_id").eq("user_id", account.id))
        .data,
    ).toEqual([]);
    expect((await page.request.get("/api/account/export")).status()).toBe(401);
  });
});

test("Anonymous isolation, logout and return preserve server state without private caches", async ({
  page,
  browser,
  account,
}) => {
  await login(page, account.email);
  await createJourney(page);
  await expense(page, "45");
  await test.step("Keep guest browser out of private API and export", async () => {
    const guest = await browser.newContext({
      baseURL: origin,
      ignoreHTTPSErrors: true,
    });
    try {
      expect((await guest.request.get("/api/account/tracker")).status()).toBe(
        401,
      );
      expect((await guest.request.get("/api/account/export")).status()).toBe(
        401,
      );
      expect((await guest.request.get("/test")).status()).toBe(200);
    } finally {
      await guest.close().catch(() => {});
    }
  });
  await test.step("Exclude tracker from local storage and service-worker caches", async () => {
    expect(
      await page.evaluate(() =>
        Object.values(localStorage).some((v) => v.includes("Málaga sintética")),
      ),
    ).toBe(false);
    expect(
      await page.evaluate(async () => {
        for (const key of await caches.keys())
          for (const request of await (await caches.open(key)).keys())
            if (/\/mi-carnet|\/cuenta|\/api\/account/.test(request.url))
              return true;
        return false;
      }),
    ).toBe(false);
  });
  await test.step("Logout removes access in the current browser", async () => {
    await page.goto("/cuenta");
    await page
      .getByRole("button", { name: "Cerrar sesión en todos los dispositivos" })
      .click();
    await expect(page).toHaveURL(/\/acceder$/);
    expect((await page.request.get("/api/account/export")).status()).toBe(401);
  });
  await login(page, account.email);
  await test.step("Fresh OTP login restores only this account server history", async () => {
    await page.goto("/mi-carnet");
    expect((await current(page)).document.payments).toHaveLength(1);
    await expect(page.getByText(/45,00/).first()).toBeVisible();
  });
});
