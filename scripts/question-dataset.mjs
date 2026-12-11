import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { gameQuestionSchema } from "../lib/game/types.ts";
import { questionSchema } from "../lib/questions/schema.ts";

export const dgtDirectory = fileURLToPath(new URL("../data/dgt/", import.meta.url));

const generatedBatchName = /^questions\.generated\.(batch-(?:\d{3}|[1-9]\d{3,}))\.json$/;
const forbiddenSource = /practicatest|drivenyou|todotest|aeol|pons\s*go/i;

export function readJson(file) {
  try {
    return JSON.parse(readFileSync(join(dgtDirectory, file), "utf8"));
  } catch (error) {
    throw new Error(`${file}: ${error.message}`, { cause: error });
  }
}

function readArray(file) {
  const values = readJson(file);
  if (!Array.isArray(values)) throw new Error(`${file}: expected an array`);
  return values;
}

export function readGeneratedBatches() {
  const files = readdirSync(dgtDirectory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && generatedBatchName.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

  if (files.length === 0) throw new Error("No generated batches found in data/dgt");

  return files.map((file) => {
    const questions = readArray(file);
    if (questions.length === 0) throw new Error(`${file}: generated batch is empty`);
    return { file, questions };
  });
}

export function readDataset() {
  const batches = readGeneratedBatches();
  const seed = {
    topics: readArray("topics.json"),
    referenceQuestions: readArray("questions.reference.seed.json"),
    generatedQuestions: batches.flatMap(({ questions }) => questions),
    examConfig: readJson("exam.config.json"),
  };
  return { batches, seed, gameQuestions: readArray("questions.game.batch-001.json") };
}

export function normalizeText(text) {
  return text.toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function* findSimilarQuestions(questions) {
  const stems = questions.map((question) => ({
    id: question.id,
    words: new Set(normalizeText(question.question).split(" ").filter((word) => word.length > 3)),
  }));
  for (const [i, first] of stems.entries()) {
    if (first.words.size === 0) continue;
    for (let j = i + 1; j < stems.length; j++) {
      const second = stems[j];
      if (second.words.size === 0) continue;
      let shared = 0;
      for (const word of first.words) {
        if (second.words.has(word)) shared++;
      }
      const overlap = shared / Math.min(first.words.size, second.words.size);
      if (overlap >= 0.85) yield { a: first.id, b: second.id, overlap: Math.round(overlap * 100) };
    }
  }
}

export function validateDataset({ seed, batches, gameQuestions }) {
  const errors = [];
  const topicIds = new Set(seed.topics.map((topic) => topic.id));
  const questionIds = new Map();
  const stems = new Map();

  function checkQuestionId(id, context) {
    if (questionIds.has(id)) errors.push(`Duplicate question ID ${id}: ${questionIds.get(id)} and ${context}`);
    questionIds.set(id, context);
    if (!id.trim()) errors.push(`${context}: question ID is blank`);
  }

  function checkQuestion(raw, file, index, allowedStatuses) {
    const context = `${file} [${index + 1}] ${raw?.id ?? ""}`.trimEnd();
    const result = questionSchema.safeParse(raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${context}: ${issue.path.join(".") || "question"}: ${issue.message}`);
      }
      return;
    }

    const q = result.data;
    const isReference = q.status === "reference_only";
    checkQuestionId(q.id, context);
    if (!allowedStatuses.includes(q.status)) errors.push(`${context}: invalid status ${q.status}`);
    if (!topicIds.has(q.topic)) errors.push(`${context}: unknown topic ${q.topic}`);
    if (!q.question.trim()) errors.push(`${context}: question is blank`);
    if (forbiddenSource.test(q.source?.title ?? "")) errors.push(`${context}: forbidden source title`);

    const answerIds = q.answers.map((answer) => answer.id);
    if (new Set(answerIds).size !== answerIds.length) errors.push(`${context}: Duplicate answer ID`);
    if (answerIds.filter((id) => id === q.correctAnswerId).length !== 1) {
      errors.push(`${context}: must have exactly one matching correct answer`);
    }
    const answerTexts = q.answers.map((answer) => answer.text.trim().toLowerCase());
    if (answerTexts.includes("")) errors.push(`${context}: answer text is blank`);
    if (new Set(answerTexts).size !== answerTexts.length) errors.push(`${context}: duplicate answer text`);

    if (!isReference) {
      if (q.explanation.trim().length < 40) errors.push(`${context}: explanation too short`);
      const stem = normalizeText(q.question);
      if (stems.has(stem)) errors.push(`${context}: duplicate question text with ${stems.get(stem)}`);
      stems.set(stem, q.id);
    }
  }

  seed.referenceQuestions.forEach((question, index) =>
    checkQuestion(question, "questions.reference.seed.json", index, ["reference_only"]));
  for (const { file, questions } of batches) {
    questions.forEach((question, index) =>
      checkQuestion(question, file, index, ["draft", "reviewed", "published"]));
  }
  for (const [index, raw] of gameQuestions.entries()) {
    const context = `questions.game.batch-001.json [${index + 1}] ${raw?.id ?? ""}`.trimEnd();
    const result = gameQuestionSchema.safeParse(raw);
    if (!result.success) {
      for (const issue of result.error.issues) {
        errors.push(`${context}: ${issue.path.join(".") || "question"}: ${issue.message}`);
      }
      continue;
    }
    const q = result.data;
    checkQuestionId(q.id, context);
    if (new Set(q.options.map((option) => option.id)).size !== q.options.length) {
      errors.push(`${context}: Duplicate answer ID`);
    }
  }
  return errors;
}

export function validateCombinedSeed(expected) {
  const actual = readJson("combined.seed.json");
  const errors = [];
  if (!actual || typeof actual !== "object" || Array.isArray(actual)) {
    return ["combined.seed.json: expected an object"];
  }

  for (const key of Object.keys(actual)) {
    if (!Object.hasOwn(expected, key)) errors.push(`combined.seed.json: unexpected field ${key}`);
  }
  for (const [section, values] of Object.entries(expected)) {
    if (isDeepStrictEqual(actual[section], values)) continue;
    const label = `combined.seed.json ${section}`;
    if (Array.isArray(values) && Array.isArray(actual[section])) {
      if (actual[section].length !== values.length) {
        errors.push(`${label}: expected ${values.length} records, found ${actual[section].length}`);
      }
      const firstDifference = values.findIndex((value, index) => !isDeepStrictEqual(value, actual[section][index]));
      if (firstDifference !== -1) {
        errors.push(`${label}: differs from source at record ${firstDifference + 1} (expected ${values[firstDifference]?.id ?? "record"}, found ${actual[section][firstDifference]?.id ?? "none"})`);
      }
    } else {
      errors.push(`${label}: differs from source`);
    }
  }
  return errors;
}
