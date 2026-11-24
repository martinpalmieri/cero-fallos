import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import type { Question } from "@/lib/questions/schema";

/** Same question ids, in the same order. Missing or non-public ids invalidate the challenge. */
export function resolveChallengeQuestions(
  ids: readonly string[],
): Question[] | null {
  const byId = new Map(
    getPublishedQuestions().map((question) => [question.id, question]),
  );
  const questions: Question[] = [];

  for (const id of ids) {
    const question = byId.get(id);
    if (!question) return null;
    questions.push(question);
  }

  return questions;
}
