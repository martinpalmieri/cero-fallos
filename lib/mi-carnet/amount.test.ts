import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEuroInput } from "./amount.ts";

const cents = (raw: string) => {
  const r = parseEuroInput(raw);
  return r.status === "ok" ? r.cents : r.status;
};

test("comma and dot both work as the decimal separator", () => {
  assert.equal(cents("12,50"), 1250);
  assert.equal(cents("12.50"), 1250);
  assert.equal(cents("12,5"), 1250);
  assert.equal(cents("12.5"), 1250);
  assert.equal(cents("0,99"), 99);
  assert.equal(cents(",5"), 50);
  assert.equal(cents("450"), 45000);
  // While typing: a trailing separator keeps the whole euros.
  assert.equal(cents("12,"), 1200);
  assert.equal(cents("12."), 1200);
});

test("unambiguous thousands separators are accepted", () => {
  assert.equal(cents("1.250"), 125000);
  assert.equal(cents("1.250,50"), 125050);
  assert.equal(cents("1,250.50"), 125050);
  assert.equal(cents("1.250.000"), 125000000);
  assert.equal(cents("1 250 €"), 125000);
});

test("the old parser bug: a dot decimal is no longer read as thousands", () => {
  // Previously "12.50" became 1250 €.
  assert.equal(cents("12.50"), 1250);
  assert.equal(cents("240.5"), 24050);
});

test("ambiguous or malformed input is rejected, empty is empty", () => {
  assert.equal(cents(""), "empty");
  assert.equal(cents("   "), "empty");
  assert.equal(cents("1,250"), "invalid"); // 1,25 € or 1250 €?
  assert.equal(cents("12,505"), "invalid");
  assert.equal(cents("1.25.0"), "invalid");
  assert.equal(cents("12,50,1"), "invalid");
  assert.equal(cents("1.2,50"), "invalid");
  assert.equal(cents("1,2.50"), "invalid");
  assert.equal(cents("abc"), "invalid");
  assert.equal(cents("."), "invalid");
  assert.equal(cents("-5"), "invalid");
  assert.equal(cents("1234567890"), "invalid");
});
