"use client";

import { useSyncExternalStore } from "react";
import {
  countPendingMistakes,
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
} from "@/lib/progress/localProgress";

export function PendingMistakesBadge() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
  const pending = countPendingMistakes(progress);

  if (pending === 0) return null;

  return (
    <span className="stat-number inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-bold text-foreground">
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-danger" />
      {pending} {pending === 1 ? "pendiente" : "pendientes"}
    </span>
  );
}
