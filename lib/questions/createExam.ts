import type { Question } from "./schema";

export type CreateExamOptions = {
  count?: number;
  seed?: string;
};

const DEFAULT_COUNT = 30;

export function createExamQuestions(
  questions: readonly Question[],
  options?: CreateExamOptions,
): Question[] {
  const usable = questions.filter(
    (question) =>
      question.status === "draft" || question.status === "published",
  );

  if (usable.length === 0) {
    return [];
  }

  const requested = options?.count ?? DEFAULT_COUNT;
  const finalCount = Math.min(Math.max(0, requested), usable.length);

  if (finalCount === 0) {
    return [];
  }

  const random = options?.seed ? seededRandom(options.seed) : Math.random;

  const byTopic = new Map<string, Question[]>();
  for (const question of usable) {
    const group = byTopic.get(question.topic) ?? [];
    group.push(question);
    byTopic.set(question.topic, group);
  }

  const shuffledGroups = [...byTopic.values()].map((group) =>
    shuffle(group, random),
  );

  const shuffledGroupOrder = shuffle(shuffledGroups, random);

  const selected: Question[] = [];
  const seenIds = new Set<string>();

  while (
    selected.length < finalCount &&
    shuffledGroupOrder.some((group) => group.length > 0)
  ) {
    for (const group of shuffledGroupOrder) {
      const question = group.shift();
      if (!question) continue;
      if (seenIds.has(question.id)) continue;
      seenIds.add(question.id);
      selected.push(question);
      if (selected.length >= finalCount) break;
    }
  }

  return shuffle(selected, random);
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 0x100000000;
  };
}
