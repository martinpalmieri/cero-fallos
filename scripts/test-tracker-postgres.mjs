// Run only against the isolated temporary SQL harness documented in the runbook.
// This complements, and cannot replace, Supabase Data API + pg_jsonschema tests.
import assert from "node:assert/strict";
import { execFileSync, execFile } from "node:child_process";
import { promisify } from "node:util";
import { emptyJourney } from "../lib/mi-carnet/schema.ts";
const socket = process.env.TRACKER_TEST_SOCKET;
if (!socket?.startsWith("/tmp/mi-carnet-pg-"))
  throw new Error("Requires explicitly configured disposable SQL harness");
const args = [
  "-h",
  socket,
  "-p",
  "55439",
  "-d",
  "postgres",
  "-v",
  "ON_ERROR_STOP=1",
  "-At",
];
const literal = (value) =>
  "'" + JSON.stringify(value).replaceAll("'", "''") + "'::jsonb";
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
function sql(statement, owner) {
  const prefix = owner
    ? `set role authenticated; set request.jwt.claim.sub='${owner}'; `
    : "";
  return execFileSync("psql", [...args, "-c", prefix + statement], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  })
    .trim()
    .split("\n")
    .at(-1);
}
function fails(statement, owner) {
  assert.throws(() => sql(statement, owner));
}
const save = (doc, rev, mutation, journey = 1) =>
  `select revision from public.save_licence_journey('${id(journey)}',${rev},'${id(mutation)}',${literal(doc)});`;
const a = id(900),
  b = id(901),
  missing = id(902);
sql(
  `insert into auth.users(id) values('${a}'),('${b}'),('${missing}'); insert into public.profiles(user_id,eligibility_attested_at,notice_version,notice_acknowledged_at) values('${a}',now(),'test',now()),('${b}',now(),'test',now());`,
);
const j = emptyJourney();
fails(save(j, 0, 10), a); // Database flag off even if app URL is known.
sql("update public.mi_carnet_rollout set enabled=true;");
fails("set role anon; select * from public.licence_journeys;");
fails(save(j, 0, 10), missing);
assert.equal(sql(save(j, 0, 10), a), "1");
assert.equal(sql(save(j, 0, 10), a), "1");
fails(save(j, 0, 11), a);
assert.equal(sql("select count(*) from public.licence_journeys;", b), "0");
fails(
  `insert into public.licence_journeys(id,user_id,document,last_mutation_id) values('${id(2)}','${a}',${literal(j)},'${id(20)}');`,
  b,
);
fails(
  `update public.licence_journeys set user_id='${b}',revision=2 where id='${id(1)}';`,
  a,
);
fails(save(j, 0, 20, 2), a); // One active journey.
j.expense_coverage = {
  state: "complete",
  reviewed_at: "2026-12-04T00:00:00.000Z",
};
assert.equal(sql(save(j, 1, 11), a), "2");
assert.equal(
  sql(
    "select document->'expense_coverage'->>'state' from public.licence_journeys;",
    a,
  ),
  "complete",
);
j.payments.push({
  id: id(101),
  school_period_id: null,
  date: { value: null, precision: "unknown" },
  kind: "paid",
  category: "lesson_pack",
  direction: "payment",
  amount_cents: 40000,
  precision: "exact",
  purchased_minutes: 450,
});
assert.equal(sql(save(j, 2, 12), a), "3");
assert.equal(
  sql(
    "select document->'expense_coverage'->>'state' from public.licence_journeys;",
    a,
  ),
  "partial",
);
const bad = structuredClone(j);
bad.summaries.push({
  id: id(102),
  school_period_id: null,
  dimension: "cost",
  amount_cents: 40000,
  amount_precision: "exact",
  count: null,
  count_precision: "unknown",
  minutes: null,
  minutes_precision: "unknown",
});
fails(save(bad, 3, 13), a);
const invalidDate = structuredClone(j);
invalidDate.started = { value: "2024-02-30", precision: "exact" };
fails(save(invalidDate, 3, 13), a);
const crossLink = structuredClone(j);
crossLink.lessons.push({
  id: id(103),
  school_period_id: id(999),
  date: { value: null, precision: "unknown" },
  end_date: { value: null, precision: "unknown" },
  count: 1,
  minutes_per_lesson: 45,
  estimated: false,
  payment_id: null,
});
fails(save(crossLink, 3, 13), a);
// Concurrent edits use the same expected revision: exactly one may succeed.
const run = promisify(execFile);
const prefix = `set role authenticated; set request.jwt.claim.sub='${a}'; `;
const results = await Promise.allSettled([
  run("psql", [...args, "-c", prefix + save(j, 3, 30)]),
  run("psql", [...args, "-c", prefix + save(j, 3, 31)]),
]);
assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
assert.equal(sql("select revision from public.licence_journeys;", a), "4");
sql(
  `update public.profiles set deletion_requested_at=now() where user_id='${a}';`,
);
assert.equal(sql("select count(*) from public.licence_journeys;", a), "0");
fails(save(j, 4, 40), a);
sql(`delete from auth.users where id='${a}';`);
assert.equal(
  sql(`select count(*) from public.licence_journeys where user_id='${a}';`),
  "0",
);
assert.equal(sql("select count(*) from public.licence_journeys;", a), "0");
sql(
  `delete from auth.users where id in ('${b}','${missing}'); update public.mi_carnet_rollout set enabled=false;`,
);
console.log(
  "PASS isolated SQL: rollout, RLS ownership, missing/pending/deleted profiles, immutable owner, active uniqueness, idempotency, concurrent conflict, coverage reset, domain checks, cascade. JSON Schema extension/Auth API not tested.",
);
