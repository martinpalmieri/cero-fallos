export type AnswerId = "A" | "B" | "C";

export type QuestionProgress = {
  questionId: string;
  timesSeen: number;
  timesCorrect: number;
  timesWrong: number;
  lastAnsweredAt: string;
  lastSelectedAnswerId?: AnswerId;
  firstWrongAt?: string;
  lastWrongAt?: string;
  timesReviewed?: number;
  timesCorrectInReview?: number;
  lastReviewedAt?: string;
  resolvedAt?: string;
};

export type QuestionProgressMap = Record<string, QuestionProgress>;

export const QUESTION_PROGRESS_STORAGE_KEY = "cero-fallos:question-progress:v1";

const EMPTY_PROGRESS: QuestionProgressMap = Object.freeze(
  {},
) as QuestionProgressMap;

const subscribers = new Set<() => void>();
let cachedSnapshot: QuestionProgressMap | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function normalizeProgressEntry(entry: unknown): QuestionProgress | null {
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    return null;
  }

  const record = entry as Record<string, unknown>;
  if (typeof record.questionId !== "string" || record.questionId.length === 0) {
    return null;
  }

  const timesSeen =
    typeof record.timesSeen === "number" && Number.isSafeInteger(record.timesSeen) && record.timesSeen >= 0
      ? record.timesSeen
      : 0;
  const timesCorrect =
    typeof record.timesCorrect === "number" && Number.isSafeInteger(record.timesCorrect) && record.timesCorrect >= 0
      ? record.timesCorrect
      : 0;
  const timesWrong =
    typeof record.timesWrong === "number" && Number.isSafeInteger(record.timesWrong) && record.timesWrong >= 0
      ? record.timesWrong
      : 0;
  const lastAnsweredAt =
    typeof record.lastAnsweredAt === "string"
      ? record.lastAnsweredAt
      : new Date().toISOString();

  const normalized: QuestionProgress = {
    questionId: record.questionId,
    timesSeen,
    timesCorrect,
    timesWrong,
    lastAnsweredAt,
  };

  if (
    record.lastSelectedAnswerId === "A" ||
    record.lastSelectedAnswerId === "B" ||
    record.lastSelectedAnswerId === "C"
  ) {
    normalized.lastSelectedAnswerId = record.lastSelectedAnswerId;
  }

  if (typeof record.firstWrongAt === "string") {
    normalized.firstWrongAt = record.firstWrongAt;
  }
  if (typeof record.lastWrongAt === "string") {
    normalized.lastWrongAt = record.lastWrongAt;
  }
  if (typeof record.timesReviewed === "number" && record.timesReviewed >= 0) {
    normalized.timesReviewed = record.timesReviewed;
  }
  if (
    typeof record.timesCorrectInReview === "number" &&
    record.timesCorrectInReview >= 0
  ) {
    normalized.timesCorrectInReview = record.timesCorrectInReview;
  }
  if (typeof record.lastReviewedAt === "string") {
    normalized.lastReviewedAt = record.lastReviewedAt;
  }
  if (typeof record.resolvedAt === "string") {
    normalized.resolvedAt = record.resolvedAt;
  }

  if (normalized.timesWrong > 0) {
    normalized.firstWrongAt ??= normalized.lastWrongAt ?? normalized.lastAnsweredAt;
    normalized.lastWrongAt ??= normalized.lastAnsweredAt;
  }

  return normalized;
}

function normalizeProgressMap(raw: unknown): QuestionProgressMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return EMPTY_PROGRESS;
  }

  const next: QuestionProgressMap = {};
  for (const [key, value] of Object.entries(raw)) {
    const normalized = normalizeProgressEntry(value);
    if (!normalized) continue;
    next[key] = normalized;
  }
  return next;
}

function readFromStorage(): QuestionProgressMap {
  if (!isBrowser()) return EMPTY_PROGRESS;

  try {
    const raw = window.localStorage.getItem(QUESTION_PROGRESS_STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    return normalizeProgressMap(parsed);
  } catch {
    return EMPTY_PROGRESS;
  }
}

function notify(): void {
  cachedSnapshot = null;
  for (const cb of subscribers) cb();
}

/** Local study history can identify a return even if a question has since retired. */
export function hasStudyActivity(progress: QuestionProgressMap): boolean {
  return Object.values(progress).some(({ timesCorrect, timesWrong }) => timesCorrect > 0 || timesWrong > 0);
}

export function getProgress(): QuestionProgressMap {
  return readFromStorage();
}

export function saveProgress(progress: QuestionProgressMap): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(QUESTION_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    cachedSnapshot = progress;
    for (const cb of subscribers) cb();
  } catch {
    // ignore quota or serialization errors; local progress is best-effort
  }
}

