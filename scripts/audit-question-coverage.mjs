#!/usr/bin/env node
/**
 * Coverage audit for generated/public question data.
 * Excludes reference_only. "Usable" = draft | reviewed | published.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dgt = join(__dirname, "..", "data", "dgt");
const TARGET_PER_TOPIC = 25;

const USABLE = new Set(["draft", "reviewed", "published"]);

function readJson(name) {
  const path = join(dgt, name);
  if (!existsSync(path)) return [];
  return JSON.parse(readFileSync(path, "utf8"));
}

function normalizeText(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function wordOverlap(a, b) {
  const wa = new Set(normalizeText(a).split(" ").filter((w) => w.length > 3));
  const wb = new Set(normalizeText(b).split(" ").filter((w) => w.length > 3));
  if (wa.size === 0 || wb.size === 0) return 0;
  let shared = 0;
  for (const w of wa) {
    if (wb.has(w)) shared++;
  }
  return shared / Math.min(wa.size, wb.size);
}

const topics = readJson("topics.json");
const topicIds = topics.map((t) => t.id);

const batchFiles = [
  "questions.generated.batch-001.json",
  "questions.generated.batch-002.json",
  "questions.generated.batch-003.json",
  "questions.generated.batch-004.json",
  "questions.generated.batch-005.json",
];

const allGenerated = [];
for (const file of batchFiles) {
  allGenerated.push(...readJson(file));
}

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

const similarPairs = [];
for (let i = 0; i < usable.length; i++) {
  for (let j = i + 1; j < usable.length; j++) {
    const overlap = wordOverlap(usable[i].question, usable[j].question);
    if (overlap >= 0.85) {
      similarPairs.push({
        a: usable[i].id,
        b: usable[j].id,
        overlap: Math.round(overlap * 100),
      });
    }
  }
}

const belowTarget = topicIds
  .map((id) => ({ topic: id, count: byTopic[id] ?? 0, gap: Math.max(0, TARGET_PER_TOPIC - (byTopic[id] ?? 0)) }))
  .filter((t) => t.count < TARGET_PER_TOPIC)
  .sort((a, b) => a.count - b.count);

console.log("Question coverage audit");
console.log("=======================");
console.log(`Date: ${new Date().toISOString().slice(0, 10)}`);
console.log(`Target per topic: ${TARGET_PER_TOPIC} usable questions`);
console.log(`Total generated (all statuses): ${allGenerated.length}`);
console.log(`Total usable (draft/reviewed/published): ${usable.length}`);
console.log(`reference_only excluded from usable counts`);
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
