#!/usr/bin/env node
/**
 * Rebuild the runtime seed from approved batch files in data/dgt.
 */
import { renameSync, rmSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { dgtDirectory, readDataset, validateDataset } from "./question-dataset.mjs";

try {
  const dataset = readDataset();
  const errors = validateDataset(dataset);
  if (errors.length) throw new Error(`\n- ${errors.join("\n- ")}`);

  const { seed, batches } = dataset;
  const temporaryPath = join(dgtDirectory, `.combined.seed.${randomUUID()}.tmp`);
  try {
    writeFileSync(temporaryPath, `${JSON.stringify(seed, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
    renameSync(temporaryPath, join(dgtDirectory, "combined.seed.json"));
  } finally {
    rmSync(temporaryPath, { force: true });
  }
  console.log(
    `combined.seed.json rebuilt: ${seed.generatedQuestions.length} generated (${batches.map(({ questions }) => questions.length).join("+")}), ${seed.referenceQuestions.length} reference`,
  );
} catch (error) {
  console.error(`Combined seed rebuild failed: ${error.message}`);
  process.exitCode = 1;
}
