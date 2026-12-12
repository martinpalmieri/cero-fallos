import assert from "node:assert/strict";
import { test } from "node:test";
import type { QuestionProgressMap } from "./localProgress";
import { getReadinessSummary } from "./readiness.ts";

const bank = Array.from({ length: 60 }, (_, index) => ({
  id: `question-${index}`,
  topic: `topic-${Math.floor(index / 10)}`,
}));

function answered(ids: string[], correct = 1, wrong = 0): QuestionProgressMap {
  return Object.fromEntries(ids.map((id) => [id, {
    questionId: id,
    timesSeen: correct + wrong,
    timesCorrect: correct,
    timesWrong: wrong,
    lastAnsweredAt: "2026-12-12T10:00:00Z",
  }]));
}

function summary(progress: QuestionProgressMap) {
  return getReadinessSummary({ progress, questions: bank, getTopicLabel: (topic) => topic });
}

const broadSample = bank.filter((_, index) => index % 10 < 6).slice(0, 30).map(({ id }) => id);

test("one correct answer shows full accuracy and evidence of one question in one topic", () => {
  const result = summary(answered([bank[0].id]));
  assert.equal(result.accuracy, 100);
  assert.equal(result.answeredQuestions, 1);
  assert.equal(result.answeredTopics, 1);
  assert.equal(result.bankQuestions, 60);
  assert.equal(result.score, null);
  assert.equal(result.level, "starting");
});

test("repeating a single question cannot satisfy the evidence gate or recommend a mock exam", () => {
  const result = summary(answered([bank[0].id], 100));
  assert.equal(result.score, null);
  assert.equal(result.answeredQuestions, 1);
  assert.equal(result.level, "starting");
});

test("preparation requires both 30 distinct public questions and 5 distinct topics", () => {
  assert.equal(summary(answered(broadSample.slice(0, 29))).score, null);
  const narrow = summary(answered(bank.slice(0, 30).map(({ id }) => id)));
  assert.equal(narrow.score, null);
  assert.equal(narrow.answeredTopics, 3);

  const eligible = summary(answered(broadSample));
  assert.equal(eligible.score, 86);
  assert.equal(eligible.answeredQuestions, 30);
  assert.equal(eligible.answeredTopics, 5);
  assert.equal(eligible.level, "try_mock_exam");

  const lowAccuracy = summary(answered(broadSample, 0, 1));
  assert.equal(lowAccuracy.score, 0);
  assert.equal(lowAccuracy.level, "needs_review");
});

test("correct repeats never increase the estimate, including repeats of a missed question", () => {
  const progress = answered(broadSample);
  const missed = broadSample[0];
  Object.assign(progress, answered([missed], 0, 1));
  const before = summary(progress);
  assert.equal(before.score, 83);

  const after = summary({ ...progress, ...answered([missed, broadSample[1]], 100, 1) });
  assert.equal(after.score, 80);
  const retried = summary({ ...progress, ...answered([missed], 100, 1) });
  assert.equal(retried.score, before.score);
  assert.ok((retried.accuracy ?? 0) > (before.accuracy ?? 0));
  assert.equal(summary({ ...progress, ...answered([broadSample[1]], 100) }).score, before.score);
});

test("retired and unknown IDs and rows without answers contribute no evidence or attempts", () => {
  const progress = answered(broadSample.slice(0, 29));
  Object.assign(progress, answered(["retired", "unknown"], 80, 5));
  Object.assign(progress, answered([broadSample[29]], 0, 0));
  const result = summary(progress);
  assert.equal(result.score, null);
  assert.equal(result.answeredQuestions, 29);
  assert.equal(result.totalAttempts, 29);
  assert.equal(result.accuracy, 100);
  assert.equal(result.mistakeQuestions, 0);
});
