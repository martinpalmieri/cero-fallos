#!/usr/bin/env node
/**
 * Rebuild data/dgt/combined.seed.json from reference + generated batches.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dgt = join(__dirname, "..", "data", "dgt");

function readJson(name) {
  return JSON.parse(readFileSync(join(dgt, name), "utf8"));
}

const batch001 = readJson("questions.generated.batch-001.json");
const batch002 = readJson("questions.generated.batch-002.json");
const batch003 = readJson("questions.generated.batch-003.json");
const batch004 = readJson("questions.generated.batch-004.json");
const batch005 = readJson("questions.generated.batch-005.json");
const reference = readJson("questions.reference.seed.json");
const topics = readJson("topics.json");
const examConfig = readJson("exam.config.json");

const combined = {
  topics,
  referenceQuestions: reference,
  generatedQuestions: [...batch001, ...batch002, ...batch003, ...batch004, ...batch005],
  examConfig,
};

writeFileSync(join(dgt, "combined.seed.json"), `${JSON.stringify(combined, null, 2)}\n`, "utf8");
console.log(
  `combined.seed.json rebuilt: ${combined.generatedQuestions.length} generated (${batch001.length}+${batch002.length}+${batch003.length}+${batch004.length}+${batch005.length}), ${reference.length} reference`,
);
