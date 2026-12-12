/**
 * Typed wrappers for every product analytics event.
 *
 * All wrappers go through `captureEvent()` (lib/analytics/client.ts), which
 * validates the payload against the registry, adds the v2 common properties,
 * waits for SDK readiness and never throws. Inventory and semantics:
 * docs/analytics.md.
 */
import { captureEvent } from "@/lib/analytics/client";
import { normalizePublicPath, toRouteLabel } from "@/lib/analytics/sanitize";
import type {
  EntryPoint,
  ExamSummaryCta,
  FOREIGN_GUIDE_IDS,
  FOREIGN_GUIDE_LOCALES,
  FOREIGN_GUIDE_SOURCE_IDS,
  ShareFailureCategory,
  StudyMode,
  ToolId,
} from "@/lib/analytics/registry";
import type { StudyContext } from "@/lib/analytics/studyAttempt";

export type { EntryPoint, StudyMode } from "@/lib/analytics/registry";

type OptionalStudyContext = Partial<StudyContext>;

// ---------- Pageviews ----------

let lastPageviewPath: string | null = null;

/**
 * One `$pageview` per actual public navigation. Same-path re-renders (Strict
 * Mode, same-route retries with a new query string) do not create another
 * pageview. Private paths are never recorded.
 */
export function trackPageView(args: { pathname: string }): void {
  const path = normalizePublicPath(args.pathname);
  if (!path || path === lastPageviewPath) return;
  lastPageviewPath = path;
  captureEvent("$pageview");
}

/** Lets a later return to the same path count as a new pageview. */
export function notePrivateRoute(): void {
  lastPageviewPath = null;
}

/** Test-only reset. */
export function resetPageviewsForTests(): void {
  lastPageviewPath = null;
}

// ---------- Practice ----------

export function trackPracticeStarted(args: { total: number } & OptionalStudyContext): void {
  captureEvent("practice_started", args);
}

type LegacyAnswer = {
  questionId: string;
  topic: string;
  isCorrect: boolean;
  index: number;
  total: number;
} & OptionalStudyContext;

export function trackPracticeAnswered(args: LegacyAnswer): void {
  captureEvent("practice_answered", args);
}

export function trackPracticeCompleted(
  args: { total: number; correct: number; wrong: number; percentage: number } & OptionalStudyContext,
): void {
  captureEvent("practice_completed", args);
}

export type PracticeSummaryCta =
  | "review_mistakes"
  | "new_practice"
  | "exam"
  | "topics"
  | "share";

export function trackPracticeSummaryViewed(
  args: {
    correct: number;
    wrong: number;
    total: number;
    weakTopicCount: number;
    completed: true;
  } & OptionalStudyContext,
): void {
  captureEvent("practice_summary_viewed", args);
}

export function trackPracticeSummaryCtaClicked(
  args: { cta: PracticeSummaryCta; correct: number; wrong: number; total: number } & OptionalStudyContext,
): void {
  captureEvent("practice_summary_cta_clicked", args);
}

// ---------- Exam ----------

export function trackExamStarted(args: { total: number } & OptionalStudyContext): void {
  captureEvent("exam_started", args);
}

/**
 * Selection telemetry: fires on every answer selection, including changes.
 * `is_selection_correct` describes the selection at that moment, not the
 * final outcome (use `study_answer_finalized`).
 */
export function trackExamAnswered(
  args: {
    questionId: string;
    topic: string;
    index: number;
    total: number;
    is_answer_change?: boolean;
    is_selection_correct?: boolean;
  } & OptionalStudyContext,
): void {
  captureEvent("exam_answered", args);
}

export function trackExamCompleted(
  args: {
    total: number;
    correct: number;
    wrong: number;
    unanswered: number;
    percentage: number;
    passed: boolean;
    duration_seconds?: number;
    answered_count?: number;
    incorrect_answer_count?: number;
    unanswered_count?: number;
    finish_reason?: "submitted" | "timeout";
  } & OptionalStudyContext,
): void {
  captureEvent("exam_completed", args);
}

export function trackExamSummaryViewed(
  args: StudyContext & { total: number; wrong: number; passed: boolean; referral_id?: string },
): void {
  captureEvent("exam_summary_viewed", args);
}

