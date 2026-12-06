// Real production build smoke checks, synthetic env only, no database/network writes.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const port = 3197;
const origin = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port), "-H", "127.0.0.1"], {
  env: { ...process.env, NEXT_PUBLIC_POSTHOG_KEY: "", NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: "", SUPABASE_SERVICE_ROLE_KEY: "", NEXT_PUBLIC_SUPABASE_URL: "", MI_CARNET_ENABLED: "false", ACCOUNT_SIGNUP_ENABLED: "false" },
  stdio: ["ignore", "pipe", "pipe"],
});
// Consume output without publishing environment or provider diagnostics.
server.stdout.resume(); server.stderr.resume();
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error("Production server exited");
    try { if ((await fetch(origin + "/api/health")).ok) { ready = true; break; } } catch {}
    await wait(100);
  }
  assert.ok(ready, "production server ready");
  assert.deepEqual(await (await fetch(origin + "/api/health")).json(), { ok: true, app: "Cero Fallos" });
  assert.equal((await fetch(origin + "/dev/reports")).status, 404);
  for (const path of ["/", "/test", "/practice", "/temas", "/mistakes", "/permiso-b", "/guias", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/offline", "/sw.js", "/opengraph-image"]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  }
  for (const path of ["/mi-carnet", "/acceder", "/privacidad"]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200, path);
    if (path !== "/privacidad") assert.match(response.headers.get("cache-control"), /no-store/);
  }
  const tracker = await fetch(origin + "/api/account/tracker");
  assert.equal(tracker.status, 404, "tracker rollout remains closed");
  assert.match(tracker.headers.get("cache-control"), /no-store/);
  assert.equal((await fetch(origin + "/reto/invalid")).status, 404);
  const seed = JSON.parse(readFileSync("data/dgt/combined.seed.json", "utf8"));
  const visible = seed.generatedQuestions.filter(q => ["published", "draft"].includes(q.status));
  const ids = visible.slice(0, 10).map(q => q.id);
  const token = Buffer.from(JSON.stringify({ v: 1, ids, wrong: 2, seconds: 100 })).toString("base64url");
  assert.equal((await fetch(origin + "/reto/" + token)).status, 200);
  assert.equal((await fetch(origin + "/reto/" + token + "/opengraph-image")).status, 200);
  assert.equal((await fetch(origin + "/temas/" + visible[0].topic)).status, 200);
  const report = await fetch(origin + "/api/question-reports", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ questionId: ids[0], reason: "typo", pageUrl: origin + "/practice?private=1" }) });
  assert.equal(report.status, 503);
  const lookup = await fetch(origin + "/api/questions/by-ids", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) });
  assert.deepEqual((await lookup.json()).questions.map(q => q.id), ids);
  function scan(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) scan(path);
      else assert.ok(!readFileSync(path).includes(Buffer.from("synthetic-local-build-marker")), `privileged marker absent: ${path}`);
    }
  }
  scan(".next/static");
  console.log("PASS production route, challenge OG, fallback, visibility and client-bundle smoke checks");
} finally {
  server.kill("SIGTERM");
  await new Promise(resolve => server.exitCode !== null ? resolve() : server.once("exit", resolve));
}
