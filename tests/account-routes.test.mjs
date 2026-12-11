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
const activate = await import("../app/api/account/activate/route.ts");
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
  for (const route of [code, verify, logout, deleteCode, deletion, activate]) {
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

// Private-beta enrollment ---------------------------------------------------
function approvals(rows, extra = {}) {
  return {
    from(table) {
      assert.equal(table, "beta_enrollments");
      return {
        select: () => ({
          eq: (column, email) => {
            assert.equal(column, "email");
            return { maybeSingle: async () => ({ data: rows[email] ?? null, error: null }) };
          },
        }),
      };
    },
    ...extra,
  };
}
const future = () => new Date(Date.now() + 86_400_000).toISOString();
const past = () => new Date(Date.now() - 1000).toISOString();

test("closed signup creates an Auth identity only for an unexpired approved email", async () => {
  const created = [];
  const createUser = async (input) => { created.push(input.email); return { error: null }; };
  client = { auth: { signInWithOtp: async ({ options }) => { assert.equal(options.shouldCreateUser, false); return { error: null }; } } };
  admin = approvals(
    { "invited@example.test": { expires_at: future() }, "late@example.test": { expires_at: past() } },
    { auth: { admin: { createUser } } },
  );
  const responses = [];
  for (const email of ["invited@example.test", "late@example.test", "stranger@example.test"])
    responses.push(await (await code.POST(req({ ...valid, email }))).text());
  assert.deepEqual(created, ["invited@example.test"]);
  // Same generic body whether approved, expired or unknown.
  assert.equal(new Set(responses).size, 1);
});

test("an existing identity (e.g. from an old invitation) can still request a code", async () => {
  admin = approvals(
    { "invited@example.test": { expires_at: future() } },
    { auth: { admin: { createUser: async () => ({ error: { message: "already registered" } }) } } },
  );
  let requested = false;
  client = { auth: { signInWithOtp: async () => { requested = true; return { error: null }; } } };
  assert.equal((await code.POST(req({ ...valid, email: "invited@example.test" }))).status, 200);
  assert.equal(requested, true);
});

function verifiedClient(profile) {
  return {
    auth: { verifyOtp: async () => ({ data: { user: { id: "invitee", email_confirmed_at: "now" } }, error: null }) },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: profile, error: null }) }) }) }),
  };
}

test("verified OTP without a profile activates only through the approval and goes to Mi carnet", async () => {
  const calls = [];
  client = verifiedClient(null);
  admin = { rpc: async (name, args) => { calls.push([name, args]); return { data: "activated", error: null }; } };
  const response = await verify.POST(req({ ...valid, token: "12345678" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, next: "/mi-carnet" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "activate_beta_enrollment");
  // UID comes from the verified identity, never the request; no client timestamps.
  assert.equal(calls[0][1].target_user, "invitee");
  assert.deepEqual(Object.keys(calls[0][1]).sort(), ["target_notice", "target_user"]);
});

test("verified email alone never grants a profile: unapproved and expired go to activation help", async () => {
  for (const result of ["not_approved", "expired"]) {
    client = verifiedClient(null);
    admin = { rpc: async () => ({ data: result, error: null }), from() { throw new Error("must not write directly"); } };
    const response = await verify.POST(req({ ...valid, token: "12345678" }));
    assert.deepEqual(await response.json(), { ok: true, next: "/acceder/activar" });
  }
  client = verifiedClient(null);
  admin = { rpc: async () => ({ data: "pending_deletion", error: null }) };
  assert.deepEqual(await (await verify.POST(req({ ...valid, token: "12345678" }))).json(), { ok: true, next: "/cuenta" });
});

test("returning members with a profile skip enrollment entirely", async () => {
  client = verifiedClient({ user_id: "invitee" });
  admin = { rpc() { throw new Error("must not call"); } };
  assert.deepEqual(await (await verify.POST(req({ ...valid, token: "12345678" }))).json(), { ok: true, next: "/mi-carnet" });
});

test("enrollment provider failures and unexpected results fail closed", async () => {
  client = verifiedClient(null);
  admin = { rpc: async () => ({ data: null, error: { message: "boom" } }) };
  assert.equal((await verify.POST(req({ ...valid, token: "12345678" }))).status, 503);
  admin = { rpc: async () => ({ data: "granted", error: null }) };
  assert.equal((await verify.POST(req({ ...valid, token: "12345678" }))).status, 503);
});

test("activation requires a session, both declarations and an approval", async () => {
  const ack = { eligible: true, noticeAccepted: true };
  admin = { rpc: async () => ({ data: "activated", error: null }) };
  assert.equal((await activate.POST(req(ack))).status, 401);
  identity = { user: { id: "invitee" } };
  for (const body of [{}, { eligible: true }, { ...ack, noticeAccepted: false }, { ...ack, userId: "victim" }])
    assert.equal((await activate.POST(req(body))).status, 400);
  assert.equal((await activate.POST(req(ack, { origin: "https://evil.test" }))).status, 403);
  let args;
  admin = { rpc: async (_name, value) => { args = value; return { data: "activated", error: null }; } };
  const ok = await activate.POST(req(ack));
  assert.deepEqual(await ok.json(), { ok: true, next: "/mi-carnet" });
  assert.equal(args.target_user, "invitee");
  admin = { rpc: async () => ({ data: "not_approved", error: null }) };
  assert.equal((await activate.POST(req(ack))).status, 403);
  admin = { rpc: async () => ({ data: "expired", error: null }) };
  assert.equal((await activate.POST(req(ack))).status, 403);
});
