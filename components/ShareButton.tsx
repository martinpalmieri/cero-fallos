"use client";

import { useEffect, useRef, useState } from "react";
import { createOpaqueId } from "@/lib/analytics/ids";
import {
  trackShareCancelled,
  trackShareClicked,
  trackShareCompleted,
  trackShareFailed,
  type ShareAnalyticsContext,
  type ShareSource,
  type ShareTarget,
} from "@/lib/analytics/events";
import {
  primaryButtonBaseClass,
  secondaryControlClass,
} from "@/lib/ui/buttonClasses";

type ShareButtonProps = {
  shareText: string;
  shareUrl: string;
  source: ShareSource;
  target: ShareTarget;
  analytics?: ShareAnalyticsContext;
  /** Use outline style when not the main CTA in a card */
  variant?: "primary" | "secondary";
  /** Override default share/copy label */
  label?: string;
  /**
   * Called when the user starts a share action, before the share flow. It
   * may return extra analytics context read at click time (for example the
   * attempt id).
   */
  onShareClick?: () => ShareAnalyticsContext | void;
};

type ShareState = "idle" | "shared" | "copied" | "error";

const FEEDBACK_MS = 2500;

function canUseNativeShare(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  );
}

export function ShareButton({
  shareText,
  shareUrl,
  source,
  target,
  analytics,
  variant = "primary",
  label: labelOverride,
  onShareClick,
}: ShareButtonProps) {
  const [state, setState] = useState<ShareState>("idle");
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nativeShare = canUseNativeShare();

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

  async function copyToClipboard(): Promise<"copied" | "unavailable"> {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      return "unavailable";
    }
    const payload = shareText.includes(shareUrl)
      ? shareText
      : `${shareText}\n${shareUrl}`;
    await navigator.clipboard.writeText(payload);
    return "copied";
  }

  /**
   * Exactly one terminal event per share action: completed, cancelled or
   * failed. A failed native share falls back to the clipboard first.
   */
  async function handleShare() {
    const extra = onShareClick?.() ?? undefined;
    const base = {
      source,
      target,
      ...analytics,
      ...extra,
      share_attempt_id: createOpaqueId(),
    };
    trackShareClicked(base);

    let failure: "native_share_failed" | null = null;
    if (nativeShare) {
      try {
        await navigator.share({
          text: shareText,
          url: shareUrl,
        });
        trackShareCompleted({ ...base, method: "native_share" });
        setState("shared");
        scheduleReset();
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          trackShareCancelled({ ...base, method: "native_share" });
          return;
        }
        failure = "native_share_failed";
      }
    }

    try {
      const copied = await copyToClipboard();
      if (copied === "unavailable") {
        trackShareFailed({
          ...base,
          failure_category: failure ?? "clipboard_unavailable",
        });
        setState("error");
        scheduleReset();
        return;
      }
      trackShareCompleted({ ...base, method: "copy" });
      setState("copied");
      scheduleReset();
    } catch {
      trackShareFailed({
        ...base,
        failure_category: failure ?? "clipboard_rejected",
      });
      setState("error");
      scheduleReset();
    }
  }

  const defaultLabel = nativeShare ? "Compartir" : "Copiar enlace";
  let label = labelOverride ?? defaultLabel;
  if (state === "shared") label = "Compartido";
  if (state === "copied") label = "Enlace copiado";
  if (state === "error") label = "No se pudo copiar";

  const className =
    variant === "primary"
      ? `${primaryButtonBaseClass} w-full sm:w-auto`
      : `${secondaryControlClass} w-full cursor-pointer sm:w-auto`;

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-live="polite"
      className={className}
    >
      {label}
    </button>
  );
}
