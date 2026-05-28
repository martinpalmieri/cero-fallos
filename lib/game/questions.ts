import gameQuestionsData from "@/data/dgt/questions.game.batch-001.json";
import { gameQuestionsSchema, type GameQuestion } from "./types";

const allGameQuestions: readonly GameQuestion[] = Object.freeze(
  gameQuestionsSchema.parse(gameQuestionsData),
);

export function getAllGameQuestions(): readonly GameQuestion[] {
  return allGameQuestions;
}

export function getPlayableGameQuestions(): readonly GameQuestion[] {
  return allGameQuestions.filter(
    (q) =>
      q.status === "published" ||
      q.status === "draft" ||
      q.status === "reviewed",
  );
}
