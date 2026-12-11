import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyJourney, type JourneyRow } from "./schema.ts";
import { mergeServerRows } from "./sync.ts";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const row = (n: number, revision: number): JourneyRow => ({
  id: id(n),
  user_id: id(99),
  revision,
  last_mutation_id: id(100 + revision),
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  document: emptyJourney(),
});

test("a newer server revision from another device replaces the shown one", () => {
  const local = [row(1, 2)];
  const server = [row(1, 3)];
  assert.deepEqual(mergeServerRows(local, server), server);
});

test("a snapshot older than this tab's last save does not roll it back", () => {
  const local = [row(1, 4)];
  assert.equal(mergeServerRows(local, [row(1, 3)]), local);
});

test("an identical snapshot keeps the same array, so nothing re-renders", () => {
  const local = [row(1, 2), row(2, 1)];
  assert.equal(mergeServerRows(local, [local[0], local[1]]), local);
  const sameRevision = [row(1, 2), row(2, 1)];
  assert.equal(mergeServerRows(local, sameRevision), local);
});

test("a journey just created here survives a snapshot taken before it", () => {
  const created = row(2, 1);
  const merged = mergeServerRows([created, row(1, 2)], [row(1, 2)]);
  assert.deepEqual(
    merged.map((r) => r.id),
    [id(2), id(1)],
  );
});
