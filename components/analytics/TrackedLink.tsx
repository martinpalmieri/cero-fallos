"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { setPendingEntry } from "@/lib/analytics/entryContext";
import {
  trackHomeCtaClicked,
  trackStudyModeSelected,
  trackStudyRecommendationClicked,
  trackTopicSelected,
  type EntryPoint,
  type RecommendationType,
  type StudyMode,
} from "@/lib/analytics/events";

/**
 * Serialisable description of what a click on a product link means.
 * Exactly one canonical event per click (see docs/analytics.md).
 */
export type LinkTracking =
  | { kind: "home_cta"; section: "hero" | "final_cta" }
  | { kind: "study_mode"; studyMode: StudyMode; entryPoint: EntryPoint }
  | { kind: "topic"; topic: string; entryPoint: EntryPoint }
  | { kind: "recommendation"; recommendationType: RecommendationType };

export function recordLinkTracking(tracking: LinkTracking, href: string): void {
  switch (tracking.kind) {
    case "home_cta":
      trackHomeCtaClicked({ section: tracking.section, href });
      setPendingEntry("home", href);
      return;
    case "study_mode":
      trackStudyModeSelected({
        study_mode: tracking.studyMode,
        entry_point: tracking.entryPoint,
      });
      setPendingEntry(tracking.entryPoint, href);
      return;
    case "topic":
      trackTopicSelected({ topic: tracking.topic, entry_point: tracking.entryPoint });
      setPendingEntry(tracking.entryPoint, href);
      return;
    case "recommendation":
      trackStudyRecommendationClicked({
        recommendation_type: tracking.recommendationType,
        href,
      });
      setPendingEntry("recommendation", href);
      return;
  }
}

type TrackedLinkProps = ComponentProps<typeof Link> & {
  href: string;
  track: LinkTracking;
};

export function TrackedLink({ track, href, onClick, ...props }: TrackedLinkProps) {
  return (
    <Link
      {...props}
      href={href}
      onClick={(event) => {
        recordLinkTracking(track, href);
        onClick?.(event);
      }}
    />
  );
}
