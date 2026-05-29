import { getTopicLabel } from "@/lib/questions/topics";

export type SessionAnswer = {
  questionId: string;
  topicId: string;
  wasCorrect: boolean;
};

export type MistakeTier = "strong" | "moderate" | "weak";

export type WeakTopic = {
  topicId: string;
  label: string;
  count: number;
};

export function getMistakeTier(wrongCount: number): MistakeTier {
  if (wrongCount <= 1) return "strong";
  if (wrongCount <= 3) return "moderate";
  return "weak";
}

export function getRecommendation(wrongCount: number): string {
  if (wrongCount <= 1) {
    return "Buen resultado. Ya puedes probar un simulacro completo.";
  }
  if (wrongCount <= 3) {
    return "Buen bloque. Repasa los fallos antes de hacer un simulacro.";
  }
  return "Conviene reforzar estos temas antes de seguir.";
}

export function getWeakTopics(sessionAnswers: readonly SessionAnswer[]): WeakTopic[] {
  const counts = new Map<string, number>();

  for (const answer of sessionAnswers) {
    if (answer.wasCorrect) continue;
    counts.set(answer.topicId, (counts.get(answer.topicId) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([topicId, count]) => ({
      topicId,
      label: getTopicLabel(topicId),
      count,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "es"));
}
