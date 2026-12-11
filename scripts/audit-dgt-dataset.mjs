#!/usr/bin/env node
/**
 * Dataset QA for data/dgt. Editorial heuristics trigger warnings.
 */
import { findSimilarQuestions, readDataset, validateCombinedSeed, validateDataset } from "./question-dataset.mjs";

try {
  const dataset = readDataset();
  const errors = [...validateDataset(dataset), ...validateCombinedSeed(dataset.seed)];
  if (errors.length) throw new Error(`${errors.length} error(s)\n- ${errors.join("\n- ")}`);

  const { batches, seed, gameQuestions } = dataset;
  const warnings = [];
  const statusCounts = new Map();
  const topicCounts = new Map();

  for (const q of [...seed.referenceQuestions, ...seed.generatedQuestions]) {
    statusCounts.set(q.status, (statusCounts.get(q.status) ?? 0) + 1);
  }
  for (const { file, questions } of batches) {
    for (const q of questions) {
      topicCounts.set(q.topic, (topicCounts.get(q.topic) ?? 0) + 1);
      if (q.explanation.trim().length < 120) warnings.push(`${file}: ${q.id} explanation shorter than 120 characters`);
      if (q.question.trim().length < 25) warnings.push(`${file}: ${q.id} question text very short`);
      if (q.imageUrl) warnings.push(`${file}: ${q.id} has imageUrl (unexpected in generated batch)`);
    }
  }
  for (const { a, b, overlap } of findSimilarQuestions(seed.generatedQuestions)) {
    warnings.push(`High word overlap (${overlap}%): ${a} vs ${b}`);
  }

  console.log("Dataset audit");
  console.log(`Topics: ${seed.topics.length}`);
  console.log(`Reference questions: ${seed.referenceQuestions.length}`);
  console.log(`Game questions: ${gameQuestions.length}`);
  for (const { file, questions } of batches) {
    const name = file.replace("questions.generated.", "").replace(".json", "");
    console.log(`Generated ${name}: ${questions.length}`);
  }
  console.log(`Combined generatedQuestions: ${seed.generatedQuestions.length}`);
  console.log("\nStatus counts:");
  for (const [status, count] of statusCounts) console.log(`${status}: ${count}`);
  console.log("\nTopic distribution (generated):");
  for (const [topic, count] of [...topicCounts].sort((a, b) => b[1] - a[1])) console.log(`${topic}: ${count}`);

  if (warnings.length) console.log(`\nWarnings:\n- ${warnings.join("\n- ")}`);
  console.log(`\nPASSED${warnings.length ? ` with ${warnings.length} warning(s)` : ""}`);
} catch (error) {
  console.error(`Dataset audit failed: ${error.message}`);
  process.exitCode = 1;
}
