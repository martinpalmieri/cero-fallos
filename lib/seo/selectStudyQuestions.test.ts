import assert from "node:assert/strict";
import test from "node:test";
import type { Question } from "../questions/schema.ts";
import { selectStudyQuestions } from "./selectStudyQuestions.ts";

function question(id: string, topic: string, text: string): Question {
  return {
    id,
    license: "B",
    status: "published",
    topic: topic as Question["topic"],
    question: text,
    answers: [
      { id: "A", text: "a" },
      { id: "B", text: "b" },
      { id: "C", text: "c" },
    ],
    correctAnswerId: "A",
    explanation: text,
    difficulty: "easy",
    tags: [],
    sourceType: "own_generated",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

test("picks a stable id order and prefers a specific match when there are enough", () => {
  const questions = [
    question("b", "luces", "posición"),
    question("a", "luces", "luces de cruce de noche"),
    question("c", "prioridad", "glorieta"),
    question("d", "luces", "cruce en túnel"),
    question("e", "luces", "cruce con lluvia"),
  ];

  const selected = selectStudyQuestions(questions, {
    topicId: "luces",
    count: 2,
    minMatched: 3,
    match: (item) => /cruce/i.test(item.question),
  });

  assert.deepEqual(
    selected.map((item) => item.id),
    ["a", "d"],
  );
});

test("falls back to the topic when the specific match is too small", () => {
  const questions = [
    question("b", "luces", "posición"),
    question("a", "luces", "cruce"),
  ];

  const selected = selectStudyQuestions(questions, {
    topicId: "luces",
    count: 5,
    minMatched: 3,
    match: (item) => /cruce/i.test(item.question),
  });

  assert.deepEqual(
    selected.map((item) => item.id),
    ["a", "b"],
  );
});

test("summary mini-test keeps one question per block and replaces a retired pick from the same topic", async () => {
  const { selectSummaryMiniTestQuestions } = await import("./selectStudyQuestions.ts");
  const questions = [
    question("luces-b", "luces", "b"),
    question("luces-a", "luces", "a"),
    question("senales-a", "senales", "a"),
    question("prioridad-a", "prioridad", "a"),
  ];

  const selected = selectSummaryMiniTestQuestions(questions, [
    { topicId: "senales", miniTestQuestionId: "senales-a" },
    { topicId: "luces", miniTestQuestionId: "retired-id" },
    { topicId: "prioridad", miniTestQuestionId: "luces-b" },
    { topicId: "documentacion", miniTestQuestionId: "missing" },
  ]);

  assert.deepEqual(
    selected.map((q) => q.id),
    ["senales-a", "luces-a", "prioridad-a"],
  );
});
