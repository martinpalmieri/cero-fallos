#!/usr/bin/env node
// Structural checks complement Gitleaks; this is not a history/credential scan.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

// Fail closed if Git cannot enumerate tracked files. Include scripts and nested env files.
const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
const warnings = [];
for (const file of files) {
  if (/(^|\/)\.env(?:$|\.)/.test(file) && !file.endsWith(".env.example")) warnings.push(`Tracked env file: ${file}`);
  if (!existsSync(file) || !/\.(?:[cm]?[jt]sx?|json|md|sql|ya?ml)$/.test(file)) continue;
  const content = readFileSync(file, "utf8");
  const client = /^["']use client["'];?\s*$/m.test(content);
  if (client && /SUPABASE_SERVICE_ROLE_KEY|getSupabaseAdmin|@\/lib\/(env|supabase\/admin)/.test(content)) warnings.push(`Privileged client reference: ${file}`);
  if (/process\.env\.SUPABASE_SERVICE_ROLE_KEY/.test(content) && !content.includes('import "server-only"') && !file.startsWith("tests/")) warnings.push(`Missing server-only boundary: ${file}`);
}
for (const warning of warnings) console.error(warning);
console.log(`security:audit — ${warnings.length ? "FAIL" : "PASS"} tracked env and direct server/client boundaries (run Gitleaks and build separately).`);
process.exitCode = warnings.length ? 1 : 0;
