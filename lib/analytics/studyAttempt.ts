/**
 * One logical study attempt and its v2 lifecycle events.
 *
 * Each transition is guarded on the instance, so React Strict Mode,
 * re-renders, effect re-execution and double clicks cannot emit a lifecycle
 * event twice for the same attempt. A retry or new test must create a new
 * instance (and therefore a new `attempt_id`).
 *
 * Every event carries `attempt_id`, so the client sends them only if the
 * attempt started in the consent period that is still current. An attempt
 * begun before consent stays silent to the end; the next one is complete.
 */
import { beginAttemptScope, captureEvent } from "@/lib/analytics/client";
import { createOpaqueId } from "@/lib/analytics/ids";
import type { EntryPoint, StudyMode } from "@/lib/analytics/registry";

export type StudyAttemptOptions = {
  studyMode: StudyMode;
  entryPoint: EntryPoint;
  total: number;
  /** Public topic id when the whole attempt is about one topic. */
  topic?: string;
  /** Opaque challenge referral id (challenge attempts only). */
  referralId?: string;
};

export type FinalAnswer = {
  questionId: string;
  topic: string;
  questionIndex: number;
  isCorrect: boolean;
};

export type CompletionInput = {
  answeredCount: number;
  correctCount: number;
  finishReason: "submitted" | "timeout";
  /** Elapsed seconds; defaults to time since the attempt opened. */
  durationSeconds?: number;
  /** Only for modes with a real pass criterion (exam, challenge). */
  passed?: boolean;
};

export type CompletionSummary = {
  total: number;
  answered_count: number;
  correct_count: number;
  incorrect_answer_count: number;
  unanswered_count: number;
  duration_seconds: number;
  finish_reason: "submitted" | "timeout";
};

export type StudyContext = {
  attempt_id: string;
  study_mode: StudyMode;
  entry_point: EntryPoint;
};

function clampCount(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(Math.max(0, Math.round(value)), max);
}

export class StudyAttempt {
  readonly id: string;
  readonly studyMode: StudyMode;
  readonly entryPoint: EntryPoint;
  readonly total: number;
  readonly topic?: string;
  readonly referralId?: string;

  private openedAt: number | null = null;
  private activated = false;
  private ended: "completed" | "abandoned" | null = null;
  private readonly finalized = new Set<string>();

  constructor(options: StudyAttemptOptions, id: string = createOpaqueId()) {
    // Records the consent period the attempt starts in (see client.ts).
    this.id = beginAttemptScope(id);
    this.studyMode = options.studyMode;
    this.entryPoint = options.entryPoint;
    this.total = clampCount(options.total, 100);
    this.topic = options.topic;
    this.referralId = options.referralId;
  }

  get context(): StudyContext {
    return {
      attempt_id: this.id,
      study_mode: this.studyMode,
      entry_point: this.entryPoint,
    };
  }

  get isOpened(): boolean {
    return this.openedAt !== null;
  }

  get isActivated(): boolean {
    return this.activated;
  }

  get isEnded(): boolean {
    return this.ended !== null;
  }

  private attemptProps() {
    return {
      ...this.context,
      topic: this.topic,
      referral_id: this.referralId,
    };
  }

  /** The attempt is ready for interaction. Returns true on the first call. */
  open(): boolean {
    if (this.openedAt !== null) return false;
    this.openedAt = Date.now();
    captureEvent("study_session_opened", { ...this.attemptProps(), total: this.total });
    return true;
  }

  /** First accepted answer. Opens the attempt first if needed. */
  activate(questionId: string): boolean {
    if (this.activated || this.ended) return false;
    this.open();
    this.activated = true;
    captureEvent("study_session_activated", {
      ...this.attemptProps(),
      total: this.total,
      question_id: questionId,
    });
    return true;
  }

  /** One final outcome per question. Skips duplicates and ended attempts. */
  finalizeAnswer(answer: FinalAnswer): boolean {
    if (this.ended || this.finalized.has(answer.questionId)) return false;
    this.finalized.add(answer.questionId);
    captureEvent("study_answer_finalized", {
      ...this.context,
      question_id: answer.questionId,
      topic: answer.topic,
      question_index: answer.questionIndex,
      is_correct: answer.isCorrect,
      total: this.total,
    });
    return true;
  }

  elapsedSeconds(): number {
    if (this.openedAt === null) return 0;
    return Math.max(0, Math.round((Date.now() - this.openedAt) / 1000));
  }

  /** Builds the reconciled completion aggregate (pure). */
  summarize(input: CompletionInput): CompletionSummary {
    const total = this.total;
    const answered = clampCount(input.answeredCount, total);
    const correct = clampCount(input.correctCount, answered);
    return {
      total,
      answered_count: answered,
      correct_count: correct,
      incorrect_answer_count: answered - correct,
      unanswered_count: total - answered,
      duration_seconds: clampCount(input.durationSeconds ?? this.elapsedSeconds(), 24 * 60 * 60),
      finish_reason: input.finishReason,
    };
  }

  /** Final result. Returns the summary on the first call, otherwise null. */
  complete(input: CompletionInput): CompletionSummary | null {
    if (this.ended) return null;
    this.open();
    this.ended = "completed";
    const summary = this.summarize(input);
    captureEvent("study_session_completed", {
      ...this.attemptProps(),
      ...summary,
      passed: input.passed,
    });
    return summary;
  }

  /**
   * Explicit, confirmed exit or restart before completion. Never call from
   * unmount or unload handlers.
   */
  abandon(input: { answeredCount: number; reason: "exit" | "restart" }): boolean {
    if (this.ended || this.openedAt === null) return false;
    this.ended = "abandoned";
    captureEvent("study_session_abandoned", {
      ...this.context,
      topic: this.topic,
      answered_count: clampCount(input.answeredCount, this.total),
      total: this.total,
      duration_seconds: this.elapsedSeconds(),
      reason: input.reason,
    });
    return true;
  }
}
