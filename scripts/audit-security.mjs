#!/usr/bin/env node

import { execSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();

const IGNORED_DIRS = new Set([
  "node_modules",
  ".next",
  ".git",
  "out",
  "build",
  ".pnpm-store",
]);

const SECRET_PATTERNS = [
  { name: "Supabase service role env", regex: /SUPABASE_SERVICE_ROLE_KEY\s*=\s*\S+/ },
  { name: "OpenAI key", regex: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: "Stripe secret", regex: /\bsk_(live|test)_[A-Za-z0-9]+\b/ },
  { name: "PostHog project token", regex: /\bphc_[A-Za-z0-9]+\b/ },
  { name: "JWT-like token", regex: /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\./ },
];

const CLIENT_USE_CLIENT = /^["']use client["'];?\s*$/m;

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    if (IGNORED_DIRS.has(entry)) continue;
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      walk(fullPath, files);
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

function isTextFile(path) {
  return /\.(ts|tsx|js|jsx|mjs|cjs|json|md|env|example|sql|yml|yaml)$/i.test(
    path,
  );
}

function getTrackedFiles() {
  try {
    return execSync("git ls-files", { encoding: "utf8" })
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  } catch {
    return walk(ROOT).map((file) => relative(ROOT, file));
  }
}

const warnings = [];

for (const tracked of getTrackedFiles()) {
  if (/^\.env(?!\.example)/.test(tracked)) {
    warnings.push(`Tracked env file: ${tracked}`);
  }
}

for (const file of walk(ROOT)) {
  if (!isTextFile(file)) continue;
  const rel = relative(ROOT, file);
  if (rel.startsWith("node_modules")) continue;

  let content;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }

  const isClientFile = CLIENT_USE_CLIENT.test(content);
  if (rel.startsWith("scripts/")) continue;

  for (const pattern of SECRET_PATTERNS) {
    if (pattern.regex.test(content)) {
      if (rel === ".env.example") continue;
      warnings.push(`${pattern.name} pattern in ${rel}`);
    }
  }

  if (
    isClientFile &&
    (content.includes("SUPABASE_SERVICE_ROLE_KEY") ||
      content.includes("getSupabaseAdmin"))
  ) {
    warnings.push(`Service role usage in client file: ${rel}`);
  }
}

if (warnings.length === 0) {
  console.log("security:audit — no obvious issues found.");
  process.exit(0);
}

console.log("security:audit — warnings:");
for (const warning of warnings) {
  console.log(`- ${warning}`);
}
process.exit(1);
