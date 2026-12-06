import { test } from "node:test";
import assert from "node:assert/strict";
import {
  authRequestSchema,
  deleteRequestSchema,
  isTrustedOrigin,
} from "./contracts.ts";

test("account inputs require explicit eligibility and reject extra identities", () => {
  const valid = {
    email: "learner@example.test",
    eligible: true,
    noticeAccepted: true,
  };
  assert.equal(authRequestSchema.safeParse(valid).success, true);
  for (const body of [
    { ...valid, eligible: false },
    { ...valid, noticeAccepted: false },
    { ...valid, userId: "other" },
    { ...valid, email: "x".repeat(255) },
    { ...valid, token: "123" },
  ]) {
    assert.equal(authRequestSchema.safeParse(body).success, false);
  }
  assert.equal(
    authRequestSchema.safeParse({ ...valid, token: "123456" }).success,
    true,
  );
});
test("deletion requires fresh code and explicit confirmation", () => {
  assert.equal(
    deleteRequestSchema.safeParse({ token: "123456", confirmation: "ELIMINAR" })
      .success,
    true,
  );
  for (const body of [
    { token: "123456" },
    { confirmation: "ELIMINAR" },
    { token: "123456", confirmation: "ELIMINAR", userId: "victim" },
  ])
    assert.equal(deleteRequestSchema.safeParse(body).success, false);
});
test("mutations require exact configured origin, never trust Host or forwarded headers", () => {
  assert.equal(
    isTrustedOrigin("https://www.cerofallos.es", "https://www.cerofallos.es"),
    true,
  );
  for (const origin of [
    null,
    "null",
    "https://evil.test",
    "https://www.cerofallos.es.evil.test",
  ])
    assert.equal(isTrustedOrigin(origin, "https://www.cerofallos.es"), false);
  assert.equal(isTrustedOrigin("https://www.cerofallos.es", undefined), false);
});


test("eight-digit hosted OTPs work for sign-in and deletion", () => {
  assert.equal(authRequestSchema.safeParse({ email: "learner@example.test", eligible: true, noticeAccepted: true, token: "12345678" }).success, true);
  assert.equal(deleteRequestSchema.safeParse({ token: "12345678", confirmation: "ELIMINAR" }).success, true);
  for (const token of ["12345", "123456789", "1234abcd", "1234 678"])
    assert.equal(deleteRequestSchema.safeParse({ token, confirmation: "ELIMINAR" }).success, false);
});
