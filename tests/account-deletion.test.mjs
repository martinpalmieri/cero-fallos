import assert from "node:assert/strict";
import { test, mock, beforeEach } from "node:test";
let verified, failure, operations;
mock.module("@supabase/supabase-js", {
  namedExports: {
    createClient: () => ({ auth: { verifyOtp: async () => verified } }),
  },
});
mock.module("../lib/supabase/admin.ts", {
  namedExports: {
    getSupabaseAdmin: () => ({
      from: () => ({
        update: () => ({
          eq: async (_, id) => {
            operations.push(["mark", id]);
            return { error: failure === "mark" };
          },
        }),
      }),
      auth: {
        admin: {
          signOut: async () => {
            operations.push(["revoke"]);
            return { error: failure === "revoke" };
          },
          deleteUser: async (id) => {
            operations.push(["delete", id]);
            return { error: failure === "delete" };
          },
        },
      },
    }),
  },
});
const { deleteAccount } = await import("../lib/accounts/delete.ts");
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test";
beforeEach(() => {
  operations = [];
  failure = null;
  verified = {
    data: { user: { id: "owner" }, session: { access_token: "synthetic" } },
    error: null,
  };
});
const user = { id: "owner", email: "owner@example.test" };
test("fresh OTP must verify the exact current user", async () => {
  verified.data.user.id = "other";
  assert.equal(await deleteAccount(user, "123456"), false);
  assert.deepEqual(operations, []);
  verified.error = true;
  assert.equal(await deleteAccount(user, "123456"), false);
  assert.deepEqual(operations, []);
});
test("deletion blocks profile access before revoking and deleting Auth", async () => {
  assert.equal(await deleteAccount(user, "123456"), true);
  assert.deepEqual(operations, [
    ["mark", "owner"],
    ["revoke"],
    ["delete", "owner"],
  ]);
});
test("partial failures never report success and can retry", async () => {
  for (const step of ["mark", "revoke", "delete"]) {
    failure = step;
    operations = [];
    assert.equal(await deleteAccount(user, "123456"), false);
    assert.equal(operations.at(-1)[0], step);
  }
  failure = null;
  assert.equal(await deleteAccount(user, "123456"), true);
});
