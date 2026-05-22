"use client";

import { useEffect, useRef, useState } from "react";
import { trackResultCopied } from "@/lib/analytics/events";
import { secondaryControlClass } from "@/lib/ui/buttonClasses";

type CopyResultButtonProps = {
  text: string;
  context?: "practice" | "exam" | "topic" | "mistakes" | "game";
};

type CopyState = "idle" | "copied" | "error";

const FEEDBACK_MS = 2000;

export function CopyResultButton({ text, context }: CopyResultButtonProps) {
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
      className={`${secondaryControlClass} w-full cursor-pointer sm:w-auto`}
    >
      {label}
    </button>
  );
}
