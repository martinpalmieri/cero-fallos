import { readFileSync, appendFileSync } from "node:fs";
// CLI output stays in runner temp. Never source CLI-generated text as shell code.
const raw = readFileSync(process.argv[2], "utf8");
const status = Object.fromEntries(
  raw.split("\n").flatMap((line) => {
    const match = line.match(/^([A-Z_]+)="(.*)"$/);
    return match ? [[match[1], match[2]]] : [];
  }),
);
const url = status.API_URL,
  publicKey = status.ANON_KEY ?? status.PUBLISHABLE_KEY,
  service = status.SERVICE_ROLE_KEY ?? status.SECRET_KEY;
if (
  !url ||
  !["127.0.0.1", "localhost"].includes(new URL(url).hostname) ||
  !publicKey ||
  !service
)
  throw new Error("Expected local Supabase credentials");
for (const value of Object.values(status))
  if (value) console.log(`::add-mask::${value}`);
const env = {
  ACCOUNT_TEST_URL: url,
  ACCOUNT_TEST_PUBLIC_KEY: publicKey,
  ACCOUNT_TEST_SERVICE_KEY: service,
  NEXT_PUBLIC_SUPABASE_URL: url,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publicKey,
  SUPABASE_SERVICE_ROLE_KEY: service,
  ACCOUNT_APP_ORIGIN: "https://127.0.0.1:3443",
  ACCOUNT_SIGNUP_ENABLED: "false",
  MI_CARNET_ENABLED: "true",
  ACCEPTANCE_MAIL_URL: "http://127.0.0.1:54324",
};
appendFileSync(
  process.env.GITHUB_ENV,
  Object.entries(env)
    .map(([k, v]) => `${k}=${v}\n`)
    .join(""),
);
