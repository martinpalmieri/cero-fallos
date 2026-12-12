import assert from "node:assert/strict";
import { test } from "node:test";
import { answerLabelAt, createExamQuestions, formatAttemptAnswer, orderAttemptAnswers } from "./createExam.ts";
import type { Question } from "./schema.ts";

function question(id: string): Question {
  return {
    id, license: "B", status: "draft", topic: "via", question: "Pregunta",
    answers: [{ id: "A", text: "Uno" }, { id: "B", text: "Dos" }, { id: "C", text: "Tres" }],
    correctAnswerId: "B", explanation: "", difficulty: "easy", tags: [],
    sourceType: "own_generated", createdAt: "", updatedAt: "",
  };
}

test("attempt and replay use the same positions, original IDs and review labels", () => {
  const pool = Array.from({ length: 12 }, (_, index) => question(`item-${index}`));
  const attempt = createExamQuestions(pool, { count: 10, seed: "repeatable-exam" });
  const firstView = orderAttemptAnswers(attempt);
  const review = orderAttemptAnswers(attempt.map((item) => pool.find((entry) => entry.id === item.id)!));

  assert.deepEqual(orderAttemptAnswers(createExamQuestions(pool, { count: 10, seed: "repeatable-exam" })), firstView);
  assert.deepEqual(review, firstView);
  assert.deepEqual(orderAttemptAnswers(firstView), firstView);
  assert.deepEqual(pool[0].answers.map((answer) => answer.id), ["A", "B", "C"]);

  for (const [index, item] of firstView.entries()) {
    assert.equal(item.correctAnswerId, "B");
    const correctPosition = item.answers.findIndex((answer) => answer.id === "B");
    assert.equal(formatAttemptAnswer(review[index], "B"), `${answerLabelAt(correctPosition)}. Dos`);
    assert.equal(formatAttemptAnswer(item, undefined), "Sin responder");
  }
});

test("each displayed position can contain the same underlying correct answer", () => {
  const positions = new Set<number>();
  for (let attempt = 0; attempt < 120; attempt++) {
    const [item] = orderAttemptAnswers([question("fixed")], `attempt-${attempt}`);
    positions.add(item.answers.findIndex((answer) => answer.id === item.correctAnswerId));
  }
  assert.deepEqual([...positions].sort(), [0, 1, 2]);
});