export function trackExamSummaryCtaClicked(
  args: StudyContext & { cta: ExamSummaryCta; referral_id?: string },
): void {
  captureEvent("exam_summary_cta_clicked", args);
}

// ---------- Topic practice ----------

export function trackTopicPracticeStarted(
  args: { topic: string; total: number } & OptionalStudyContext,
): void {
  captureEvent("topic_practice_started", args);
}

export function trackTopicPracticeAnswered(args: LegacyAnswer): void {
  captureEvent("topic_practice_answered", args);
}

export function trackTopicPracticeCompleted(
  args: {
    topic: string;
    total: number;
    correct: number;
    wrong: number;
    percentage: number;
  } & OptionalStudyContext,
): void {
  captureEvent("topic_practice_completed", args);
}

// ---------- Mistakes ----------

export function trackMistakesOpened(args: {
  pendingCount: number;
  topicCount: number;
  resolvedCount: number;
}): void {
  captureEvent("mistakes_opened", args);
}

export function trackMistakesReviewStarted(
  args: { pendingCount: number; topicCount: number } & OptionalStudyContext,
): void {
  captureEvent("mistakes_review_started", args);
}

export function trackMistakesReviewAnswered(
  args: {
    questionId: string;
    topicId: string;
    wasCorrect: boolean;
    pendingCountAfter: number;
  } & OptionalStudyContext,
): void {
  captureEvent("mistakes_review_answered", args);
}

export function trackMistakesReviewCompleted(
  args: { reviewed: number; corrected: number; stillPending: number } & OptionalStudyContext,
): void {
  captureEvent("mistakes_review_completed", args);
}

export type MistakesCta =
  | "start_review"
  | "retry_pending"
  | "practice"
  | "exam"
  | "topics"
  | "topic_practice";

export function trackMistakesCtaClicked(args: { cta: MistakesCta; pendingCount: number }): void {
  captureEvent("mistakes_cta_clicked", args);
}

export function trackMistakesCleared(args: {
  pendingCountBefore: number;
  resolvedCountBefore: number;
}): void {
  captureEvent("mistakes_cleared", args);
}

// ---------- Driving game (legacy, route hidden from navigation) ----------

export function trackDrivingGameStarted(args: {
  version?: string;
  total?: number;
  totalQuestionsLoaded?: number;
  questionCount?: number;
  correctToWin?: number;
  maxMistakes?: number;
  timerSeconds?: number;
}): void {
  captureEvent("driving_game_started", args);
}

export function trackDrivingGameAnswered(args: {
  version?: string;
  questionId?: string;
  topic?: string;
  isCorrect?: boolean;
  index?: number;
  total?: number;
  questionIndex?: number;
  selectedOptionId?: "A" | "B";
  correctOptionId?: "A" | "B";
  outcome?: "correct" | "wrong" | "timeout";
  correctCount?: number;
  wrongCount?: number;
  timeRemainingBucket?: "0" | "1-10" | "11-30" | "31-45";
}): void {
  captureEvent("driving_game_answered", args);
}

export function trackDrivingGameCompleted(args: {
  version?: string;
  total?: number;
  correct: number;
  wrong: number;
  percentage?: number;
  passedRoute?: boolean;
  result?: "won" | "lost" | "finished";
  questionsAnswered?: number;
  timed?: boolean;
}): void {
  captureEvent("driving_game_completed", args);
}

// ---------- First car ----------

export function trackFirstCarQuizStarted(): void {
  captureEvent("first_car_quiz_started");
}

export function trackFirstCarQuizCompleted(args: {
  budget: string;
  useCase: string;
  confidence: string;
  fuel: string;
  priority: string;
  resultIds: string;
}): void {
  captureEvent("first_car_quiz_completed", args);
}

export type FirstCarCtaSource =
  | "hero"
  | "quiz_result"
  | "review_listing_placeholder"
  | "homepage";

export function trackFirstCarCtaClicked(args: { source: FirstCarCtaSource }): void {
  captureEvent("first_car_cta_clicked", args);
}

// ---------- Question reports ----------

/** Never include the report note or page URL. */
export function trackQuestionReported(args: {
  questionId: string;
  topic: string;
  reason: string;
  saved: "remote" | "local";
}): void {
  captureEvent("question_reported", args);
}

// ---------- Sharing ----------

