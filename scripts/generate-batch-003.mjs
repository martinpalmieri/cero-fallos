#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { batch003Entries } from "./batch-003-data.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = join(__dirname, "..", "data", "dgt", "questions.generated.batch-003.json");

const SOURCES = {
  law: {
    title: "Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial",
    note: "Pregunta redactada con texto propio a partir de la normativa.",
  },
  rgc: {
    title: "Reglamento General de Circulación",
    note: "Pregunta redactada con texto propio a partir de la normativa.",
  },
  manual: {
    title: "Manual del Permiso B en Lectura Fácil - DGT / ETRASA",
    note: "Usado como fuente pedagógica. Pregunta redactada de forma propia.",
  },
  own: {
    title: "Manual del Permiso B en Lectura Fácil - DGT / ETRASA",
    note: "Usado como fuente pedagógica. Preguntas redactadas de forma propia.",
  },
};

const SOURCE_TYPES = {
  law: "law",
  rgc: "law",
  manual: "manual",
  own: "own_generated",
};

function buildQuestion(entry) {
  const [topic, subtopic, num, difficulty, srcKey, tags, question, answers, correct, explanation] =
    entry;
  const sourceKey = srcKey in SOURCES ? srcKey : "law";
  return {
    id: `own-batch-003-${topic}-${String(num).padStart(3, "0")}`,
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
    sourceType: SOURCE_TYPES[sourceKey],
    source: SOURCES[sourceKey],
    createdAt: "2026-05-22T00:00:00.000Z",
    updatedAt: "2026-05-22T00:00:00.000Z",
  };
}

const questions = batch003Entries.map(buildQuestion);
// Historical snapshot. Refuse to overwrite the reviewed source batch.
writeFileSync(outPath, `${JSON.stringify(questions, null, 2)}\n`, { encoding: "utf8", flag: "wx" });
console.log(`Wrote ${questions.length} questions to ${outPath}`);
