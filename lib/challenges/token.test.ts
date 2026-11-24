import assert from "node:assert/strict";
import test from "node:test";
import { decodeChallenge, encodeChallenge } from "./token.ts";

const ids = Array.from({ length: 30 }, (_, index) => `senales-${index + 1}`);

test("round-trips a 30-question challenge without answer keys", () => {
  const token = encodeChallenge({ questionIds: ids, wrong: 1, seconds: 492 });
  assert.ok(token);
  const decoded = decodeChallenge(token);
  assert.deepEqual(decoded, { v: 1, ids, wrong: 1, seconds: 492 });
  assert.equal("answers" in decoded, false);
});

test("rejects duplicates, short sets, and impossible scores", () => {
  assert.equal(
    encodeChallenge({ questionIds: ids.slice(0, 9), wrong: 0, seconds: 10 }),
    null,
  );
  assert.equal(
    encodeChallenge({
      questionIds: [...ids.slice(0, 10), ids[0]!],
      wrong: 0,
      seconds: 10,
    }),
    null,
  );
  assert.equal(
    encodeChallenge({ questionIds: ids.slice(0, 10), wrong: 11, seconds: 10 }),
    null,
  );
  assert.equal(decodeChallenge("not a token"), null);
  assert.equal(decodeChallenge(""), null);
});
