"use client";

import { useEffect, useRef, useState } from "react";
import {
  trackShareClicked,
  trackShareCompleted,
  trackShareCopied,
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

  async function copyToClipboard(): Promise<boolean> {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      return false;
    }
    const payload = shareText.includes(shareUrl)
      ? shareText
      : `${shareText}\n${shareUrl}`;
    await navigator.clipboard.writeText(payload);
    return true;
  }

  async function handleShare() {
    trackShareClicked({ source, target, ...analytics });

    if (nativeShare) {
      try {
        await navigator.share({
          text: shareText,
          url: shareUrl,
        });
        trackShareCompleted({
          source,
          target,
          method: "native_share",
          ...analytics,
        });
        setState("shared");
        scheduleReset();
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      const copied = await copyToClipboard();
      if (!copied) {
        setState("error");
        scheduleReset();
        return;
      }
      trackShareCopied({ source, target, ...analytics });
      trackShareCompleted({
        source,
        target,
        method: "copy",
        ...analytics,
      });
      setState("copied");
      scheduleReset();
    } catch {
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
