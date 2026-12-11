#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { batch004Entries } from "./batch-004-data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "data", "dgt", "questions.generated.batch-004.json");

const SOURCE = {
  title: "Manual del Permiso B en Lectura Fácil - DGT / ETRASA",
  note: "Usado como fuente pedagógica. Pregunta redactada con texto propio; no copia literal del manual.",
};

function buildQuestion(entry) {
  const [topic, subtopic, num, difficulty, tags, question, answers, correct, explanation] = entry;
  return {
    id: `own-batch-004-${topic}-${String(num).padStart(3, "0")}`,
    license: "B",
    status: "draft",
    topic,
    subtopic,
    question,
    answers: [
      { id: "A", text: answers[0] },
      { id: "B", text: answers[1] },
      { id: "C", text: answers[2] },
    ],
    correctAnswerId: correct,
    explanation,
    difficulty,
    tags: [...new Set([...tags, topic])],
    sourceType: "manual",
    source: SOURCE,
    createdAt: "2026-05-29T00:00:00.000Z",
    updatedAt: "2026-05-29T00:00:00.000Z",
  };
}

const questions = batch004Entries.map(buildQuestion);

const ids = new Set();
for (const q of questions) {
  if (ids.has(q.id)) throw new Error(`Duplicate ID: ${q.id}`);
  ids.add(q.id);
}

if (questions.length < 120 || questions.length > 180) {
  throw new Error(`Batch size ${questions.length} outside 120–180 range`);
}

// Historical snapshot. Refuse to overwrite the reviewed source batch.
writeFileSync(outPath, `${JSON.stringify(questions, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
console.log(`Wrote ${questions.length} questions to ${outPath}`);
