#!/usr/bin/env node
import { readDataset, validateCombinedSeed, validateDataset } from "./question-dataset.mjs";

try {
  const dataset = readDataset();
  const errors = [...validateDataset(dataset), ...validateCombinedSeed(dataset.seed)];

  console.log("Question validation");
  for (const { file, questions } of dataset.batches) console.log(`  ${file}: ${questions.length}`);
  console.log(`Generated: ${dataset.seed.generatedQuestions.length}`);
  console.log(`Reference: ${dataset.seed.referenceQuestions.length}`);
  console.log(`Game: ${dataset.gameQuestions.length}`);

  if (errors.length) {
    console.error(`FAILED: ${errors.length} error(s)\n- ${errors.join("\n- ")}`);
    process.exitCode = 1;
  } else {
    console.log("PASSED: question structure, IDs, answer keys and combined seed match");
  }
} catch (error) {
  console.error(`Question validation failed: ${error.message}`);
  process.exitCode = 1;
}
