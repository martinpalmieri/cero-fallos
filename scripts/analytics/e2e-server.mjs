// Builds and serves an isolated "test" analytics build for the browser
// tests in e2e/analytics. The PostHog destination is a local collector on
// 127.0.0.1:3312 (e2e-collector.mjs); no request can reach a real PostHog
// project, and decideCapture refuses PostHog hosts for test builds.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { startCollector } from "./e2e-collector.mjs";

const env = {
  ...process.env,
  ANALYTICS_E2E: "1",
  NEXT_DIST_DIR: ".next-analytics-e2e",
  NEXT_TELEMETRY_DISABLED: "1",
  NEXT_PUBLIC_POSTHOG_KEY: "phc_synthetic_e2e_key",
  NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: "",
  NEXT_PUBLIC_POSTHOG_HOST: "http://127.0.0.1:3312",
  NEXT_PUBLIC_ANALYTICS_DEBUG: "false",
  NEXT_PUBLIC_SUPABASE_URL: "",
  SUPABASE_SERVICE_ROLE_KEY: "",
  MI_CARNET_ENABLED: "false",
  ACCOUNT_SIGNUP_ENABLED: "false",
};
delete env.VERCEL_ENV;

if (process.env.ANALYTICS_E2E_SKIP_BUILD !== "1") {
  // `next build` rewrites tsconfig.json to include the custom distDir's
  // types; restore it so the test build never leaves a working-tree diff.
  const tsconfig = readFileSync("tsconfig.json", "utf8");
  const build = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
    env,
    stdio: ["ignore", "ignore", "inherit"],
  });
  writeFileSync("tsconfig.json", tsconfig);
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const collector = startCollector();
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3311", "-H", "127.0.0.1"],
  { env, stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}
server.on("exit", (code) => {
  collector.close();
  process.exit(code ?? 0);
});
