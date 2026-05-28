import { getPlayableGameQuestions } from "./questions";
import {
  GAME_RUN_QUESTION_COUNT,
  type GameQuestion,
} from "./types";

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function selectGameQuestionsForRun(
  random: () => number = Math.random,
): GameQuestion[] {
  const pool = getPlayableGameQuestions();
  if (pool.length === 0) return [];

  const count = Math.min(GAME_RUN_QUESTION_COUNT, pool.length);
  return shuffle(pool, random).slice(0, count);
}
