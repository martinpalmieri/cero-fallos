import combinedSeed from "@/data/dgt/combined.seed.json";
import { questionsSchema, type Question } from "./schema";

type CombinedSeed = {
  referenceQuestions: unknown[];
  generatedQuestions: unknown[];
};

const seed = combinedSeed as unknown as CombinedSeed;

const allQuestions: readonly Question[] = Object.freeze(
  questionsSchema.parse([
    ...seed.referenceQuestions,
    ...seed.generatedQuestions,
  ]),
);

export function getAllQuestions(): readonly Question[] {
  return allQuestions;
}

export function getPublishedQuestions(): readonly Question[] {
  return allQuestions.filter(
    (q) => q.status === "published" || q.status === "draft",
  );
}

// One server lookup index; visibility is exactly the existing public contract.
let publicIndex: ReadonlyMap<string, Question> | undefined;
export function getPublishedQuestionById(id: string): Question | undefined {
  publicIndex ??= new Map(getPublishedQuestions().map((question) => [question.id, question]));
  return publicIndex.get(id);
}
