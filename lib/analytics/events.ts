import { track } from "@vercel/analytics";
import posthog from "posthog-js";

function safeTrack(
  name: string,
  properties?: Record<string, string | number | boolean>,
): void {
  try {
    track(name, properties);
  } catch {
    // no-op
  }
  try {
    posthog.capture(name, properties);
  } catch {
    // no-op
  }
}

export function trackPracticeStarted(args?: {
  source?: "home" | "header" | "direct" | "topic" | "mistakes";
}): void {
  safeTrack("practice_started", args?.source ? { source: args.source } : undefined);
}

export function trackPracticeCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  safeTrack("practice_completed", args);
}

export function trackDrivingGameStarted(args: { total: number }): void {
  safeTrack("driving_game_started", args);
}

export function trackDrivingGameCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  safeTrack("driving_game_completed", args);
}

export function trackExamStarted(): void {
  safeTrack("exam_started");
}

export function trackExamCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  passed: boolean;
  secondsUsed: number;
}): void {
  safeTrack("exam_completed", args);
}

export function trackMistakesOpened(args: { count: number }): void {
  safeTrack("mistakes_opened", args);
}

export function trackMistakesCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
}): void {
  safeTrack("mistakes_completed", args);
}

export function trackTopicPracticeStarted(args: {
  topic: string;
  topicLabel: string;
  total: number;
}): void {
  safeTrack("topic_practice_started", args);
}

export function trackTopicPracticeCompleted(args: {
  topic: string;
  topicLabel: string;
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  safeTrack("topic_practice_completed", args);
}

export function trackQuestionReported(args: {
  questionId: string;
  reason: string;
  remote: boolean;
}): void {
  safeTrack("question_reported", args);
}

export function trackResultCopied(args: {
  context: "practice" | "exam" | "topic" | "mistakes" | "game";
}): void {
  safeTrack("result_copied", args);
}
