import assert from "node:assert/strict";
import { test, mock } from "node:test";

let client = null;
let writes = [];
mock.module("../lib/supabase/admin.ts", { namedExports: { getSupabaseAdmin: () => client } });
process.env.VERCEL = "1";
const reports = await import("../app/api/question-reports/route.ts");
const lookup = await import("../app/api/questions/by-ids/route.ts");
const { getPublishedQuestions, getAllQuestions } = await import("../lib/questions/loadQuestions.ts");
const question = getPublishedQuestions()[0];
const hidden = getAllQuestions().find(q => q.status === "reference_only");
let counter = 0;
function req(path, body, headers = {}) {
  counter++;
  return new Request(`https://www.cerofallos.es${path}`, { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `192.0.2.${counter}`, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
}
const report = (body, headers) => reports.POST(req("/api/question-reports", body, headers));
const good = { questionId: question.id, reason: "typo" };

test("rejected report bodies never reach privileged storage", async () => {
  client = { from() { throw new Error("must not access storage"); } };
  const cases = [
    [{ ...good, questionId: "missing-id" }, 400],
    [{ ...good, questionId: hidden.id }, 400],
    [{ ...good, reason: "invalid" }, 400],
    [{ ...good, note: "x".repeat(1001) }, 400],
    [{ ...good, pageUrl: "https://evil.test" }, 400],
    ["{", 400], ["x".repeat(33000), 413],
  ];
  for (const [body, status] of cases) assert.equal((await report(body)).status, status);
  assert.equal((await report(good, { "content-type": "text/plain" })).status, 415);
  assert.equal((await report(good, { "content-length": "33000" })).status, 413);
});
test("valid reports store canonical provenance, sanitized path and bounded agent", async () => {
  writes = [];
  client = { from(table) { assert.equal(table, "question_reports"); return { async insert(row) { writes.push(row); return { error: null }; } }; } };
  assert.equal((await report({ ...good, sourceType: "forged", sourceTitle: "forged", pageUrl: "https://www.cerofallos.es/test?secret=1#x" }, { "user-agent": "x".repeat(1000) })).status, 200);
  assert.equal(writes.length, 1);
  assert.equal(writes[0].source_type, question.sourceType);
  assert.equal(writes[0].source_title, question.source?.title ?? null);
  assert.equal(writes[0].page_url, "/test");
  assert.equal(writes[0].user_agent.length, 512);
});
test("missing, failed and throwing storage return safe errors", async () => {
  client = null;
  assert.equal((await report(good)).status, 503);
  client = { from: () => ({ insert: async () => ({ error: { message: "sensitive provider details" } }) }) };
  const failed = await report(good);
  assert.equal(failed.status, 500);
  assert.ok(!(await failed.text()).includes("sensitive"));
  client = { from() { throw new Error("private"); } };
  assert.equal((await report(good)).status, 503);
});
test("lookup preserves empty/order/dedup/visibility and rejects oversized raw arrays", async () => {
  const ids = getPublishedQuestions().slice(0, 2).map(q => q.id);
  const call = (body, headers) => lookup.POST(req("/api/questions/by-ids", body, headers));
  assert.deepEqual((await (await call({ ids: [] })).json()).questions, []);
  const result = await (await call({ ids: [ids[1], hidden.id, ids[0], ids[1], "missing"] })).json();
  assert.deepEqual(result.questions.map(q => q.id), [ids[1], ids[0]]);
  for (const body of [{ ids: Array(101).fill(ids[0]) }, { ids: ["x".repeat(81)] }, "{"]) assert.equal((await call(body)).status, 400);
  assert.equal((await call("x".repeat(33000))).status, 413);
  assert.equal((await call({ ids: [] }, { "content-type": "text/plain" })).status, 415);
});
test("both endpoints reject unsupported methods; reports throttle with Retry-After", async () => {
  for (const route of [reports, lookup]) for (const method of ["GET", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]) assert.equal(route[method]().status, 405);
  client = null;
  for (let i = 0; i < 5; i++) assert.equal((await report(good, { "x-forwarded-for": "198.51.100.1" })).status, 503);
  const limited = await report(good, { "x-forwarded-for": "198.51.100.1" });
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("retry-after")) > 0);
});

test("same-origin page context uses the routed Host rather than Next's internal hostname", async () => {
  client = null;
  const request = new Request("http://localhost:3197/api/question-reports", {
    method: "POST",
    headers: { "content-type": "application/json", host: "127.0.0.1:3197", "x-forwarded-for": "198.51.100.2" },
    body: JSON.stringify({ ...good, pageUrl: "http://127.0.0.1:3197/practice?private=1" }),
  });
  assert.equal((await reports.POST(request)).status, 503);
});
