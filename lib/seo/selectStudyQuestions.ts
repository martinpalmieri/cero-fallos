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
 * One question per summary block: the block's editorial pick while it is
 * public and still in that topic, otherwise the first stable question of the
 * topic that is not already used. A block with no public question is skipped.
 */
export function selectSummaryMiniTestQuestions(
  questions: readonly Question[],
  blocks: readonly { topicId: string; miniTestQuestionId?: string }[],
): Question[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  const used = new Set<string>();
  const selected: Question[] = [];
  for (const block of blocks) {
    const pick = block.miniTestQuestionId ? byId.get(block.miniTestQuestionId) : undefined;
    const question =
      pick && pick.topic === block.topicId && !used.has(pick.id)
        ? pick
        : selectStableQuestions(
            questions.filter(
              (candidate) => candidate.topic === block.topicId && !used.has(candidate.id),
            ),
            1,
          )[0];
    if (!question) continue;
    used.add(question.id);
    selected.push(question);
  }
  return selected;
}
