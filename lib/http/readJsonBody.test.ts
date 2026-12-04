import assert from "node:assert/strict";
import { test } from "node:test";
import { readJsonBody } from "./readJsonBody.ts";

function request(body: string, headers: Record<string, string> = {}) {
  return new Request("https://example.test/api", { method: "POST", headers: { "content-type": "application/json", ...headers }, body });
}
test("bounded JSON accepts JSON and rejects bad syntax/media types", async () => {
  assert.deepEqual(await readJsonBody(request('{"ok":true}')), { ok: true, value: { ok: true } });
  assert.equal((await readJsonBody(request('{'))).status, 400);
  assert.equal((await readJsonBody(request('{}', { "content-type": "text/plain" }))).status, 415);
});
test("limits actual bytes with absent, false, and large content length", async () => {
  for (const headers of [{}, { "content-length": "1" }, { "content-length": "999999" }]) {
    assert.equal((await readJsonBody(request(JSON.stringify("é".repeat(17000)), headers))).status, 413);
  }
});
test("oversized streaming bodies are cancelled and unlocked", async () => {
  let cancelled = false;
  const body = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(33000)); }, cancel() { cancelled = true; } });
  const req = new Request("https://example.test", { method: "POST", headers: { "content-type": "application/json" }, body, duplex: "half" } as RequestInit);
  assert.equal((await readJsonBody(req)).status, 413);
  assert.equal(cancelled, true);
  assert.equal(body.locked, false);
});
