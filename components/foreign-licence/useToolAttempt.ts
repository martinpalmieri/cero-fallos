"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { beginAttemptScope, isAttemptCollectable } from "@/lib/analytics/client";
import { hasAnalyticsConsent } from "@/lib/analytics/consent";
import { trackToolCompleted, trackToolStarted } from "@/lib/analytics/events";
import { createOpaqueId } from "@/lib/analytics/ids";
import type { ToolId } from "@/lib/analytics/registry";

/** A result must stay in place this long before the attempt counts as completed. */
export const TOOL_SETTLE_MS = 1500;

type Attempt = { id: string; startedAt: number; completed: boolean };

/**
 * Consent-aware tool lifecycle shared by the foreign-licence tools (the
 * trailer calculator keeps its own, older implementation).
 *
 * - `noteInteraction()` on each user edit. Without consent nothing is kept
 *   in memory. The first edit with consent starts an attempt; an attempt
 *   from an earlier consent period (withdrawn, expired, re-accepted) is
 *   discarded and the next edit starts a new one, so nothing is sent
 *   retroactively.
 * - `ready` true for TOOL_SETTLE_MS completes the attempt once.
 * - `resetAttempt()` forgets the attempt; the next edit starts a new one.
 *
 * Only tool_id, the opaque attempt id, the fixed entry point and a duration
 * are sent. Inputs, choices, counts and amounts never are.
 */
export function useToolAttempt(toolId: ToolId, ready: boolean) {
  const attemptRef = useRef<Attempt | null>(null);
  // Re-arms the settle timer when a new attempt starts while `ready` is already true.
  const [attemptKey, setAttemptKey] = useState(0);

  const noteInteraction = useCallback(() => {
    if (!hasAnalyticsConsent()) {
      attemptRef.current = null;
      return;
    }
    const current = attemptRef.current;
    if (current && isAttemptCollectable(current.id)) return;
    const attempt: Attempt = { id: beginAttemptScope(createOpaqueId()), startedAt: Date.now(), completed: false };
    attemptRef.current = attempt;
    setAttemptKey((key) => key + 1);
    // These tools only exist on public SEO guides, so the entry point is fixed.
    trackToolStarted({ tool_id: toolId, entry_point: "seo", tool_attempt_id: attempt.id });
  }, [toolId]);

  const resetAttempt = useCallback(() => {
    attemptRef.current = null;
  }, []);

  useEffect(() => {
    const attempt = attemptRef.current;
    if (!ready || !attempt || attempt.completed) return;
    const timer = window.setTimeout(() => {
      if (attemptRef.current !== attempt || attempt.completed) return;
      if (!isAttemptCollectable(attempt.id)) {
        attemptRef.current = null;
        return;
      }
      attempt.completed = true;
      trackToolCompleted({
        tool_id: toolId,
        tool_attempt_id: attempt.id,
        duration_seconds: Math.round((Date.now() - attempt.startedAt) / 1000),
      });
    }, TOOL_SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [ready, toolId, attemptKey]);

  return { noteInteraction, resetAttempt };
}
