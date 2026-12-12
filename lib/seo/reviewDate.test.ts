import assert from "node:assert/strict";
import test from "node:test";
import { formatReviewDate } from "./reviewDate.ts";

test("formats an ISO review date in Spanish without timezone drift", () => {
  assert.equal(formatReviewDate("2026-12-12"), "12 de diciembre de 2026");
  assert.equal(formatReviewDate("2026-01-01"), "1 de enero de 2026");
});
