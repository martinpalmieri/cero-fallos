import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

test("service worker never reads or writes account navigation, RSC or API cache", async () => {
  const listeners = {};
  let cacheAccesses = 0;
  runInNewContext(readFileSync("public/sw.js", "utf8"), {
    self: {
      addEventListener: (name, fn) => {
        listeners[name] = fn;
      },
      location: { origin: "https://example.test" },
    },
    URL,
    Response,
    fetch: async () => new Response("private response"),
    caches: {
      match() {
        cacheAccesses++;
      },
      open() {
        cacheAccesses++;
      },
    },
  });
  for (const path of [
    "/cuenta",
    "/cuenta/eliminar",
    "/mi-carnet?_rsc=abc",
    "/acceder",
    "/api/account/export",
  ]) {
    let pending;
    listeners.fetch({
      request: new Request(`https://example.test${path}`),
      respondWith: (response) => {
        pending = response;
      },
    });
    assert.equal(await (await pending).text(), "private response");
  }
  assert.equal(cacheAccesses, 0);
});
