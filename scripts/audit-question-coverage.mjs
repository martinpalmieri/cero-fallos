#!/usr/bin/env node
/**
 * Coverage audit for generated/public question data.
 * Excludes reference_only. "Usable" = draft | reviewed | published.
 */
import { findSimilarQuestions, normalizeText, readGeneratedBatches, readJson } from "./question-dataset.mjs";

const TARGET_PER_TOPIC = 25;
const USABLE = new Set(["draft", "reviewed", "published"]);
const PUBLIC = new Set(["draft", "published"]);
const topics = readJson("topics.json");
const topicIds = topics.map((topic) => topic.id);

const batches = readGeneratedBatches();
const allGenerated = batches.flatMap(({ questions }) => questions);

const usable = allGenerated.filter((q) => USABLE.has(q.status));

function countBy(field, list) {
  const out = {};
  for (const q of list) {
    const key = q[field] ?? "(missing)";
    out[key] = (out[key] ?? 0) + 1;
  }
  return out;
}

const byTopic = countBy("topic", usable);
const bySubtopic = countBy("subtopic", usable);
const byDifficulty = countBy("difficulty", usable);
const bySourceType = countBy("sourceType", usable);
const byStatus = countBy("status", usable);

const idSet = new Set();
const duplicateIds = [];
for (const q of allGenerated) {
  if (idSet.has(q.id)) duplicateIds.push(q.id);
  else idSet.add(q.id);
}

const normalizedQuestions = new Map();
const duplicateTexts = [];
for (const q of usable) {
  const norm = normalizeText(q.question);
  if (normalizedQuestions.has(norm)) {
    duplicateTexts.push({ id: q.id, other: normalizedQuestions.get(norm) });
  } else {
    normalizedQuestions.set(norm, q.id);
  }
}

const similarPairs = [...findSimilarQuestions(usable)];

const belowTarget = topicIds
  .map((id) => ({ topic: id, count: byTopic[id] ?? 0, gap: Math.max(0, TARGET_PER_TOPIC - (byTopic[id] ?? 0)) }))
  .filter((t) => t.count < TARGET_PER_TOPIC)
  .sort((a, b) => a.count - b.count);

console.log("Question coverage audit");
console.log("=======================");
console.log(`Date: ${new Date().toISOString().slice(0, 10)}`);
console.log(`Target per topic: ${TARGET_PER_TOPIC} usable questions`);
for (const { file, questions } of batches) {
  const name = file.replace("questions.generated.", "").replace(".json", "");
  console.log(`  ${name}: ${questions.length}`);
}
console.log(`Total generated (all statuses): ${allGenerated.length}`);
console.log(`Total usable (draft/reviewed/published): ${usable.length}`);
console.log(`Public-eligible source questions by status (draft/published): ${allGenerated.filter((q) => PUBLIC.has(q.status)).length}`);
console.log("");

console.log("By topic:");
for (const id of topicIds) {
  const c = byTopic[id] ?? 0;
  const flag = c < TARGET_PER_TOPIC ? " ← below target" : "";
  console.log(`  ${id}: ${c}${flag}`);
}
console.log("");

console.log("By difficulty:");
for (const [k, v] of Object.entries(byDifficulty).sort()) console.log(`  ${k}: ${v}`);
console.log("");

console.log("By sourceType:");
for (const [k, v] of Object.entries(bySourceType).sort()) console.log(`  ${k}: ${v}`);
console.log("");

console.log("By status (generated only):");
for (const [k, v] of Object.entries(byStatus).sort()) console.log(`  ${k}: ${v}`);
console.log("");

console.log("Subtopic counts (top 30 by volume):");
const subEntries = Object.entries(bySubtopic).sort((a, b) => b[1] - a[1]).slice(0, 30);
for (const [k, v] of subEntries) console.log(`  ${k}: ${v}`);
console.log("");

console.log("Duplicate ID check:");
if (duplicateIds.length === 0) console.log("  None");
else duplicateIds.forEach((id) => console.log(`  DUPLICATE: ${id}`));
console.log("");

console.log("Duplicate question text:");
if (duplicateTexts.length === 0) console.log("  None");
else duplicateTexts.forEach(({ id, other }) => console.log(`  ${id} ≈ ${other}`));
console.log("");

console.log("Similar question text (≥85% word overlap):");
if (similarPairs.length === 0) console.log("  None");
else similarPairs.slice(0, 20).forEach(({ a, b, overlap }) => console.log(`  ${a} vs ${b} (${overlap}%)`));
if (similarPairs.length > 20) console.log(`  ... and ${similarPairs.length - 20} more`);
console.log("");

console.log("Topics below target:");
if (belowTarget.length === 0) console.log("  All topics meet target.");
else {
  for (const t of belowTarget) {
    console.log(`  ${t.topic}: ${t.count} (need ${t.gap} more)`);
  }
  const totalGap = belowTarget.reduce((s, t) => s + t.gap, 0);
  console.log(`  Total gap to reach ${TARGET_PER_TOPIC} per topic: ${totalGap}`);
}

process.exit(duplicateIds.length > 0 ? 1 : 0);