export type ShareSource =
  | "practice"
  | "exam"
  | "game"
  | "mistakes"
  | "homepage"
  | "challenge";

export type ShareTarget = ShareSource;

export type ShareMethod = "native_share" | "copy";

export type ShareAnalyticsContext = {
  correct?: number;
  total?: number;
  wrong?: number;
  passed?: boolean;
  /** Attempt that produced the shared result, when applicable. */
  attempt_id?: string;
  /** Opaque challenge referral id, when the shared link is a challenge. */
  referral_id?: string;
};

type ShareEventBase = ShareAnalyticsContext & {
  source: ShareSource;
  target: ShareTarget;
  share_attempt_id: string;
};

export function trackShareClicked(args: ShareEventBase): void {
  captureEvent("share_clicked", args);
}

export function trackShareCompleted(args: ShareEventBase & { method: ShareMethod }): void {
  captureEvent("share_completed", args);
}

export function trackShareCancelled(args: ShareEventBase & { method: ShareMethod }): void {
  captureEvent("share_cancelled", args);
}

export function trackShareFailed(
  args: ShareEventBase & { failure_category: ShareFailureCategory },
): void {
  captureEvent("share_failed", args);
}

// ---------- SEO ----------

export type SeoCtaPosition =
  | "hero"
  | "body"
  | "footer"
  | "related_links_bottom"
  | "prep_before_test"
  | "next_step_after_finish"
  | "practice_bottom"
  | "temas_resources"
  | "mistakes_empty"
  | "mistakes_bottom"
  | "topic_bottom";

/**
 * `page` and `target` are normalised public route labels (leading slash, no
 * query). Private destinations are not recorded.
 */
export function trackSeoCtaClicked(args: {
  page: string;
  target: string;
  position: SeoCtaPosition | string;
}): void {
  const page = toRouteLabel(args.page);
  const target = toRouteLabel(args.target);
  if (!page || !target) return;
  captureEvent("seo_cta_clicked", { page, target, position: args.position });
}

export type SeoLandingPageType = "topic" | "question" | "guide" | "data";

export type SeoLandingProperties = {
  page_type: SeoLandingPageType;
  slug: string;
  topic?: string;
};

export function trackSeoLandingViewed(args: SeoLandingProperties): void {
  captureEvent("seo_landing_viewed", args);
}

export function trackSeoMiniTestStarted(
  args: SeoLandingProperties & { attempt_id?: string },
): void {
  captureEvent("seo_mini_test_started", args);
}

export function trackSeoMiniTestCompleted(
  args: SeoLandingProperties & { total: number; correct: number; attempt_id?: string },
): void {
  captureEvent("seo_mini_test_completed", args);
}

export function trackSeoToFullTestClicked(args: SeoLandingProperties): void {
  captureEvent("seo_to_full_test_clicked", args);
}

export function trackSeoToTopicPracticeClicked(args: SeoLandingProperties): void {
  captureEvent("seo_to_topic_practice_clicked", args);
}

// ---------- Product navigation ----------

function routeTarget(href: string): string | null {
  return toRouteLabel(href);
}

export function trackReturningHomepageViewed(): void {
  captureEvent("returning_homepage_viewed");
}

export function trackHomeCtaClicked(args: { section: "hero" | "final_cta"; href: string }): void {
  const target = routeTarget(args.href);
  if (!target) return;
  captureEvent("home_cta_clicked", { section: args.section, target });
}

export function trackNavigationClicked(args: {
  source: "header" | "mobile_menu";
  placement: "primary" | "secondary";
  href: string;
}): void {
  const target = routeTarget(args.href);
  if (!target) return;
  captureEvent("navigation_clicked", {
    source: args.source,
    placement: args.placement,
    target,
  });
}

export function trackStudyModeSelected(args: { study_mode: StudyMode; entry_point: EntryPoint }): void {
  captureEvent("study_mode_selected", args);
}

export function trackTopicSelected(args: { topic: string; entry_point: EntryPoint }): void {
  captureEvent("topic_selected", args);
}

export type RecommendationType = "daily_primary" | "daily_secondary" | "weak_topic";

export function trackStudyRecommendationClicked(args: {
  recommendation_type: RecommendationType;
  href: string;
}): void {
  const target = routeTarget(args.href);
  if (!target) return;
  captureEvent("study_recommendation_clicked", {
    recommendation_type: args.recommendation_type,
    target,
  });
}

