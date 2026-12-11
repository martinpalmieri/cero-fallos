import assert from "node:assert/strict";
import { test, mock, beforeEach } from "node:test";
let client, admin, identity;
mock.module("../lib/supabase/server.ts", {
  namedExports: { createAccountClient: async () => client },
});
mock.module("../lib/supabase/admin.ts", {
  namedExports: { getSupabaseAdmin: () => admin },
});
mock.module("../lib/accounts/identity.ts", {
  namedExports: { getAccountIdentity: async () => identity },
});
mock.module("../lib/mi-carnet/export.ts", { namedExports: { exportJourneys: async () => [] } });
const code = await import("../app/api/account/code/route.ts");
const verify = await import("../app/api/account/verify/route.ts");
const exportRoute = await import("../app/api/account/export/route.ts");
const deletion = await import("../app/api/account/delete/route.ts");
const logout = await import("../app/api/account/logout/route.ts");
const deleteCode = await import("../app/api/account/delete-code/route.ts");
process.env.VERCEL = "1";
process.env.ACCOUNT_APP_ORIGIN = "https://preview.example.test";
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-publishable";
let index = 0;
const valid = {
  email: "learner@example.test",
  eligible: true,
  noticeAccepted: true,
};
function req(body, headers = {}) {
  return new Request("https://preview.example.test/api/account/code", {
    method: "POST",
    headers: {
      origin: process.env.ACCOUNT_APP_ORIGIN,
      "content-type": "application/json",
      "x-forwarded-for": `192.0.2.${++index}`,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
beforeEach(() => {
  client = null;
  admin = null;
  identity = null;
  process.env.ACCOUNT_SIGNUP_ENABLED = "false";
});
test("closed acquisition cannot create users but existing users can request OTP", async () => {
  let requested = false;
  admin = {
    auth: {
      admin: {
        createUser() {
          throw new Error("must not create");
        },
      },
    },
  };
  client = {
    auth: {
      signInWithOtp: async ({ options }) => {
        assert.equal(options.shouldCreateUser, false);
        requested = true;
        return { error: null };
      },
    },
  };
  assert.equal((await code.POST(req(valid))).status, 200);
  assert.equal(requested, true);
});
test("unknown and known users and delivery errors have the same generic response", async () => {
  client = {
    auth: {
      signInWithOtp: async () => ({ error: { message: "unknown email" } }),
    },
  };
  const first = await (await code.POST(req(valid))).text();
  client.auth.signInWithOtp = async () => ({ error: null });
  assert.equal(await (await code.POST(req(valid))).text(), first);
});
test("signup enforces eligibility and origin before any privileged operation", async () => {
  process.env.ACCOUNT_SIGNUP_ENABLED = "true";
  client = new Proxy(
    {},
    {
      get() {
        throw new Error("must not access");
      },
    },
  );
  for (const [body, headers, status] of [
    [{ ...valid, eligible: false }, {}, 400],
    [valid, { origin: "https://evil.test" }, 403],
    [valid, { origin: "null" }, 403],
    ["{", {}, 400],
    [{ ...valid, userId: "victim" }, {}, 400],
    ["x".repeat(33000), {}, 413],
  ])
    assert.equal((await code.POST(req(body, headers))).status, status);
});
test("bad or expired OTP never initializes a profile", async () => {
  client = {
    auth: {
      verifyOtp: async () => ({ data: {}, error: { message: "expired code" } }),
    },
    from() {
      throw new Error("must not write");
    },
  };
  assert.equal(
    (await verify.POST(req({ ...valid, token: "123456" }))).status,
    400,
  );
});
test("profile initialization derives UID from verified identity and preserves existing audit fields", async () => {
  process.env.ACCOUNT_SIGNUP_ENABLED = "true";
  let saved;
  client = {
    auth: {
      verifyOtp: async () => ({
        data: { user: { id: "owner", email_confirmed_at: "now" } },
        error: null,
      }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
      }),
    }),
  };
  admin = {
    from: () => ({
      upsert: async (row, options) => {
        saved = row;
        assert.equal(options.ignoreDuplicates, true);
        return { error: null };
      },
    }),
  };
  assert.equal(
    (await verify.POST(req({ ...valid, token: "123456" }))).status,
    200,
  );
  assert.equal(saved.user_id, "owner");
  assert.ok(saved.eligibility_attested_at);
  assert.equal(saved.email, undefined);
});
test("export uses only verified owner and explicit fields, remains available with signup disabled", async () => {
  assert.equal((await exportRoute.GET()).status, 401);
  identity = {
    user: {
      id: "owner",
      email: "private@example.test",
      created_at: "today",
      user_metadata: { secret: true },
    },
  };
  admin = {
    from: () => ({
      select: (columns) => {
        assert.ok(!columns.includes("*"));
        return {
          eq: (column, uid) => {
            assert.equal(column, "user_id");
            assert.equal(uid, "owner");
            return {
              maybeSingle: async () => ({
                data: { user_id: uid, deletion_requested_at: "pending" },
                error: null,
              }),
            };
          },
        };
      },
    }),
  };
  const result = await exportRoute.GET();
  assert.equal(result.status, 200);
  assert.match(result.headers.get("cache-control"), /no-store/);
  const body = await result.json();
  assert.equal(body.account.user_metadata, undefined);
  assert.equal(body.profile.user_id, "owner");
});
test("deletion and code request reject unauthenticated access; confirmation is mandatory", async () => {
  assert.equal(
    (await deletion.POST(req({ token: "123456", confirmation: "ELIMINAR" })))
      .status,
    401,
  );
  assert.equal((await deletion.POST(req({ token: "123456" }))).status, 400);
  assert.equal((await deleteCode.POST(req({}))).status, 401);
});
test("logout mutation rejects cross-origin requests", async () => {
  assert.equal(
    (await logout.POST(req({}, { origin: "https://evil.test" }))).status,
    403,
  );
});
test("auth requests throttle with retry-after", async () => {
  client = { auth: { signInWithOtp: async () => ({ error: null }) } };
  for (let i = 0; i < 10; i++)
    assert.equal(
      (await code.POST(req(valid, { "x-forwarded-for": "198.51.100.10" })))
        .status,
      200,
    );
  const response = await code.POST(
    req(valid, { "x-forwarded-for": "198.51.100.10" }),
  );
  assert.equal(response.status, 429);
  assert.ok(Number(response.headers.get("retry-after")) > 0);
});

test('account handlers reject every undocumented method', () => {
  for (const route of [code, verify, logout, deleteCode, deletion]) {
    for (const method of ['GET', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']) {
      assert.equal(route[method]().status, 405);
      assert.equal(route[method]().headers.get('allow'), 'POST');
    }
  }
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']) assert.equal(exportRoute[method]().status, 405);
});


test("signup marks only server-provisioned identities for scoped abandoned-account cleanup", async () => {
  process.env.ACCOUNT_SIGNUP_ENABLED = "true";
  let created;
  admin = { auth: { admin: { createUser: async (input) => { created = input; return { error: null }; } } } };
  client = { auth: { signInWithOtp: async () => ({ error: null }) } };
  assert.equal((await code.POST(req(valid))).status, 200);
  assert.deepEqual(created, { email: valid.email, email_confirm: false, app_metadata: { account_source: "mi-carnet" } });
});

test("logout ends only this device when asked, and every device by default", async () => {
  const scopes = [];
  client = { auth: { signOut: async ({ scope }) => { scopes.push(scope); return { error: null }; } } };
  assert.equal((await logout.POST(req({ scope: "local" }))).status, 200);
  assert.equal((await logout.POST(req({ scope: "global" }))).status, 200);
  assert.equal((await logout.POST(req({}))).status, 200);
  assert.deepEqual(scopes, ["local", "global", "global"]);
  assert.equal((await logout.POST(req({ scope: "others" }))).status, 400);
  assert.equal((await logout.POST(req({ scope: "local", extra: 1 }))).status, 400);
  assert.deepEqual(scopes, ["local", "global", "global"]);
});
