"use client";

import { useEffect, useRef, useState } from "react";
import { trackResultCopied } from "@/lib/analytics/events";

type CopyResultButtonProps = {
  text: string;
  context?: "practice" | "exam" | "topic" | "mistakes" | "game";
  variant?: "default" | "arcade";
};

const variantClassName = {
  default:
    "inline-flex items-center justify-center rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50",
  arcade:
    "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-sm border-2 border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-[2px_2px_0_0_var(--foreground)] transition-colors hover:bg-muted/50",
};

type CopyState = "idle" | "copied" | "error";

const FEEDBACK_MS = 2000;

export function CopyResultButton({
  text,
  context,
  variant = "default",
}: CopyResultButtonProps) {
  const [state, setState] = useState<CopyState>("idle");
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
      }
    };
  }, []);

  function scheduleReset() {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    resetTimeoutRef.current = setTimeout(() => {
      setState("idle");
    }, FEEDBACK_MS);
  }

  async function handleCopy() {
    try {
      if (
        typeof navigator === "undefined" ||
        !navigator.clipboard ||
        typeof navigator.clipboard.writeText !== "function"
      ) {
        setState("error");
        scheduleReset();
        return;
      }
      await navigator.clipboard.writeText(text);
      setState("copied");
      if (context) {
        trackResultCopied({ context });
      }
      scheduleReset();
    } catch {
      setState("error");
      scheduleReset();
    }
  }

  let label = "Copiar resultado";
  if (state === "copied") label = "Copiado";
  if (state === "error") label = "No se pudo copiar";

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      className={variantClassName[variant]}
    >
      {label}
    </button>
  );
}
