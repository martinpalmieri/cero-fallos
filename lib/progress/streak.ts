export type StreakState = {
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate: string | null;
  totalPracticeDays: number;
};

const STREAK_KEY = "cero-fallos:streak:v1";

const EMPTY_STREAK: StreakState = Object.freeze({
  currentStreak: 0,
  longestStreak: 0,
  lastPracticeDate: null,
  totalPracticeDays: 0,
}) as StreakState;

const subscribers = new Set<() => void>();
let cachedSnapshot: StreakState | null = null;

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function isStreakState(value: unknown): value is StreakState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.currentStreak === "number" &&
    typeof candidate.longestStreak === "number" &&
    typeof candidate.totalPracticeDays === "number" &&
    (candidate.lastPracticeDate === null ||
      typeof candidate.lastPracticeDate === "string")
  );
}

function readFromStorage(): StreakState {
  if (!isBrowser()) return EMPTY_STREAK;

  try {
    const raw = window.localStorage.getItem(STREAK_KEY);
    if (!raw) return EMPTY_STREAK;
    const parsed = JSON.parse(raw);
    if (!isStreakState(parsed)) return EMPTY_STREAK;
    return parsed;
  } catch {
    return EMPTY_STREAK;
  }
}

function writeToStorage(state: StreakState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STREAK_KEY, JSON.stringify(state));
    cachedSnapshot = state;
    for (const cb of subscribers) cb();
  } catch {
    // ignore quota/serialization errors; streak is best-effort
  }
}

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

function formatLocalDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function diffInDays(later: string, earlier: string): number {
  // Compare as UTC midnights to avoid DST drift.
  const [ly, lm, ld] = later.split("-").map(Number);
  const [ey, em, ed] = earlier.split("-").map(Number);
  if (!ly || !lm || !ld || !ey || !em || !ed) return Number.NaN;
  const laterMs = Date.UTC(ly, lm - 1, ld);
  const earlierMs = Date.UTC(ey, em - 1, ed);
  return Math.round((laterMs - earlierMs) / 86_400_000);
}

export function getStreak(): StreakState {
  return readFromStorage();
}

export function recordPracticeDay(date: Date = new Date()): StreakState {
  if (!isBrowser()) return EMPTY_STREAK;

  const today = formatLocalDate(date);
  const previous = readFromStorage();

  if (previous.lastPracticeDate === today) {
    return previous;
  }

  let currentStreak: number;
  if (!previous.lastPracticeDate) {
    currentStreak = 1;
  } else {
    const delta = diffInDays(today, previous.lastPracticeDate);
    if (delta === 1) {
      currentStreak = previous.currentStreak + 1;
    } else if (delta <= 0) {
      // Clock moved backwards or same day already handled above; keep current.
      currentStreak = Math.max(previous.currentStreak, 1);
    } else {
      currentStreak = 1;
    }
  }

  const next: StreakState = {
    currentStreak,
    longestStreak: Math.max(previous.longestStreak, currentStreak),
    lastPracticeDate: today,
    totalPracticeDays: previous.totalPracticeDays + 1,
  };

  writeToStorage(next);
  return next;
}

export function resetStreak(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(STREAK_KEY);
  } catch {
    // ignore
  }
  cachedSnapshot = EMPTY_STREAK;
  for (const cb of subscribers) cb();
}

export function subscribeStreak(callback: () => void): () => void {
  subscribers.add(callback);

  if (!isBrowser()) {
    return () => {
      subscribers.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STREAK_KEY || event.key === null) {
      cachedSnapshot = null;
      for (const cb of subscribers) cb();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    subscribers.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getStreakSnapshot(): StreakState {
  if (cachedSnapshot === null) {
    cachedSnapshot = readFromStorage();
  }
  return cachedSnapshot;
}

export function getStreakServerSnapshot(): StreakState {
  return EMPTY_STREAK;
}