export function trackToolStarted(args: {
  tool_id: ToolId;
  entry_point: EntryPoint;
  tool_attempt_id: string;
}): void {
  captureEvent("tool_started", args);
}

export function trackToolCompleted(args: {
  tool_id: ToolId;
  tool_attempt_id: string;
  duration_seconds: number;
}): void {
  captureEvent("tool_completed", args);
}

// ---------- Foreign licence guides ----------

/**
 * Primary or secondary official CTA on a foreign licence guide. Fixed enums
 * only: never the href, a query string or anything the visitor typed.
 */
export function trackForeignGuideOfficialLinkClicked(args: {
  guide_id: (typeof FOREIGN_GUIDE_IDS)[number];
  locale: (typeof FOREIGN_GUIDE_LOCALES)[number];
  source_id: (typeof FOREIGN_GUIDE_SOURCE_IDS)[number];
}): void {
  captureEvent("foreign_guide_official_link_clicked", args);
}

// ---------- Challenges ----------

/**
 * Legacy: a challenge link became available on an exam result screen.
 * It does not mean the link was shared.
 */
export function trackChallengeCreated(args: {
  total: number;
  wrong: number;
  passed: boolean;
  origin: "exam" | "challenge";
}): void {
  captureEvent("challenge_created", args);
}

export function trackChallengeAvailable(args: {
  attempt_id: string;
  origin: "exam" | "challenge";
  referral_id?: string;
  total: number;
}): void {
  captureEvent("challenge_available", args);
}

export function trackChallengeLandingViewed(args: {
  total: number;
  challenger_wrong: number;
  referral_id?: string;
}): void {
  captureEvent("challenge_landing_viewed", args);
}

export function trackChallengeTestStarted(args: {
  total: number;
  referral_id?: string;
  attempt_id?: string;
  entry_point?: EntryPoint;
}): void {
  captureEvent("challenge_test_started", args);
}

export function trackChallengeTestCompleted(args: {
  total: number;
  wrong: number;
  passed: boolean;
  beat_challenge: boolean;
  referral_id?: string;
  attempt_id?: string;
  correct?: number;
  duration_seconds?: number;
  answered_count?: number;
  incorrect_answer_count?: number;
  unanswered_count?: number;
  finish_reason?: "submitted" | "timeout";
}): void {
  captureEvent("challenge_test_completed", args);
}

// ---------- PWA ----------

export type PwaPlatform = "android" | "ios" | "desktop" | "unknown";

export type PwaDisplayMode = "standalone" | "browser" | "unknown";

export type PwaInstallMode = "native_prompt" | "ios_hint";

export type PwaInstallPromptSource =
  | "practice_summary"
  | "exam_summary"
  | "mistakes_summary"
  | "manual";

type PwaPromptArgs = {
  source: PwaInstallPromptSource;
  platform: PwaPlatform;
  mode: PwaInstallMode;
};

export function trackPwaInstallPromptShown(args: PwaPromptArgs): void {
  captureEvent("pwa_install_prompt_shown", args);
}

export function trackPwaInstallCtaClicked(args: PwaPromptArgs): void {
  captureEvent("pwa_install_cta_clicked", args);
}

export function trackPwaInstallPromptAccepted(args: PwaPromptArgs): void {
  captureEvent("pwa_install_prompt_accepted", args);
}

export function trackPwaInstallPromptDismissed(
  args: PwaPromptArgs & { dismissal_type: "in_app" | "browser" },
): void {
  captureEvent("pwa_install_prompt_dismissed", args);
}

export function trackPwaInstallInstructionsViewed(args: PwaPromptArgs): void {
  captureEvent("pwa_install_instructions_viewed", args);
}

/** Browser `appinstalled` only. */
export function trackPwaInstallConfirmed(args: { platform: PwaPlatform }): void {
  captureEvent("pwa_install_confirmed", args);
}

export function trackPwaLaunched(args: { displayMode: PwaDisplayMode; platform?: PwaPlatform }): void {
  captureEvent("pwa_launched", args);
}

export function trackServiceWorkerRegistered(): void {
  captureEvent("service_worker_registered");
}

export function trackServiceWorkerRegistrationFailed(): void {
  captureEvent("service_worker_registration_failed");
}
