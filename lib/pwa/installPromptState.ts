import { getPendingQuestionIds } from "@/lib/progress/localProgress";
import { canOfferPwaInstall } from "@/lib/pwa/installGate";
import {
  isInstallPromptDismissed,
  isStandaloneMode,
} from "@/lib/pwa/platform";

const VISIT_COUNT_KEY = "cero-fallos:visit-count";
const VISIT_SESSION_KEY = "cero-fallos:visit-counted";
export const EXAM_COMPLETED_KEY = "cero-fallos:exam-completed";

function readVisitCount(): number {
  try {
    const raw = localStorage.getItem(VISIT_COUNT_KEY);
    const value = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/** Counts one visit per browser session. Safe to call more than once. */
export function recordVisit(): number {
  if (typeof window === "undefined") return 0;
  try {
    const current = readVisitCount();
    if (sessionStorage.getItem(VISIT_SESSION_KEY)) return current;
    const next = current + 1;
    sessionStorage.setItem(VISIT_SESSION_KEY, "1");
    localStorage.setItem(VISIT_COUNT_KEY, String(next));
    return next;
  } catch {
    return 0;
  }
}

export function markExamCompleted(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(EXAM_COMPLETED_KEY, "1");
  } catch {
    // Install timing is best-effort.
  }
}

function readExamCompleted(): boolean {
  try {
    return localStorage.getItem(EXAM_COMPLETED_KEY) === "1";
  } catch {
    return false;
  }
}

export function readCanOfferPwaInstall(): boolean {
  if (typeof window === "undefined") return false;
  const visitCount = recordVisit();
  let pendingMistakes = 0;
  try {
    pendingMistakes = getPendingQuestionIds().length;
  } catch {
    pendingMistakes = 0;
  }
  return canOfferPwaInstall({
    standalone: isStandaloneMode(),
    dismissed: isInstallPromptDismissed(),
    visitCount,
    examCompleted: readExamCompleted(),
    pendingMistakes,
  });
}
