export type AnswerId = "A" | "B" | "C";

export type QuestionProgress = {
  questionId: string;
  timesSeen: number;
  timesCorrect: number;
  timesWrong: number;
  lastAnsweredAt: string;
  lastSelectedAnswerId?: AnswerId;
};

export type QuestionProgressMap = Record<string, QuestionProgress>;

const STORAGE_KEY = "cero-fallos:question-progress:v1";

const EMPTY_PROGRESS: QuestionProgressMap = Object.freeze(
  {},
) as QuestionProgressMap;

const subscribers = new Set<() => void>();
let cachedSnapshot: QuestionProgressMap | null = null;

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function readFromStorage(): QuestionProgressMap {
  if (!isBrowser()) return EMPTY_PROGRESS;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return EMPTY_PROGRESS;
    }
    return parsed as QuestionProgressMap;
  } catch {
    return EMPTY_PROGRESS;
  }
}

function notify(): void {
  cachedSnapshot = null;
  for (const cb of subscribers) cb();
}

export function getProgress(): QuestionProgressMap {
  return readFromStorage();
}

export function saveProgress(progress: QuestionProgressMap): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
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

  const progress = getProgress();
  const existing = progress[questionId];

  const base: QuestionProgress = existing ?? {
    questionId,
    timesSeen: 0,
    timesCorrect: 0,
    timesWrong: 0,
    lastAnsweredAt: new Date().toISOString(),
  };

  const updated: QuestionProgress = {
    ...base,
    questionId,
    timesSeen: base.timesSeen + 1,
    timesCorrect: base.timesCorrect + (isCorrect ? 1 : 0),
    timesWrong: base.timesWrong + (isCorrect ? 0 : 1),
    lastAnsweredAt: new Date().toISOString(),
    lastSelectedAnswerId: selectedAnswerId,
  };

  const next: QuestionProgressMap = { ...progress, [questionId]: updated };
  saveProgress(next);
  return next;
}

export function resetProgress(): void {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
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
    if (event.key === STORAGE_KEY || event.key === null) {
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
  const ids: string[] = [];

  for (const entry of Object.values(progress)) {
    if (entry.timesWrong > 0) {
      ids.push(entry.questionId);
    }
  }

  return ids;
}
