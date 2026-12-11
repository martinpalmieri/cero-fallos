import assert from "node:assert/strict";
import { test } from "node:test";
import { authLinkNotice, classifyAuthLink, stripAuthParams } from "./authLink.ts";

test("expired or reused invitation links are classified as expired", () => {
  assert.equal(
    classifyAuthLink("#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired", ""),
    "caducado",
  );
  assert.equal(classifyAuthLink("", "?error=access_denied&error_code=otp_expired"), "caducado");
});

test("other provider errors are invalid links", () => {
  assert.equal(classifyAuthLink("#error=server_error&error_description=x", ""), "invalido");
  assert.equal(classifyAuthLink("", "?error_code=bad_jwt"), "invalido");
});

test("successful invitation fragments are recognised but never returned", () => {
  const state = classifyAuthLink("#access_token=SECRET&refresh_token=SECRET2&type=invite&expires_in=3600", "");
  assert.equal(state, "invitacion");
  assert.ok(!JSON.stringify(state).includes("SECRET"));
  assert.equal(classifyAuthLink("", "?token_hash=abc&type=invite"), "invitacion");
  assert.equal(classifyAuthLink("", "?code=2f8b1c3e-0d1a-4c4e-9a55-0f9e3d7a1b22"), "invitacion");
});

test("ordinary URLs are untouched", () => {
  assert.equal(classifyAuthLink("", ""), null);
  assert.equal(classifyAuthLink("#temas", "?utm_source=x"), null);
  assert.equal(classifyAuthLink("", "?code=B-123"), null);
});

test("stripping keeps unrelated parameters and drops every auth parameter", () => {
  assert.equal(stripAuthParams("?token_hash=abc&type=invite&utm_source=mail"), "?utm_source=mail");
  assert.equal(stripAuthParams("?error=x&error_code=otp_expired&error_description=y"), "");
});

test("notices come only from the fixed set", () => {
  for (const value of ["caducado", "invalido", "invitacion"]) assert.ok(authLinkNotice(value));
  for (const value of [undefined, "", "otro", ["caducado"], "<b>"]) assert.equal(authLinkNotice(value), null);
});
