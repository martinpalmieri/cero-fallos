import {
  countPendingMistakes,
  countRepeatedMistakes,
  countResolvedMistakes,
  getAllMistakeQuestionIds,
  isPendingMistake,
  type QuestionProgress,
  type QuestionProgressMap,
} from "@/lib/progress/localProgress";
import { getTopicLabel } from "@/lib/questions/topics";

export type MistakeSummaryStats = {
  pendingCount: number;
  resolvedCount: number;
  topicCount: number;
  repeatedCount: number;
  hasAnyMistakes: boolean;
};

export type WeakTopicRow = {
  topicId: string;
  label: string;
  pendingCount: number;
  lastWrongAt?: string;
};

export function computeMistakeSummary(
  progress: QuestionProgressMap,
  questionTopicById?: ReadonlyMap<string, string>,
): MistakeSummaryStats {
  const pendingCount = countPendingMistakes(progress);
  const resolvedCount = countResolvedMistakes(progress);
  const repeatedCount = countRepeatedMistakes(progress);
  const hasAnyMistakes = getAllMistakeQuestionIds(progress).length > 0;

  let topicCount = 0;
  if (questionTopicById) {
    const topics = new Set<string>();
    for (const entry of Object.values(progress)) {
      if (!isPendingMistake(entry)) continue;
      const topicId = questionTopicById.get(entry.questionId);
      if (topicId) {
        topics.add(topicId);
      }
    }
    topicCount = topics.size;
  }

  return {
    pendingCount,
    resolvedCount,
    topicCount,
    repeatedCount,
    hasAnyMistakes,
  };
}

export function computeWeakTopics(
  progress: QuestionProgressMap,
  questionTopicById: ReadonlyMap<string, string>,
): WeakTopicRow[] {
  const byTopic = new Map<
    string,
    { pendingCount: number; lastWrongAt?: string }
  >();

  for (const entry of Object.values(progress)) {
    if (!isPendingMistake(entry)) continue;

    const topicId = questionTopicById.get(entry.questionId);
    if (!topicId) continue;

    const existing = byTopic.get(topicId);
    const lastWrongAt = entry.lastWrongAt ?? entry.lastAnsweredAt;

    if (!existing) {
      byTopic.set(topicId, { pendingCount: 1, lastWrongAt });
      continue;
    }

    byTopic.set(topicId, {
      pendingCount: existing.pendingCount + 1,
      lastWrongAt:
        existing.lastWrongAt &&
        new Date(existing.lastWrongAt).getTime() >
          new Date(lastWrongAt).getTime()
          ? existing.lastWrongAt
          : lastWrongAt,
    });
  }

  return [...byTopic.entries()]
    .map(([topicId, data]) => ({
      topicId,
      label: getTopicLabel(topicId),
      pendingCount: data.pendingCount,
      lastWrongAt: data.lastWrongAt,
    }))
    .sort(
      (a, b) =>
        b.pendingCount - a.pendingCount ||
        a.label.localeCompare(b.label, "es"),
    );
}

export function buildPendingQuestionList(
  questions: readonly { id: string }[],
  progress: QuestionProgressMap,
): string[] {
  const questionById = new Map(questions.map((q) => [q.id, q] as const));
  const rows: { questionId: string; entry: QuestionProgress }[] = [];

  for (const entry of Object.values(progress)) {
    if (!isPendingMistake(entry)) continue;
    if (!questionById.has(entry.questionId)) continue;
    rows.push({ questionId: entry.questionId, entry });
  }

  rows.sort((a, b) => {
    if (b.entry.timesWrong !== a.entry.timesWrong) {
      return b.entry.timesWrong - a.entry.timesWrong;
    }
    const aTime = new Date(
      a.entry.lastWrongAt ?? a.entry.lastAnsweredAt,
    ).getTime();
    const bTime = new Date(
      b.entry.lastWrongAt ?? b.entry.lastAnsweredAt,
    ).getTime();
    return bTime - aTime;
  });

  return rows.map((row) => row.questionId);
}
