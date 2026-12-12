"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { HomePreparation } from "@/components/home/HomePreparation";
import { trackReturningHomepageViewed } from "@/lib/analytics/events";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  hasStudyActivity,
  subscribeProgress,
} from "@/lib/progress/localProgress";
import type { ReadinessQuestion } from "@/lib/progress/readiness";
import {
  getStreakServerSnapshot,
  getStreakSnapshot,
  subscribeStreak,
} from "@/lib/progress/streak";

function getUnresolvedSnapshot(): null {
  return null;
}

function subscribeBootstrap(): () => void {
  // The marker can expire only before the introduction settles.
  return () => {};
}

function canPromote(): boolean {
  return document.querySelector(".home-page > script[data-home-fallback]") === null;
}

function canPromoteOnServer(): boolean {
  return true;
}

export function HomeStudyIntro({ hero, questions }: {
  hero: ReactNode;
  questions: readonly ReadinessQuestion[];
}) {
  const progress = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getUnresolvedSnapshot);
  const streak = useSyncExternalStore(subscribeStreak, getStreakSnapshot, getUnresolvedSnapshot);
  const ready = progress !== null && streak !== null;
  const promotionAllowed = useSyncExternalStore(subscribeBootstrap, canPromote, canPromoteOnServer);
  const showProgressFirst = ready && promotionAllowed && hasStudyActivity(progress);
  const tracked = useRef(false);

  useEffect(() => {
    if (!showProgressFirst || tracked.current) return;
    tracked.current = true;
    trackReturningHomepageViewed();
  }, [showProgressFirst]);

  useLayoutEffect(() => {
    // The browser may have scrolled to the section's server-rendered position.
    if (showProgressFirst && window.location.hash === "#progreso") {
      document.getElementById("progreso")?.scrollIntoView();
    }
  }, [showProgressFirst]);

  const acquisition = <Fragment key="acquisition">{hero}</Fragment>;
  const preparation = (
    <HomePreparation
      key="preparation"
      questions={questions}
      progress={progress ?? getProgressServerSnapshot()}
      streak={streak ?? getStreakServerSnapshot()}
      returning={showProgressFirst}
    />
  );

  return (
    <div data-home-ready={ready ? "" : undefined}>
      {showProgressFirst ? [preparation, acquisition] : [acquisition, preparation]}
    </div>
  );
}
