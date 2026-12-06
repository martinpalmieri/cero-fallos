import { test as base, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
const url = process.env.ACCOUNT_TEST_URL;
if (!url || !["localhost", "127.0.0.1"].includes(new URL(url).hostname))
  throw new Error("Disposable localhost Supabase required");
export const admin = createClient(url, process.env.ACCOUNT_TEST_SERVICE_KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch: (input, init) =>
      fetch(input, { ...init, signal: AbortSignal.timeout(8000) }),
  },
});
type Account = { id: string; email: string };
// Match the actual local email setting, not the UI resend timer or production policy.
const cooldown = Number(
  readFileSync("supabase/config.jsonc", "utf8").match(
    /"max_frequency":\s*"(\d+)s"/,
  )?.[1],
);
if (!Number.isFinite(cooldown)) throw new Error("Unknown local email cooldown");
const sentAt = new Map<string, number>();
const consumed = new Set<string>();
export async function codeFor(email: string) {
  const mail = process.env.ACCEPTANCE_MAIL_URL!;
  if (new URL(mail).hostname !== "127.0.0.1")
    throw new Error("Local mailbox required");
  let code = "";
  await expect
    .poll(
      async () => {
        const response = await fetch(`${mail}/api/v1/messages`, {
          signal: AbortSignal.timeout(5000),
        });
        expect(response.status).toBe(200);
        const list = await response.json();
        const message = list.messages?.find(
          (m: { ID: string; To: { Address: string }[] }) =>
            !consumed.has(m.ID) && m.To.some((t) => t.Address === email),
        );
        if (!message) return false;
        const detail = await (
          await fetch(`${mail}/api/v1/message/${message.ID}`, {
            signal: AbortSignal.timeout(5000),
          })
        ).json();
        code = String(detail.Text ?? detail.HTML).match(/\b\d{8}\b/)?.[0] ?? "";
        if (code) consumed.add(message.ID);
        return !!code;
      },
      { timeout: 15_000, message: "Fresh OTP delivered to isolated Mailpit" },
    )
    .toBe(true);
  return code;
}
export async function requestCode(
  page: Page,
  email: string,
  button: string,
  endpoint: string,
) {
  await test.step("Respect configured per-account email cooldown", async () => {
    await expect
      .poll(() => Date.now() - (sentAt.get(email) ?? 0), {
        timeout: cooldown * 1000 + 2000,
      })
      .toBeGreaterThanOrEqual(cooldown * 1000);
  });
  await test.step("Request one OTP and check application response", async () => {
    const response = page.waitForResponse(
      (r) =>
        new URL(r.url()).pathname === endpoint &&
        r.request().method() === "POST",
      { timeout: 10_000 },
    );
    await page.getByRole("button", { name: button, exact: true }).click();
    expect((await response).status()).toBe(200);
    sentAt.set(email, Date.now());
  });
}
export async function login(page: Page, email: string) {
  await test.step("Open sign-in and declare eligibility", async () => {
    await page.goto("/acceder");
    await page.getByLabel("Correo electrónico").fill(email);
    await page.getByLabel("Declaro que tengo 16 años o más.").check();
    await page.getByLabel(/He leído/).check();
    await expect(page.getByLabel("Correo electrónico")).toHaveValue(email);
    await expect(page.getByLabel("Declaro que tengo 16 años o más.")).toBeChecked();
    await expect(page.getByLabel(/He leído/)).toBeChecked();
    expect(await page.locator("form").evaluate((form) => (form as HTMLFormElement).checkValidity())).toBe(true);
  });
  await requestCode(page, email, "Recibir código", "/api/account/code");
  const code = await test.step("Receive fresh OTP from Mailpit", () =>
    codeFor(email));
  await test.step("Fill OTP using its full accessible name", async () => {
    const input = page.getByRole("textbox", { name: /^Código del correo/ });
    expect(code).toHaveLength(8);
    await input.fill(code);
    await expect(input).toHaveValue(code);
    expect(await input.evaluate((element) => (element as HTMLInputElement).checkValidity())).toBe(true);
  });
  await test.step("Verify OTP and establish authenticated cookie session", async () => {
    const response = page.waitForResponse(
      (r) => new URL(r.url()).pathname === "/api/account/verify",
      { timeout: 10_000 },
    );
    await page.getByRole("button", { name: "Verificar y entrar" }).click();
    expect((await response).status()).toBe(200);
    await expect(page).toHaveURL(/\/cuenta$/);
    await expect(
      page.getByRole("heading", { name: "Mi cuenta", exact: true }),
    ).toBeVisible();
    expect(
      (
        await page.request.get("/api/account/export", { timeout: 10_000 })
      ).status(),
    ).toBe(200);
  });
}
export const test = base.extend<{ account: Account }>({
  account: [
    async ({ page }, runFixture, info) => {
      let id: string | undefined;
      const responses: { path: string; status: number }[] = [];
      page.on("response", (response) => {
        const path = new URL(response.url()).pathname;
        if (
          /^\/api\/account\/(code|verify|tracker|export|delete|delete-code|logout)$/.test(
            path,
          )
        )
          responses.push({ path, status: response.status() });
      });
      try {
        const account = await base.step(
          "Provision isolated confirmed test account",
          async () => {
            const email = `browser-${randomUUID()}@example.test`;
            const created = await admin.auth.admin.createUser({
              email,
              email_confirm: true,
            });
            expect(created.error).toBeNull();
            id = created.data.user!.id;
            const stamp = new Date().toISOString();
            expect(
              (
                await admin.from("profiles").insert({
                  user_id: id,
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
            return { id, email };
          },
        );
        await runFixture(account);
      } finally {
        if (info.status !== info.expectedStatus && !page.isClosed()) {
          try {
            const route = new URL(page.url()).pathname;
            const cookieCount = (await page.context().cookies()).length;
            const formValidity = await page
              .locator("form")
              .evaluateAll((forms) =>
                forms.map((form) => (form as HTMLFormElement).checkValidity()),
              );
            info.annotations.push({
              type: "safe-diagnostic",
              description: JSON.stringify({
                route: [
                  "/acceder",
                  "/cuenta",
                  "/mi-carnet",
                  "/cuenta/eliminar",
                ].includes(route)
                  ? route
                  : "other",
                cookieCount,
                formValidity,
                responses,
              }),
            });
          } catch {
            /* Diagnostics must never replace a test failure. */
          }
        }
        const results = await Promise.allSettled([
          id
            ? admin.auth.admin.deleteUser(id)
            : Promise.resolve({ error: null }),
          admin
            .from("mi_carnet_rollout")
            .update({ enabled: false })
            .eq("singleton", true),
        ]);
        const failed = results.some(
          (r) =>
            r.status === "rejected" ||
            (r.value.error &&
              !("status" in r.value.error && r.value.error.status === 404)),
        );
        if (failed) {
          info.annotations.push({
            type: "cleanup",
            description:
              "Synthetic account or local rollout cleanup failed; final stack teardown remains mandatory.",
          });
          if (info.status === info.expectedStatus)
            throw new Error("Isolated fixture cleanup failed");
        }
      }
    },
    { timeout: 30_000 },
  ],
});
export { expect };
