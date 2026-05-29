#!/usr/bin/env node
/**
 * Structural validation for DGT question dataset.
 * Exit 1 on critical errors.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dgt = join(__dirname, "..", "data", "dgt");

const TOPIC_IDS = new Set([
  "definiciones",
  "documentacion",
  "estado-conductor",
  "obligaciones",
  "seguridad",
  "vehiculo",
  "luces",
  "senales",
  "via",
  "velocidad-distancias",
  "maniobras",
  "prioridad",
  "personas-cargas",
  "conduccion-segura",
  "mecanica",
  "accidentes",
  "conduccion-preventiva",
  "puntos-sanciones",
  "movilidad-personal",
  "medio-ambiente",
]);

const GENERATED_STATUSES = new Set(["draft", "reviewed", "published"]);
const ANSWER_IDS = new Set(["A", "B", "C"]);
const DIFFICULTIES = new Set(["easy", "medium", "hard"]);
const SOURCE_TYPES = new Set(["law", "manual", "dgt_public", "public_reference", "own_generated"]);
const FORBIDDEN_SOURCE_TITLES = [/practicatest/i, /drivenyou/i, /todotest/i, /aeol/i, /pons\s*go/i];

function readJson(name) {
  return JSON.parse(readFileSync(join(dgt, name), "utf8"));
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

function validateQuestion(raw, context) {
  const errors = [];
  if (!raw || typeof raw !== "object") return ["not an object"];

  const q = raw;
  for (const key of [
    "id",
    "license",
    "status",
    "topic",
    "question",
    "answers",
    "correctAnswerId",
    "explanation",
    "difficulty",
    "tags",
    "sourceType",
    "createdAt",
    "updatedAt",
  ]) {
    if (q[key] === undefined || q[key] === null) errors.push(`${context}: missing ${key}`);
  }
  if (q.license !== "B") errors.push(`${context}: license must be B`);
  if (!GENERATED_STATUSES.has(q.status)) errors.push(`${context}: invalid status ${q.status}`);
  if (q.status === "reference_only") errors.push(`${context}: reference_only in generated batch`);
  if (!TOPIC_IDS.has(q.topic)) errors.push(`${context}: invalid topic ${q.topic}`);
  if (!DIFFICULTIES.has(q.difficulty)) errors.push(`${context}: invalid difficulty`);
  if (!SOURCE_TYPES.has(q.sourceType)) errors.push(`${context}: invalid sourceType`);
  if (!ANSWER_IDS.has(q.correctAnswerId)) errors.push(`${context}: invalid correctAnswerId`);
  if (!Array.isArray(q.answers) || q.answers.length !== 3) errors.push(`${context}: answers must have length 3`);
  if (!Array.isArray(q.tags)) errors.push(`${context}: tags must be array`);
  if (typeof q.question !== "string" || !q.question.trim()) errors.push(`${context}: empty question`);
  if (typeof q.explanation !== "string" || !q.explanation.trim()) errors.push(`${context}: empty explanation`);
  if (Array.isArray(q.answers)) {
    for (const a of q.answers) {
      if (!a || !ANSWER_IDS.has(a.id) || typeof a.text !== "string" || !a.text.trim()) {
        errors.push(`${context}: invalid answer entry`);
      }
    }
    const texts = q.answers.map((a) => a.text.trim().toLowerCase());
    if (new Set(texts).size !== texts.length) errors.push(`${context}: duplicate answer texts`);
    const hasCorrect = q.answers.some((a) => a.id === q.correctAnswerId);
    if (!hasCorrect) errors.push(`${context}: correctAnswerId not in answers`);
  }
  const title = q.source?.title;
  if (typeof title === "string" && FORBIDDEN_SOURCE_TITLES.some((re) => re.test(title))) {
    errors.push(`${context}: forbidden source title`);
  }
  if (typeof q.explanation === "string" && q.explanation.trim().length < 40) {
    errors.push(`${context}: explanation too short`);
  }
  return errors;
}

const errors = [];
const batchFiles = [
  "questions.generated.batch-001.json",
  "questions.generated.batch-002.json",
  "questions.generated.batch-003.json",
  "questions.generated.batch-004.json",
  "questions.generated.batch-005.json",
];

const allGenerated = [];
const globalIds = new Set();
const globalTexts = new Map();

for (const file of batchFiles) {
  const path = join(dgt, file);
  if (!existsSync(path)) {
    if (file.includes("batch-004") || file.includes("batch-005")) errors.push(`Missing required file: ${file}`);
    continue;
  }
  const batch = readJson(file);
  for (const q of batch) {
    allGenerated.push(q);
    const ctx = `${file} ${q.id ?? "?"}`;
    errors.push(...validateQuestion(q, ctx));
    if (q.id) {
      if (globalIds.has(q.id)) errors.push(`Duplicate ID: ${q.id}`);
      globalIds.add(q.id);
    }
    if (q.question) {
      const norm = normalizeText(q.question);
      if (globalTexts.has(norm)) errors.push(`Duplicate question text: ${q.id} and ${globalTexts.get(norm)}`);
      else globalTexts.set(norm, q.id);
    }
  }
}

const combined = readJson("combined.seed.json");
const combinedGenerated = combined.generatedQuestions ?? [];
const expectedIds = new Set(allGenerated.map((q) => q.id));

if (combinedGenerated.length !== allGenerated.length) {
  errors.push(
    `combined.seed.json generatedQuestions count ${combinedGenerated.length} !== batch sum ${allGenerated.length}`,
  );
}

const combinedIds = new Set();
for (const q of combinedGenerated) {
  errors.push(...validateQuestion(q, `combined ${q.id ?? "?"}`));
  if (combinedIds.has(q.id)) errors.push(`combined duplicate ID: ${q.id}`);
  combinedIds.add(q.id);
  if (!expectedIds.has(q.id)) errors.push(`combined question ${q.id} not in batch files`);
}

for (const id of expectedIds) {
  if (!combinedIds.has(id)) errors.push(`Batch question ${id} missing from combined.seed.json`);
}

const batch004Path = join(dgt, "questions.generated.batch-004.json");
if (existsSync(batch004Path)) {
  const batch004 = readJson("questions.generated.batch-004.json");
  if (batch004.length < 120 || batch004.length > 180) {
    errors.push(`batch-004 size ${batch004.length} outside required 120–180 range`);
  }
}

const batch005Path = join(dgt, "questions.generated.batch-005.json");
if (existsSync(batch005Path)) {
  const batch005 = readJson("questions.generated.batch-005.json");
  if (batch005.length < 28 || batch005.length > 60) {
    errors.push(`batch-005 size ${batch005.length} outside required 28–60 range`);
  }
}

console.log("Question validation");
console.log("===================");
console.log(`Generated questions: ${allGenerated.length}`);
console.log(`Combined generatedQuestions: ${combinedGenerated.length}`);
console.log(`Unique IDs: ${globalIds.size}`);
console.log("");

if (errors.length) {
  console.log(`FAILED: ${errors.length} error(s)`);
  for (const e of errors.slice(0, 50)) console.log(`- ${e}`);
  if (errors.length > 50) console.log(`- ... and ${errors.length - 50} more`);
  process.exit(1);
}

console.log("PASSED");
process.exit(0);
