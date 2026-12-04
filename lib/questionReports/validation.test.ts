import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReport, parseQuestionIds } from "./validation.ts";
const origin = "https://www.cerofallos.es";
const valid = { questionId: "q1", reason: "typo" };
test("report reasons, note rules, lengths and metadata types", () => {
  assert.ok(parseReport(valid, origin));
  for (const patch of [{ reason: "invalid" }, { questionId: "" }, { questionId: "x".repeat(65) }, { note: "x".repeat(1001) }, { reason: "wrong_answer" }, { reason: "outdated", note: "short" }, { sourceType: 1 }, { sourceTitle: "x".repeat(301) }]) assert.equal(parseReport({ ...valid, ...patch }, origin), null);
  assert.ok(parseReport({ ...valid, reason: "wrong_answer", note: "Long enough" }, origin));
});
test("page context is same-origin and drops queries/fragments", () => {
  for (const pageUrl of ["/test?private=1#note", origin + "/test?private=1"]) assert.equal(parseReport({ ...valid, pageUrl }, origin)?.pageUrl, "/test");
  for (const pageUrl of ["https://evil.test/test", "//evil.test", "javascript:alert(1)", "relative", "/\\evil.test"]) assert.equal(parseReport({ ...valid, pageUrl }, origin), null);
});
test("lookup bounds raw arrays before stable deduplication", () => {
  assert.deepEqual(parseQuestionIds({ ids: [] }), []);
  assert.deepEqual(parseQuestionIds({ ids: ["b", "a", "b"] }), ["b", "a"]);
  for (const ids of [Array(101).fill("a"), [""], ["a".repeat(81)], [1]]) assert.equal(parseQuestionIds({ ids }), null);
});
