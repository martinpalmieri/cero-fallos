import { getAllQuestions, getPublishedQuestions } from "./loadQuestions";

export type QuestionStats = {
  total: number;
  byTopic: Record<string, number>;
  byStatus: Record<string, number>;
  byDifficulty: Record<string, number>;
  usableForTests: number;
};

export function getQuestionStats(): QuestionStats {
  const all = getAllQuestions();
  const byTopic: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  const byDifficulty: Record<string, number> = {};

  for (const q of all) {
    byTopic[q.topic] = (byTopic[q.topic] ?? 0) + 1;
    byStatus[q.status] = (byStatus[q.status] ?? 0) + 1;
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] ?? 0) + 1;
  }

  return {
    total: all.length,
    byTopic,
    byStatus,
    byDifficulty,
    usableForTests: getPublishedQuestions().length,
  };
}
