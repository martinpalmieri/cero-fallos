import assert from "node:assert/strict";
import { test } from "node:test";
import {
  recordAnswer,
  recordMistakeReviewAnswer,
  saveProgress,
} from "../lib/progress/localProgress.ts";
import { getReadinessSummary } from "../lib/progress/readiness.ts";
import { getDailyRecommendation } from "../lib/progress/recommendation.ts";

const bank = Array.from({ length: 60 }, (_, index) => ({
  id: `question-${index}`,
  topic: `topic-${Math.floor(index / 10)}`,
}));

function answered(ids, correct = 1, wrong = 0) {
  return Object.fromEntries(ids.map((id) => [id, {
    questionId: id,
    timesSeen: correct + wrong,
    timesCorrect: correct,
    timesWrong: wrong,
    lastAnsweredAt: "2026-12-12T10:00:00Z",
  }]));
}

function summary(progress) {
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
  assert.equal(result.pendingMistakeQuestions, 0);
});


test("successful review restores one question's credit, repeats preserve it and a new miss removes it", (t) => {
  const values = new Map();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key) => values.get(key) ?? null,
        setItem: (key, value) => values.set(key, value),
      },
    },
  });
  t.after(() => { delete globalThis.window; });

  const questionId = broadSample[0];
  const initial = { ...answered(broadSample), ...answered([questionId], 0, 2) };
  saveProgress(initial);
  assert.equal(summary(initial).score, 83);
  assert.equal(summary(initial).pendingMistakeQuestions, 1);
  assert.equal(getDailyRecommendation(summary(initial)).ctaHref, "/mistakes");

  const correct = { questionId, selectedAnswerId: "A", correctAnswerId: "A" };
  const reviewed = summary(recordMistakeReviewAnswer(correct));
  assert.equal(reviewed.score, 86);
  assert.equal(reviewed.mistakeQuestions, 1);
  assert.equal(reviewed.pendingMistakeQuestions, 0);
  assert.equal(getDailyRecommendation(reviewed).ctaHref, "/test");
  assert.notEqual(reviewed.secondaryAction?.href, "/mistakes");

  const repeated = summary(recordAnswer(correct));
  assert.equal(repeated.score, reviewed.score);
  assert.equal(repeated.pendingMistakeQuestions, 0);
  assert.equal(repeated.answeredQuestions, 30);

  const reopened = summary(recordAnswer({ ...correct, selectedAnswerId: "B" }));
  assert.equal(reopened.score, 83);
  assert.equal(reopened.pendingMistakeQuestions, 1);
  assert.equal(reopened.mistakeQuestions, 1);
});

test("ten resolved mistakes retain history, but recommend a mock exam without a review action", () => {
  const progress = answered(broadSample);
  for (const id of broadSample.slice(0, 10)) {
    const row = answered([id], 1, 10)[id];
    progress[id] = { ...row, resolvedAt: "2026-12-12T10:00:00Z" };
  }
  Object.assign(progress, answered(["retired", "unknown"], 0, 100));

  const result = summary(progress);
  assert.equal(result.mistakeQuestions, 10);
  assert.equal(result.pendingMistakeQuestions, 0);
  assert.ok(result.weakTopics.length > 0);
  assert.equal(result.score, 86);
  assert.equal(getDailyRecommendation(result).ctaHref, "/test");
  assert.notEqual(result.secondaryAction?.href, "/mistakes");
});

test("only weak topics with a pending public mistake can trigger mistake review", () => {
  const weakId = broadSample[0];
  const pendingId = broadSample.at(-1);
  const progress = {
    ...answered(broadSample),
    ...answered([pendingId], 1, 1),
    ...answered(["retired"], 0, 30),
    [weakId]: { ...answered([weakId], 1, 8)[weakId], resolvedAt: "2026-12-12T10:00:00Z" },
  };

  const result = summary(progress);
  assert.equal(result.pendingMistakeQuestions, 1);
  assert.deepEqual(result.weakTopics.map(({ topic }) => topic), ["topic-0"]);
  assert.equal(getDailyRecommendation(result).ctaHref, "/temas");

  const weakAndPending = summary({ ...progress, ...answered([weakId], 1, 8) });
  assert.equal(weakAndPending.pendingMistakeQuestions, 2);
  assert.equal(getDailyRecommendation(weakAndPending).ctaHref, "/mistakes");
});
