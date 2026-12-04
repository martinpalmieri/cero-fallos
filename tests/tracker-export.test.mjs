import assert from "node:assert/strict";
import { test } from "node:test";
import { exportJourneys } from "../lib/mi-carnet/export.ts";
function adminFor(pages, seen) {
  return {
    from: (table) => {
      assert.equal(table, "licence_journeys");
      return {
        select: (columns) => {
          assert.equal(columns.includes("*"), false);
          return {
            eq: (column, id) => {
              assert.equal(column, "user_id");
              assert.equal(id, "verified-owner");
              return {
                order: () => ({
                  range: async (start, end) => {
                    seen.push([start, end]);
                    return pages.shift();
                  },
                }),
              };
            },
          };
        },
      };
    },
  };
}
test("lifecycle export scopes every page to verified owner and includes history beyond one page", async () => {
  const seen = [];
  const records = await exportJourneys(
    adminFor(
      [
        { data: Array(500).fill({ document: {} }), error: null },
        { data: [{ document: { historical: true } }], error: null },
      ],
      seen,
    ),
    "verified-owner",
  );
  assert.equal(records.length, 501);
  assert.deepEqual(seen, [
    [0, 499],
    [500, 999],
  ]);
});
test("missing tracker migration preserves account export but other database errors fail closed", async () => {
  assert.deepEqual(
    await exportJourneys(
      adminFor([{ data: null, error: { code: "42P01" } }], []),
      "verified-owner",
    ),
    [],
  );
  await assert.rejects(
    exportJourneys(
      adminFor([{ data: null, error: { code: "42501" } }], []),
      "verified-owner",
    ),
    /Export unavailable/,
  );
});
