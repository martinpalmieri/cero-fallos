import { test, expect, login, admin, requestCode, codeFor } from "./fixtures";
import {
  save,
  expense,
  current,
  quick,
  dialog,
  isSave,
} from "./tracker-helpers";
import {
  installViewportProbe,
  keyboard,
  expectUsableSheet,
  sheetGeometry,
  reportsTouch,
} from "./sheet-helpers";
import { emptyJourney, unknownDate } from "../lib/mi-carnet/schema";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import type { Page } from "@playwright/test";
async function createJourney(page: Page) {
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
const origin = "https://127.0.0.1:3443";

test("OTP and responsive tracker entry, totals and keyboard controls", async ({
  page,
  account,
}, info) => {
  await login(page, account.email);
  await createJourney(page);
  await test.step("Record pack, unknown-duration classes and refund", async () => {
    await expense(page, "450");
    await quick(page, "Clase");
    await dialog(page)
      .getByRole("button", { name: /Varias clases a la vez/ })
      .click();
    await dialog(page).getByLabel("¿Cuántas clases?").fill("10");
    await dialog(page).getByText("No lo sé", { exact: true }).last().click();
    // The pack is only suggested: leaving the question unanswered links nothing.
    await expect(
      dialog(page).getByRole("button", { name: "Sí, descontar del pack" }),
    ).toBeVisible();
    await save(page);
    await expect(
      page.getByText("Duración desconocida", { exact: true }).first(),
    ).toBeVisible();
    await expense(page, "50", true);
  });
  await test.step("Record failed and passed attempts without duplicate charges", async () => {
    for (const result of ["No apto", "Apto"]) {
      await quick(page, "Examen");
      await dialog(page).getByText("Práctico", { exact: true }).click();
      await dialog(page)
        .getByText("Ya me he examinado", { exact: true })
        .click();
      await dialog(page).getByText(result, { exact: true }).click();
      await save(page);
    }
    const row = await current(page);
    expect(row.document.payments).toHaveLength(2);
    expect(row.document.exams).toHaveLength(2);
    expect(row.document.exams.map((e: { result: string }) => e.result)).toEqual(
      ["fail", "pass"],
    );
    expect(row.document.lessons[0].count).toBe(10);
    expect(row.document.lessons[0].estimated).toBe(true);
    expect(row.document.lessons[0].minutes_per_lesson).toBe(null);
    expect(row.document.lessons[0].payment_id).toBe(null);
    await expect(page.getByText(/^400\s?€$/).first()).toBeVisible();
  });
  await test.step("Sections live in ?vista= and Back returns to Resumen", async () => {
    await page
      .getByRole("navigation", { name: "Secciones de Mi carnet" })
      .getByRole("button", { name: "Gastos", exact: true })
      .locator("visible=true")
      .first()
      .click();
    await expect(page).toHaveURL(/\?vista=gastos$/);
    await page.reload();
    await expect(
      page.getByRole("heading", { name: "En qué te lo has gastado" }),
    ).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/\/mi-carnet$/);
  });
  await test.step("Every section is reachable and Back never drops unsaved input", async () => {
    const nav = page.getByRole("navigation", {
      name: "Secciones de Mi carnet",
    });
    for (const [name, query] of [
      ["Prácticas", "practicas"],
      ["Historial", "historial"],
      ["Resumen", null],
    ] as const) {
      await nav
        .getByRole("button", { name, exact: true })
        .locator("visible=true")
        .first()
        .click();
      await expect(page).toHaveURL(
        query ? new RegExp(`\\?vista=${query}$`) : /\/mi-carnet$/,
      );
    }
    await quick(page, "Gasto");
    await dialog(page).getByLabel("¿Cuánto pagaste?").fill("12");
    await page.goBack();
    await expect(
      page.getByRole("heading", { name: "¿Descartar los cambios?" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Seguir editando" }).click();
    await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toHaveValue("12");
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await page.goBack();
    await page.getByRole("button", { name: "Descartar cambios" }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/mi-carnet$/);
  });
  await test.step("Check responsive width, keyboard and safe dashboard screenshot", async () => {
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.goto("/mi-carnet");
    await page
      .getByRole("region", { name: "Anotar rápido" })
      .getByRole("button", { name: "Gasto", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Añadir gasto", exact: true }),
    ).toBeVisible();
    // Desktop: the amount is focused so it can be typed straight away.
    // Touch screens: no automatic keyboard over the form.
    if (await reportsTouch(page))
      await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).not.toBeFocused();
    else
      await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog(page)).toHaveCount(0);
    await mkdir("acceptance-artifacts", { recursive: true });
    await page.screenshot({
      path: `acceptance-artifacts/${info.project.name}-dashboard.png`,
      fullPage: true,
    });
  });
});

test("Every sheet fits the screen, scrolls and survives the on-screen keyboard", async ({
  page,
  account,
}, info) => {
  const touch = !!info.project.use.hasTouch;
  await installViewportProbe(page);
  await login(page, account.email);
  await createJourney(page);
  const closeSheet = async () => {
    await dialog(page).getByRole("button", { name: "Cerrar" }).first().click();
    await expect(dialog(page)).toHaveCount(0);
  };
  await test.step("Menus open with their content visible", async () => {
    await page
      .getByRole("button", { name: "Añadir", exact: true })
      .locator("visible=true")
      .first()
      .click();
    await expectUsableSheet(page, "Añadir menu");
    await closeSheet();
    await page
      .getByRole("button", { name: "Cambiar o gestionar recorrido" })
      .click();
    await expectUsableSheet(page, "Tus recorridos");
    await closeSheet();
  });
  await test.step("Entry forms show every field and keep the page still", async () => {
    for (const kind of ["Gasto", "Clase", "Examen"] as const) {
      await quick(page, kind);
      const before = (await sheetGeometry(page)).pageScrollY;
      await expectUsableSheet(page, `Añadir ${kind}`);
      if (await reportsTouch(page))
        expect(
          await page.evaluate(() =>
            document.activeElement?.matches("input, textarea, select"),
          ),
          `${kind}: no keyboard opens by itself`,
        ).toBe(false);
      // Playwright's mobile WebKit has no wheel events; the others try to
      // scroll the page behind the sheet.
      if (info.project.use.browserName !== "webkit")
        await page.mouse.wheel(0, 600);
      await dialog(page).locator("[data-sheet-body]").evaluate((b) => {
        b.scrollTop = b.scrollHeight;
      });
      expect((await sheetGeometry(page)).pageScrollY, `${kind}: page behind moved`).toBe(before);
      await closeSheet();
    }
  });
  await test.step("Keyboard opens and closes over Añadir gasto; dot decimals save", async () => {
    await quick(page, "Gasto");
    const open = await expectUsableSheet(page, "Gasto before keyboard");
    const amount = dialog(page).getByLabel("¿Cuánto pagaste?");
    await amount.click();
    await page.keyboard.type("12.50");
    if (touch) {
      // iOS: the layout viewport stays, the visible area shrinks to ~45 %.
      await keyboard(page, 0.45);
      const shrunk = await expectUsableSheet(page, "Gasto with keyboard");
      expect(shrunk.footerBottom!).toBeLessThanOrEqual(shrunk.visibleBottom + 1);
      // The last field is still reachable above the keyboard.
      // A field further down: iOS re-measures as the keyboard moves to it,
      // and the sheet must bring that field into view above the keyboard.
      await dialog(page).getByText("Pack de clases", { exact: true }).click();
      const last = dialog(page).locator("#pack-min");
      await last.focus();
      await keyboard(page, 0.45);
      const box = (await last.boundingBox())!;
      expect(box.y + box.height).toBeLessThanOrEqual(shrunk.footerTop! + 1);
      expect(box.y).toBeGreaterThanOrEqual(shrunk.headerBottom - 1);
      await keyboard(page, null);
      const restored = await expectUsableSheet(page, "Gasto after keyboard");
      // Full height again (the form grew with the pack fields, so compare
      // with the visible area rather than the first measurement).
      expect(restored.panelBottom).toBeGreaterThanOrEqual(restored.visibleBottom - 1);
      expect(restored.bodyClient).toBeGreaterThan(shrunk.bodyClient);
      expect(restored.panelBottom - restored.panelTop).toBeGreaterThanOrEqual(
        open.panelBottom - open.panelTop - 1,
      );
    }
    await expect(amount).toHaveValue("12.50");
    await dialog(page).getByText("Matrícula", { exact: true }).click();
    await save(page);
    const payments = (await current(page)).document.payments;
    expect(payments[payments.length - 1].amount_cents).toBe(1250);
  });
  await test.step("Ambiguous amounts are questioned, not guessed", async () => {
    await quick(page, "Gasto");
    const amount = dialog(page).getByLabel("¿Cuánto pagaste?");
    await dialog(page).getByText("Matrícula", { exact: true }).click();
    const saves: string[] = [];
    page.on("request", (r) => {
      if (isSave({ url: () => r.url(), request: () => r })) saves.push(r.url());
    });
    for (const bad of ["1,250", "1.250", "-50", "1e3"]) {
      await amount.fill(bad);
      await expect(amount, `${bad} is kept as typed`).toHaveValue(bad);
      await expect(dialog(page).getByText(/No entendemos ese importe/)).toBeVisible();
      await dialog(page).getByRole("button", { name: "Guardar", exact: true }).click();
      await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toBeVisible();
    }
    expect(saves, "an unreadable amount is never sent").toEqual([]);
    await amount.fill("1.250,50");
    await expect(dialog(page).getByText(/No entendemos ese importe/)).toHaveCount(0);
  });
  await test.step("Nested discard confirmation stays on screen above the keyboard", async () => {
    if (touch) await keyboard(page, 0.45);
    await dialog(page).getByRole("button", { name: "Cerrar" }).first().click();
    const confirm = page.getByRole("alertdialog");
    await expect(confirm).toBeVisible();
    const box = (await confirm.locator(":scope > div").boundingBox())!;
    const bottom = await page.evaluate(
      () => window.visualViewport!.offsetTop + window.visualViewport!.height,
    );
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.y + box.height).toBeLessThanOrEqual(bottom + 1);
    await page.getByRole("button", { name: "Seguir editando" }).click();
    await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toHaveValue("1.250,50");
    if (touch) await keyboard(page, null);
    await dialog(page).getByRole("button", { name: "Cerrar" }).first().click();
    await page.getByRole("button", { name: "Descartar cambios" }).click();
    await expect(dialog(page)).toHaveCount(0);
    expect(
      await page.evaluate(() =>
        document.documentElement.classList.contains("modal-open"),
      ),
      "page scroll is released after the last dialog closes",
    ).toBe(false);
  });
  await test.step("Detail and edit sheets for a saved record", async () => {
    await page
      .getByRole("navigation", { name: "Secciones de Mi carnet" })
      .getByRole("button", { name: "Historial", exact: true })
      .locator("visible=true")
      .first()
      .click();
    await page
      .getByRole("listitem")
      .getByRole("button", { name: /Matrícula.*12,50/ })
      .locator("visible=true")
      .first()
      .click();
    await expectUsableSheet(page, "Detalle");
    await dialog(page).getByRole("button", { name: "Editar" }).click();
    await expectUsableSheet(page, "Editar gasto");
    await expect(dialog(page).getByLabel("¿Cuánto pagaste?")).toHaveValue("12,50");
    await closeSheet();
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
      await quick(laptop, "Gasto");
      await dialog(laptop).getByLabel("¿Cuánto pagaste?").fill("100");
      await dialog(laptop).getByText("Matrícula", { exact: true }).click();
      await expense(page, "450");
    });
    await test.step("Reject stale save and retain input until explicit reload", async () => {
      const response = laptop.waitForResponse(isSave);
      await dialog(laptop)
        .getByRole("button", { name: "Guardar", exact: true })
        .click();
      expect((await response).status()).toBe(409);
      const reload = laptop.getByRole("button", {
        name: "Cargar versión guardada",
      });
      await expect(reload).toBeVisible();
      await laptop.getByRole("button", { name: "Seguir aquí" }).click();
      await expect(
        laptop.locator("dialog[open]").getByLabel("¿Cuánto pagaste?"),
      ).toHaveValue("100");
      await dialog(laptop)
        .getByRole("button", { name: "Guardar", exact: true })
        .click();
      await laptop
        .getByRole("button", { name: "Cargar versión guardada" })
        .click();
      await expect(
        laptop.getByRole("region", { name: "Anotar rápido" }),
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
        Object.values(localStorage).some((v) => v.includes("Vélez-Málaga")),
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
    await expect(page.getByText(/^45\s?€$/).first()).toBeVisible();
  });
});
