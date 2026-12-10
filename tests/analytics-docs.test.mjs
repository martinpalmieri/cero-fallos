// Keeps docs/analytics.md in step with the runtime event registry.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EVENT_REGISTRY, RETIRED_EVENTS } from "../lib/analytics/registry.ts";

const doc = readFileSync(new URL("../docs/analytics.md", import.meta.url), "utf8");

test("every registered event is documented in the inventory", () => {
  const missing = Object.keys(EVENT_REGISTRY).filter((name) => !doc.includes(`| \`${name}\` |`));
  assert.deepEqual(missing, []);
});

test("every retired event is documented and none is still registered", () => {
  for (const name of RETIRED_EVENTS) {
    assert.ok(doc.includes(name), `${name} missing from docs`);
    assert.equal(Object.hasOwn(EVENT_REGISTRY, name), false, `${name} is retired but registered`);
  }
});