export function recordAnswer(args: {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
}): QuestionProgressMap {
  const { questionId, selectedAnswerId, correctAnswerId } = args;
  const isCorrect = selectedAnswerId === correctAnswerId;
  const now = new Date().toISOString();

  const progress = getProgress();
  const existing = progress[questionId];

  const base: QuestionProgress = existing ?? {
    questionId,
    timesSeen: 0,
    timesCorrect: 0,
    timesWrong: 0,
    lastAnsweredAt: now,
  };

  const updated: QuestionProgress = {
    ...base,
    questionId,
    timesSeen: base.timesSeen + 1,
    timesCorrect: base.timesCorrect + (isCorrect ? 1 : 0),
    timesWrong: base.timesWrong + (isCorrect ? 0 : 1),
    lastAnsweredAt: now,
    lastSelectedAnswerId: selectedAnswerId,
  };

  if (!isCorrect) {
    updated.firstWrongAt = base.firstWrongAt ?? now;
    updated.lastWrongAt = now;
    delete updated.resolvedAt;
  }

  const next: QuestionProgressMap = { ...progress, [questionId]: updated };
  saveProgress(next);
  return next;
}

export function recordMistakeReviewAnswer(args: {
  questionId: string;
  selectedAnswerId: AnswerId;
  correctAnswerId: AnswerId;
}): QuestionProgressMap {
  const next = recordAnswer(args);
  const isCorrect = args.selectedAnswerId === args.correctAnswerId;
  const now = new Date().toISOString();
  const entry = next[args.questionId];

  if (!entry) {
    return next;
  }

  const updated: QuestionProgress = {
    ...entry,
    timesReviewed: (entry.timesReviewed ?? 0) + 1,
    lastReviewedAt: now,
  };

  if (isCorrect) {
    updated.timesCorrectInReview = (entry.timesCorrectInReview ?? 0) + 1;
    updated.resolvedAt = now;
  } else {
    delete updated.resolvedAt;
  }

  const progress: QuestionProgressMap = {
    ...next,
    [args.questionId]: updated,
  };
  saveProgress(progress);
  return progress;
}

export function hasAnyMistake(entry: QuestionProgress): boolean {
  return entry.timesWrong > 0;
}

export function isPendingMistake(entry: QuestionProgress): boolean {
  return entry.timesWrong > 0 && !entry.resolvedAt;
}

export function isResolvedMistake(entry: QuestionProgress): boolean {
  return entry.timesWrong > 0 && Boolean(entry.resolvedAt);
}

export function getPendingQuestionIds(
  progress: QuestionProgressMap = getProgressSnapshot(),
): string[] {
  const ids: string[] = [];

  for (const entry of Object.values(progress)) {
    if (isPendingMistake(entry)) {
      ids.push(entry.questionId);
    }
  }

  return ids;
}

export function getAllMistakeQuestionIds(
  progress: QuestionProgressMap = getProgressSnapshot(),
): string[] {
  const ids: string[] = [];

  for (const entry of Object.values(progress)) {
    if (hasAnyMistake(entry)) {
      ids.push(entry.questionId);
    }
  }

  return ids;
}

export function countPendingMistakes(
  progress: QuestionProgressMap = getProgressSnapshot(),
): number {
  return Object.values(progress).filter(isPendingMistake).length;
}

export function countResolvedMistakes(
  progress: QuestionProgressMap = getProgressSnapshot(),
): number {
  return Object.values(progress).filter(isResolvedMistake).length;
}

export function countRepeatedMistakes(
  progress: QuestionProgressMap = getProgressSnapshot(),
): number {
  return Object.values(progress).filter(
    (entry) => isPendingMistake(entry) && entry.timesWrong >= 2,
  ).length;
}

export function resetProgress(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(QUESTION_PROGRESS_STORAGE_KEY);
  } catch {
    // ignore
  }
  cachedSnapshot = EMPTY_PROGRESS;
  for (const cb of subscribers) cb();
}

export function subscribeProgress(callback: () => void): () => void {
  subscribers.add(callback);

  if (!isBrowser()) {
    return () => {
      subscribers.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === QUESTION_PROGRESS_STORAGE_KEY || event.key === null) {
      notify();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    subscribers.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getProgressSnapshot(): QuestionProgressMap {
  if (cachedSnapshot === null) {
    cachedSnapshot = readFromStorage();
  }
  return cachedSnapshot;
}

export function getProgressServerSnapshot(): QuestionProgressMap {
  return EMPTY_PROGRESS;
}

export function getFailedQuestionIds(
  progress: QuestionProgressMap = getProgressSnapshot(),
): string[] {
  return getPendingQuestionIds(progress);
}
