import { z } from "zod";

export const gameOptionSchema = z.object({
  id: z.enum(["A", "B"]),
  text: z.string().min(1).max(70),
  isCorrect: z.boolean(),
});

export const gameQuestionSchema = z
  .object({
    id: z.string().min(1),
    topicId: z.string().min(1),
    prompt: z.string().min(1).max(110),
    options: z.tuple([gameOptionSchema, gameOptionSchema]),
    explanation: z.string().min(1).max(240),
    tags: z.array(z.string()),
    status: z.enum(["draft", "reviewed", "published"]),
    sourceType: z.enum(["manual", "law", "official"]),
  })
  .superRefine((question, ctx) => {
    const correctCount = question.options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Each game question must have exactly one correct option",
      });
    }
  });

export const gameQuestionsSchema = z.array(gameQuestionSchema);

export type GameOption = z.infer<typeof gameOptionSchema>;
export type GameQuestion = z.infer<typeof gameQuestionSchema>;

export type GameOptionId = "A" | "B";

export type GameAnswerOutcome = "correct" | "wrong" | "timeout";

export type GameResult = "won" | "lost" | "finished";

export const GAME_CORRECT_TO_WIN = 10;
export const GAME_MAX_MISTAKES = 3;
export const GAME_LOSE_ON_MISTAKE = GAME_MAX_MISTAKES + 1;
export const GAME_TIMER_SECONDS = 45;
export const GAME_RUN_QUESTION_COUNT = 18;
export const GAME_VERSION = "phaser-two-lane-v1";

export type GameAnalyticsCallbacks = {
  onStarted: (args: {
    version: string;
    questionCount: number;
    correctToWin: number;
    maxMistakes: number;
    timerSeconds: number;
  }) => void;
  onAnswered: (args: {
    version: string;
    questionId: string;
    selectedOptionId: GameOptionId;
    correctOptionId: GameOptionId;
    outcome: GameAnswerOutcome;
    correctCount: number;
    wrongCount: number;
    questionIndex: number;
  }) => void;
  onCompleted: (args: {
    version: string;
    result: GameResult;
    correct: number;
    wrong: number;
    questionsAnswered: number;
  }) => void;
};
