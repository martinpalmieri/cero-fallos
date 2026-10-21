export type QuestionReportReason =
  | "wrong_answer"
  | "confusing"
  | "typo"
  | "outdated"
  | "other";

export type QuestionReport = {
  id: string;
  questionId: string;
  reason: QuestionReportReason;
  note?: string;
  createdAt: string;
};

export type QuestionReportMap = Record<string, QuestionReport[]>;

const REPORTS_KEY = "cero-fallos:question-reports:v1";

// Local reports are a same-browser scratchpad for /dev/reports.
// They are not queued, retried, or synced when Supabase returns.

const EMPTY_REPORTS: QuestionReportMap = Object.freeze(
  {},
) as QuestionReportMap;

const subscribers = new Set<() => void>();
let cachedSnapshot: QuestionReportMap | null = null;

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function readFromStorage(): QuestionReportMap {
  if (!isBrowser()) return EMPTY_REPORTS;

  try {
    const raw = window.localStorage.getItem(REPORTS_KEY);
    if (!raw) return EMPTY_REPORTS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return EMPTY_REPORTS;
    }
    return parsed as QuestionReportMap;
  } catch {
    return EMPTY_REPORTS;
  }
}

function notify(): void {
  cachedSnapshot = null;
  for (const cb of subscribers) cb();
}

export function getQuestionReports(): QuestionReportMap {
  return readFromStorage();
}

export function saveQuestionReports(reports: QuestionReportMap): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
    cachedSnapshot = reports;
    for (const cb of subscribers) cb();
  } catch {
    // ignore quota or serialization errors; reports are best-effort
  }
}

export function reportQuestion(args: {
  questionId: string;
  reason: QuestionReportReason;
  note?: string;
}): QuestionReportMap {
  const { questionId, reason, note } = args;
  const trimmedNote = note?.trim();

  const reports = getQuestionReports();
  const existing = reports[questionId] ?? [];

  const entry: QuestionReport = {
    id: `${questionId}-${Date.now()}`,
    questionId,
    reason,
    createdAt: new Date().toISOString(),
    ...(trimmedNote ? { note: trimmedNote } : {}),
  };

  const next: QuestionReportMap = {
    ...reports,
    [questionId]: [...existing, entry],
  };

  saveQuestionReports(next);
  return next;
}

export function clearQuestionReports(): void {
  if (!isBrowser()) {
    cachedSnapshot = EMPTY_REPORTS;
    return;
  }

  try {
    window.localStorage.removeItem(REPORTS_KEY);
  } catch {
    // ignore
  }
  cachedSnapshot = EMPTY_REPORTS;
  for (const cb of subscribers) cb();
}

export function subscribeQuestionReports(callback: () => void): () => void {
  subscribers.add(callback);

  if (!isBrowser()) {
    return () => {
      subscribers.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === REPORTS_KEY || event.key === null) {
      notify();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    subscribers.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getQuestionReportsSnapshot(): QuestionReportMap {
  if (cachedSnapshot === null) {
    cachedSnapshot = readFromStorage();
  }
  return cachedSnapshot;
}

export function getQuestionReportsServerSnapshot(): QuestionReportMap {
  return EMPTY_REPORTS;
}
