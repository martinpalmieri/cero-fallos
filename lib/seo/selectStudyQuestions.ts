import type { Question } from "../questions/schema";

export function selectStableQuestions<T extends { id: string }>(
  questions: readonly T[],
  count: number,
): T[] {
  if (count <= 0 || questions.length === 0) return [];
  return [...questions]
    .sort((a, b) => a.id.localeCompare(b.id))
    .slice(0, count);
}

export function selectStudyQuestions(
  questions: readonly Question[],
  options: {
    topicId: string;
    count: number;
    match?: (question: Question) => boolean;
    minMatched?: number;
  },
): Question[] {
  const inTopic = questions.filter((question) => question.topic === options.topicId);
  const matched = options.match ? inTopic.filter(options.match) : inTopic;
  const minMatched = options.minMatched ?? Math.min(5, options.count);
  const pool = matched.length >= minMatched ? matched : inTopic;
  return selectStableQuestions(pool, options.count);
}

/**
 * Editorial picks by id, in the given order. Ids that are no longer public are
 * skipped, so a retired question never breaks a page.
 */
export function selectQuestionsByIds<T extends { id: string }>(
  questions: readonly T[],
  ids: readonly string[],
): T[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const seen = new Set<string>();
  const selected: T[] = [];
  for (const id of ids) {
    const question = byId.get(id);
    if (!question || seen.has(id)) continue;
    seen.add(id);
    selected.push(question);
  }
  return selected;
}
