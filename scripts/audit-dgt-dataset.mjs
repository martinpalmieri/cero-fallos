#!/usr/bin/env node
/**
 * Dataset QA for data/dgt — validates structure, IDs, and quality heuristics.
 * Exit 1 on critical errors; exit 0 if only warnings.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dgt = join(root, "data", "dgt");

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

const STATUSES = new Set(["draft", "reviewed", "published", "archived", "reference_only"]);
const ANSWER_IDS = new Set(["A", "B", "C"]);
const DIFFICULTIES = new Set(["easy", "medium", "hard"]);
const SOURCE_TYPES = new Set(["law", "manual", "dgt_public", "public_reference", "own_generated"]);
const FORBIDDEN_SOURCE_TITLES = [/practicatest/i, /drivenyou/i, /todotest/i, /aeol/i, /pons\s*go/i];

function validateQuestion(raw) {
  const errors = [];
  if (!raw || typeof raw !== "object") {
    return { ok: false, errors: ["not an object"] };
  }
  const q = raw;
  const req = [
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
  ];
  for (const key of req) {
    if (q[key] === undefined || q[key] === null) errors.push(`missing ${key}`);
  }
  if (q.license !== "B") errors.push("license must be B");
  if (!STATUSES.has(q.status)) errors.push(`invalid status ${q.status}`);
  if (!TOPIC_IDS.has(q.topic)) errors.push(`invalid topic ${q.topic}`);
  if (!DIFFICULTIES.has(q.difficulty)) errors.push(`invalid difficulty ${q.difficulty}`);
  if (!SOURCE_TYPES.has(q.sourceType)) errors.push(`invalid sourceType ${q.sourceType}`);
  if (!ANSWER_IDS.has(q.correctAnswerId)) errors.push(`invalid correctAnswerId ${q.correctAnswerId}`);
  if (!Array.isArray(q.answers) || q.answers.length !== 3) errors.push("answers must have length 3");
  if (!Array.isArray(q.tags)) errors.push("tags must be array");
  if (typeof q.question !== "string" || !q.question.trim()) errors.push("question empty");
  if (typeof q.explanation !== "string") errors.push("explanation missing");
  if (Array.isArray(q.answers)) {
    for (const a of q.answers) {
      if (!a || !ANSWER_IDS.has(a.id) || typeof a.text !== "string" || !a.text.trim()) {
        errors.push("invalid answer entry");
      }
    }
  }
  const title = q.source?.title;
  if (typeof title === "string" && FORBIDDEN_SOURCE_TITLES.some((re) => re.test(title))) {
    errors.push(`forbidden third-party source title: ${title}`);
  }
  if (errors.length) return { ok: false, errors };
  return { ok: true, data: q };
}

function readJson(relPath) {
  return JSON.parse(readFileSync(join(dgt, relPath), "utf8"));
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

const errors = [];
const warnings = [];

function err(msg) {
  errors.push(msg);
}
function warn(msg) {
  warnings.push(msg);
}

const topics = readJson("topics.json");
const topicIdSet = new Set(topics.map((t) => t.id));
const reference = readJson("questions.reference.seed.json");
const batch001 = readJson("questions.generated.batch-001.json");
const batch002 = readJson("questions.generated.batch-002.json");
let batch003 = [];
try {
  batch003 = readJson("questions.generated.batch-003.json");
} catch {
  batch003 = [];
}
let batch004 = [];
try {
  batch004 = readJson("questions.generated.batch-004.json");
} catch {
  batch004 = [];
}
let batch005 = [];
try {
  batch005 = readJson("questions.generated.batch-005.json");
} catch {
  batch005 = [];
}
const combined = readJson("combined.seed.json");

const referenceIds = new Set(reference.map((q) => q.id));
const generatedBatches = [
  { name: "batch-001", questions: batch001 },
  { name: "batch-002", questions: batch002 },
  { name: "batch-003", questions: batch003 },
  { name: "batch-004", questions: batch004 },
  { name: "batch-005", questions: batch005 },
];

const allGenerated = [...batch001, ...batch002, ...batch003, ...batch004, ...batch005];
const generatedIdSet = new Set();

for (const { name, questions } of generatedBatches) {
  for (const raw of questions) {
    const parsed = validateQuestion(raw);
    if (!parsed.ok) {
      err(`${name}: schema invalid for id ${raw?.id ?? "(unknown)"}: ${parsed.errors.join("; ")}`);
      continue;
    }
    const q = parsed.data;
    if (generatedIdSet.has(q.id)) {
      err(`Duplicate generated ID: ${q.id}`);
    }
    generatedIdSet.add(q.id);
    if (referenceIds.has(q.id)) {
      err(`Generated ID collides with reference: ${q.id}`);
    }
    if (q.status === "reference_only") {
      err(`${name}: generated question ${q.id} has status reference_only`);
    }
    if (!["draft", "reviewed", "published"].includes(q.status)) {
      err(`${name}: ${q.id} has invalid generated status ${q.status}`);
    }
    if (!topicIdSet.has(q.topic)) {
      err(`${name}: ${q.id} references unknown topic ${q.topic}`);
    }
    const correctCount = q.answers.filter((a) => a.id === q.correctAnswerId).length;
    if (correctCount !== 1) {
      err(`${name}: ${q.id} must have exactly one matching correct answer`);
    }
    const answerTexts = q.answers.map((a) => a.text.trim().toLowerCase());
    if (new Set(answerTexts).size !== answerTexts.length) {
      warn(`${name}: ${q.id} has repeated answer option text`);
    }
    if (q.explanation.trim().length < 40) {
      err(`${name}: ${q.id} explanation too short`);
    }
    if (q.explanation.trim().length < 120) {
      warn(`${name}: ${q.id} explanation shorter than 120 characters`);
    }
    if (q.question.trim().length < 25) {
      warn(`${name}: ${q.id} question text very short`);
    }
    if (q.imageUrl) {
      warn(`${name}: ${q.id} has imageUrl (unexpected in generated batch)`);
    }
  }
}

for (const raw of reference) {
  const parsed = validateQuestion(raw);
  if (!parsed.ok) {
    err(`reference: schema invalid for id ${raw?.id ?? "(unknown)"}: ${parsed.errors.join("; ")}`);
    continue;
  }
  if (parsed.data.status !== "reference_only") {
    err(`Reference question ${parsed.data.id} must have status reference_only`);
  }
}

const combinedGenerated = combined.generatedQuestions ?? [];
const expectedCount =
  batch001.length + batch002.length + batch003.length + batch004.length + batch005.length;
if (combinedGenerated.length !== expectedCount) {
  err(
    `combined.seed.json generatedQuestions count ${combinedGenerated.length} !== batch sum ${expectedCount} (${batch001.length}+${batch002.length}+${batch003.length}+${batch004.length}+${batch005.length})`,
  );
}

const combinedIds = new Set();
for (const raw of combinedGenerated) {
  const parsed = validateQuestion(raw);
  if (!parsed.ok) {
    err(`combined generated: schema invalid for ${raw?.id ?? "(unknown)"}: ${parsed.errors.join("; ")}`);
    continue;
  }
  if (combinedIds.has(parsed.data.id)) {
    err(`combined generated duplicate ID: ${parsed.data.id}`);
  }
  combinedIds.add(parsed.data.id);
  if (parsed.data.status === "reference_only") {
    err(`combined generated includes reference_only: ${parsed.data.id}`);
  }
  if (!generatedIdSet.has(parsed.data.id)) {
    err(`combined generated question ${parsed.data.id} not found in batch files`);
  }
}

for (const id of generatedIdSet) {
  if (!combinedIds.has(id)) {
    err(`Batch question ${id} missing from combined.seed.json generatedQuestions`);
  }
}

const normalizedQuestions = new Map();
for (const q of allGenerated) {
  const norm = normalizeText(q.question);
  if (normalizedQuestions.has(norm)) {
    err(`Near-duplicate question text: ${q.id} and ${normalizedQuestions.get(norm)}`);
  } else {
    normalizedQuestions.set(norm, q.id);
  }
}

for (let i = 0; i < allGenerated.length; i++) {
  for (let j = i + 1; j < allGenerated.length; j++) {
    const overlap = wordOverlap(allGenerated[i].question, allGenerated[j].question);
    if (overlap >= 0.85) {
      warnings.push(
        `High word overlap (${Math.round(overlap * 100)}%): ${allGenerated[i].id} vs ${allGenerated[j].id}`,
      );
    }
  }
}

const statusCounts = { draft: 0, reviewed: 0, published: 0, reference_only: 0, archived: 0 };
for (const q of [...reference, ...allGenerated]) {
  statusCounts[q.status] = (statusCounts[q.status] ?? 0) + 1;
}

const topicDist = {};
for (const q of allGenerated) {
  topicDist[q.topic] = (topicDist[q.topic] ?? 0) + 1;
}

console.log("Dataset audit");
console.log("-------------");
console.log(`Topics: ${topics.length}`);
console.log(`Reference questions: ${reference.length}`);
console.log(`Generated batch-001: ${batch001.length}`);
console.log(`Generated batch-002: ${batch002.length}`);
console.log(`Generated batch-003: ${batch003.length}`);
console.log(`Generated batch-004: ${batch004.length}`);
console.log(`Generated batch-005: ${batch005.length}`);
console.log(`Combined generatedQuestions: ${combinedGenerated.length}`);
console.log("");
console.log("Status counts:");
for (const [k, v] of Object.entries(statusCounts)) {
  if (v > 0) console.log(`${k}: ${v}`);
}
console.log("");
console.log("Topic distribution (generated):");
for (const [k, v] of Object.entries(topicDist).sort((a, b) => b[1] - a[1])) {
  console.log(`${k}: ${v}`);
}

if (batch003.length > 0 && (batch003.length < 120 || batch003.length > 180)) {
  warn(`batch-003 size ${batch003.length} outside recommended 120–180 range`);
}
if (batch004.length > 0 && (batch004.length < 120 || batch004.length > 180)) {
  warn(`batch-004 size ${batch004.length} outside recommended 120–180 range`);
}
if (batch005.length > 0 && (batch005.length < 28 || batch005.length > 60)) {
  warn(`batch-005 size ${batch005.length} outside recommended 28–60 range`);
}

console.log("");
if (errors.length) {
  console.log("Errors:");
  for (const e of errors) console.log(`- ${e}`);
}
if (warnings.length) {
  console.log("Warnings:");
  for (const w of warnings) console.log(`- ${w}`);
}

if (errors.length) {
  console.log(`\nFAILED: ${errors.length} error(s)`);
  process.exit(1);
}
console.log(`\nPASSED${warnings.length ? ` with ${warnings.length} warning(s)` : ""}`);
process.exit(0);
