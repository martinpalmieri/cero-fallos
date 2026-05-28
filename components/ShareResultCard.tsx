"use client";

import Link from "next/link";
import { ShareButton } from "@/components/ShareButton";
import type {
  ShareAnalyticsContext,
  ShareSource,
  ShareTarget,
} from "@/lib/analytics/events";
import {
  primaryButtonBaseClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";

export type ShareResultCardProps = {
  title: string;
  description: string;
  scoreLabel?: string;
  statusLabel?: string;
  shareText: string;
  shareUrl: string;
  source: ShareSource;
  target: ShareTarget;
  analytics?: ShareAnalyticsContext;
  tone?: "success" | "neutral" | "warning";
  hint?: string;
  referralLine?: string;
  primaryAction?: {
    label: string;
    href: string;
  };
  secondaryAction?: {
    label: string;
    href: string;
  };
  /** Hide share CTA on low-priority result screens (e.g. game loss). */
  showShare?: boolean;
};

const toneClasses = {
  success: "border-success bg-success-soft",
  neutral: "border-border bg-surface",
  warning: "border-danger bg-danger-soft",
} as const;

const statusToneClasses = {
  success: "text-success",
  neutral: "text-foreground",
  warning: "text-danger",
} as const;

export function ShareResultCard({
  title,
  description,
  scoreLabel,
  statusLabel,
  shareText,
  shareUrl,
  source,
  target,
  analytics,
  tone = "neutral",
  hint,
  referralLine,
  primaryAction,
  secondaryAction,
  showShare = true,
}: ShareResultCardProps) {
  return (
    <section
      className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6"
      aria-labelledby="share-result-heading"
    >
      <div
        className={`flex flex-col gap-3 rounded-xl border px-5 py-6 text-center sm:px-6 ${toneClasses[tone]}`}
      >
        <h2
          id="share-result-heading"
          className="font-heading text-lg font-extrabold tracking-tight text-foreground sm:text-xl"
        >
          {title}
        </h2>
        {statusLabel ? (
          <p
            className={`font-heading text-3xl font-semibold sm:text-4xl ${statusToneClasses[tone]}`}
          >
            {statusLabel}
          </p>
        ) : null}
        {scoreLabel ? (
          <p className="text-lg font-medium text-foreground">{scoreLabel}</p>
        ) : null}
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {hint ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{hint}</p>
        ) : null}
      </div>

      {showShare ? (
        <ShareButton
          shareText={shareText}
          shareUrl={shareUrl}
          source={source}
          target={target}
          analytics={analytics}
        />
      ) : null}

      {primaryAction || secondaryAction ? (
        <div className="flex flex-col gap-2">
          {primaryAction ? (
            <Link
              href={primaryAction.href}
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              {primaryAction.label}
            </Link>
          ) : null}
          {secondaryAction ? (
            <Link href={secondaryAction.href} className={secondaryLinkClass}>
              {secondaryAction.label}
            </Link>
          ) : null}
        </div>
      ) : null}

      {referralLine ? (
        <p className="text-center text-sm leading-relaxed text-muted-foreground">
          {referralLine}
        </p>
      ) : null}
    </section>
  );
}
