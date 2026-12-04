import assert from "node:assert/strict";
import { test, mock, beforeEach } from "node:test";
import { emptyJourney } from "../lib/mi-carnet/schema.ts";
let account, available, result, calls;
mock.module("../lib/accounts/identity.ts", {
  namedExports: { getActiveAccount: async () => account },
});
mock.module("../lib/mi-carnet/repository.ts", {
  namedExports: {
    trackerAvailable: async () => available,
    listJourneys: async () => [result.data[0]],
  },
});
const route = await import("../app/api/account/tracker/route.ts");
const id = "00000000-0000-4000-8000-000000000001";
const payload = () => ({
  id,
  expected_revision: 0,
  mutation_id: id,
  document: emptyJourney(),
});
let index = 0;
function request(body = payload(), headers = {}) {
  return new Request("https://preview.example.test/api/account/tracker", {
    method: "POST",
    headers: {
      origin: "https://preview.example.test",
      "content-type": "application/json",
      "x-forwarded-for": `192.0.2.${++index}`,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
beforeEach(() => {
  process.env.MI_CARNET_ENABLED = "true";
  process.env.ACCOUNT_APP_ORIGIN = "https://preview.example.test";
  process.env.VERCEL = "1";
  available = true;
  calls = [];
  result = {
    data: [
      {
        id,
        user_id: id,
        revision: 1,
        last_mutation_id: id,
        created_at: "2026-12-04T00:00:00Z",
        updated_at: "2026-12-04T00:00:00Z",
        document: emptyJourney(),
        status: "active",
      },
    ],
    error: null,
  };
  account = {
    client: {
      rpc: async (name, args) => {
        calls.push({ name, args });
        return result;
      },
    },
  };
});
test("both rollout gates and active identity protect tracker access", async () => {
  process.env.MI_CARNET_ENABLED = "false";
  assert.equal((await route.POST(request())).status, 404);
  assert.equal((await route.GET()).status, 404);
  process.env.MI_CARNET_ENABLED = "true";
  available = false;
  assert.equal((await route.POST(request())).status, 404);
  account = null;
  assert.equal((await route.POST(request())).status, 401);
  assert.equal((await route.GET()).status, 401);
  assert.equal(calls.length, 0);
});
test("tracker rejects cross-origin, malformed, oversized, extra owner and invalid dates before writes", async () => {
  for (const [body, headers, status] of [
    [payload(), { origin: "https://evil.test" }, 403],
    ["{", {}, 400],
    ["x".repeat(512 * 1024 + 1), {}, 413],
    [{ ...payload(), user_id: id }, {}, 400],
    [
      {
        ...payload(),
        document: {
          ...emptyJourney(),
          started: { value: "2026-02-31", precision: "exact" },
        },
      },
      {},
      400,
    ],
  ])
    assert.equal((await route.POST(request(body, headers))).status, status);
  assert.equal(calls.length, 0);
});
test("save uses owner session RPC, preserves retry identity and parses PostgreSQL coverage timestamps", async () => {
  result.data[0].document.expense_coverage = {
    state: "complete",
    reviewed_at: "2026-12-04T12:00:00+00:00",
  };
  const response = await route.POST(request());
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(calls[0], {
    name: "save_licence_journey",
    args: {
      p_id: id,
      p_expected_revision: 0,
      p_mutation_id: id,
      p_document: emptyJourney(),
    },
  });
  const body = await response.json();
  assert.equal(body.journey.status, undefined);
  assert.equal(body.journey.document.expense_coverage.state, "complete");
});
test("conflicts are actionable and database internals never reach responses", async () => {
  for (const [code, status] of [
    ["40001", 409],
    ["23505", 409],
    ["23514", 400],
    ["42501", 400],
    ["XX000", 503],
  ]) {
    result = {
      data: null,
      error: { code, message: "private database secret" },
    };
    const response = await route.POST(request());
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /private database secret/);
  }
});
test("tracker writes throttle retries and reject unsupported methods", async () => {
  for (let n = 0; n < 120; n++)
    assert.equal(
      (
        await route.POST(
          request(payload(), { "x-forwarded-for": "198.51.100.55" }),
        )
      ).status,
      200,
    );
  const response = await route.POST(
    request(payload(), { "x-forwarded-for": "198.51.100.55" }),
  );
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) > 0);
  for (const method of ["PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"])
    assert.equal(route[method]().status, 405);
});
