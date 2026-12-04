import posthog from "posthog-js";
import { isAccountPath } from "@/lib/accounts/paths";

type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

const isBrowser = typeof window !== "undefined";

const posthogKey =
  process.env.NEXT_PUBLIC_POSTHOG_KEY ??
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;

function cleanProperties(properties?: AnalyticsProperties) {
  if (!properties) return undefined;

  return Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== undefined),
  ) as Record<string, string | number | boolean | null>;
}

export function trackEvent(name: string, properties?: AnalyticsProperties) {
  if (!isBrowser || isAccountPath(window.location.pathname)) return;

  const cleaned = cleanProperties(properties);

  if (process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true") {
    console.info("[analytics]", name, cleaned ?? {});
  }

  if (!posthogKey) return;

  posthog.capture(name, cleaned);
}

export function trackPageView(args: { pathname: string }): void {
  const pathname = args.pathname.trim();
  if (!pathname) return;

  const send = () => {
    trackEvent("$pageview", { $pathname: pathname });
  };

  if (!isBrowser || !posthogKey) {
    send();
    return;
  }

  if (posthog.__loaded) {
    send();
    return;
  }

  let attempts = 0;
  const intervalId = window.setInterval(() => {
    attempts += 1;
    if (posthog.__loaded) {
      window.clearInterval(intervalId);
      send();
      return;
    }
    if (attempts >= 20) {
      window.clearInterval(intervalId);
    }
  }, 100);
}

export function trackPracticeStarted(args: { total: number }): void {
  trackEvent("practice_started", args);
}

export function trackPracticeAnswered(args: {
  questionId: string;
  topic: string;
  isCorrect: boolean;
  index: number;
  total: number;
}): void {
  trackEvent("practice_answered", args);
}

export function trackPracticeCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  trackEvent("practice_completed", args);
}

export type PracticeSummaryCta =
  | "review_mistakes"
  | "new_practice"
  | "exam"
  | "topics"
  | "share";

export function trackPracticeSummaryViewed(args: {
  correct: number;
  wrong: number;
  total: number;
  weakTopicCount: number;
  completed: true;
}): void {
  trackEvent("practice_summary_viewed", args);
}

export function trackPracticeSummaryCtaClicked(args: {
  cta: PracticeSummaryCta;
  correct: number;
  wrong: number;
  total: number;
}): void {
  trackEvent("practice_summary_cta_clicked", args);
}

export function trackExamStarted(args: { total: number }): void {
  trackEvent("exam_started", args);
}

export function trackExamAnswered(args: {
  questionId: string;
  topic: string;
  index: number;
  total: number;
}): void {
  trackEvent("exam_answered", args);
}

export function trackExamCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  percentage: number;
  passed: boolean;
}): void {
  trackEvent("exam_completed", args);
}

export function trackTopicPracticeStarted(args: {
  topic: string;
  total: number;
}): void {
  trackEvent("topic_practice_started", args);
}

export function trackTopicPracticeAnswered(args: {
  questionId: string;
  topic: string;
  isCorrect: boolean;
  index: number;
  total: number;
}): void {
  trackEvent("topic_practice_answered", args);
}

export function trackTopicPracticeCompleted(args: {
  topic: string;
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  trackEvent("topic_practice_completed", args);
}

export function trackMistakesStarted(args: { total: number }): void {
  trackEvent("mistakes_started", args);
}

export function trackMistakesAnswered(args: {
  questionId: string;
  topic: string;
  isCorrect: boolean;
  index: number;
  total: number;
}): void {
  trackEvent("mistakes_answered", args);
}

export function trackMistakesCompleted(args: {
  total: number;
  correct: number;
  wrong: number;
  percentage: number;
}): void {
  trackEvent("mistakes_completed", args);
}

export function trackMistakesOpened(args: {
  pendingCount: number;
  topicCount: number;
  resolvedCount: number;
}): void {
  trackEvent("mistakes_opened", args);
}

export function trackMistakesReviewStarted(args: {
  pendingCount: number;
  topicCount: number;
}): void {
  trackEvent("mistakes_review_started", args);
}

export function trackMistakesReviewAnswered(args: {
  questionId: string;
  topicId: string;
  wasCorrect: boolean;
  pendingCountAfter: number;
}): void {
  trackEvent("mistakes_review_answered", args);
}

export function trackMistakesReviewCompleted(args: {
  reviewed: number;
  corrected: number;
  stillPending: number;
}): void {
  trackEvent("mistakes_review_completed", args);
}

export type MistakesCta =
  | "start_review"
  | "retry_pending"
  | "practice"
  | "exam"
  | "topics"
  | "topic_practice";

export function trackMistakesCtaClicked(args: {
  cta: MistakesCta;
  pendingCount: number;
}): void {
  trackEvent("mistakes_cta_clicked", args);
}

export function trackMistakesCleared(args: {
  pendingCountBefore: number;
  resolvedCountBefore: number;
}): void {
  trackEvent("mistakes_cleared", args);
}

export function trackDrivingGameStarted(args: {
  version?: string;
  /** Legacy */
  total?: number;
  /** New foundation */
  totalQuestionsLoaded?: number;
  questionCount?: number;
  correctToWin?: number;
  maxMistakes?: number;
  timerSeconds?: number;
}): void {
  trackEvent("driving_game_started", args);
}

export function trackDrivingGameAnswered(args: {
  version?: string;
  /**
   * Keep legacy fields optional for backward compatibility.
   * New game foundation should prefer outcome/counters instead of question details.
   */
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
  trackEvent("driving_game_answered", args);
}

export function trackDrivingGameCompleted(args: {
  version?: string;
  /**
   * Keep legacy fields optional for backward compatibility.
   * New game foundation should prefer result/counters.
   */
  total?: number;
  correct: number;
  wrong: number;
  percentage?: number;
  passedRoute?: boolean;
  result?: "won" | "lost" | "finished";
  questionsAnswered?: number;
  timed?: boolean;
}): void {
  trackEvent("driving_game_completed", args);
}

export function trackFirstCarQuizStarted(): void {
  trackEvent("first_car_quiz_started");
}

export function trackFirstCarQuizCompleted(args: {
  budget: string;
  useCase: string;
  confidence: string;
  fuel: string;
  priority: string;
  resultIds: string;
}): void {
  trackEvent("first_car_quiz_completed", args);
}

export type FirstCarCtaSource =
  | "hero"
  | "quiz_result"
  | "review_listing_placeholder"
  | "homepage";

export function trackFirstCarCtaClicked(args: {
  source: FirstCarCtaSource;
}): void {
  trackEvent("first_car_cta_clicked", args);
}

export function trackQuestionReported(args: {
  questionId: string;
  topic: string;
  reason: string;
  saved: "remote" | "local";
}): void {
  trackEvent("question_reported", args);
}

export function trackResultCopied(args: {
  context: "practice" | "exam" | "topic" | "mistakes" | "game";
}): void {
  trackEvent("result_copied", args);
}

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
};

type ShareEventBase = ShareAnalyticsContext & {
  source: ShareSource;
  target: ShareTarget;
};

export function trackShareClicked(args: ShareEventBase): void {
  trackEvent("share_clicked", args);
}

export function trackShareCompleted(
  args: ShareEventBase & { method: ShareMethod },
): void {
  trackEvent("share_completed", args);
}

export function trackShareCopied(args: ShareEventBase): void {
  trackEvent("share_copied", args);
}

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

export function trackSeoCtaClicked(args: {
  page: string;
  target: string;
  position: SeoCtaPosition | string;
}): void {
  trackEvent("seo_cta_clicked", args);
}

export type PwaPlatform = "android" | "ios" | "desktop" | "unknown";

export type PwaDisplayMode = "standalone" | "browser" | "unknown";

export type PwaInstallMode = "native_prompt" | "ios_hint";

export type PwaInstallPromptSource =
  | "practice_summary"
  | "exam_summary"
  | "mistakes_summary"
  | "manual";

export function trackPwaInstallPromptShown(args: {
  source: PwaInstallPromptSource;
  platform: PwaPlatform;
  mode: PwaInstallMode;
}): void {
  trackEvent("pwa_install_prompt_shown", args);
}

export function trackPwaInstallPromptClicked(args: {
  source: PwaInstallPromptSource | string;
  platform: PwaPlatform | string;
  mode: PwaInstallMode | string;
}): void {
  trackEvent("pwa_install_prompt_clicked", args);
}

export function trackPwaInstallPromptDismissed(args: {
  source: PwaInstallPromptSource | string;
  platform: PwaPlatform | string;
  mode: PwaInstallMode | string;
}): void {
  trackEvent("pwa_install_prompt_dismissed", args);
}

export function trackPwaInstalled(args: { platform: PwaPlatform | string }): void {
  trackEvent("pwa_installed", args);
}

export function trackPwaLaunched(args: { displayMode: PwaDisplayMode }): void {
  trackEvent("pwa_launched", args);
}

export function trackServiceWorkerRegistered(): void {
  trackEvent("service_worker_registered");
}

export function trackServiceWorkerRegistrationFailed(): void {
  trackEvent("service_worker_registration_failed");
}

export type SeoLandingPageType = "topic" | "question" | "guide" | "data";

export type SeoLandingProperties = {
  page_type: SeoLandingPageType;
  slug: string;
  topic?: string;
};

export function trackSeoLandingViewed(args: SeoLandingProperties): void {
  trackEvent("seo_landing_viewed", args);
}

export function trackSeoMiniTestStarted(args: SeoLandingProperties): void {
  trackEvent("seo_mini_test_started", args);
}

export function trackSeoMiniTestCompleted(
  args: SeoLandingProperties & { total: number; correct: number },
): void {
  trackEvent("seo_mini_test_completed", args);
}

export function trackSeoToFullTestClicked(args: SeoLandingProperties): void {
  trackEvent("seo_to_full_test_clicked", args);
}

export function trackSeoToTopicPracticeClicked(args: SeoLandingProperties): void {
  trackEvent("seo_to_topic_practice_clicked", args);
}

export function trackChallengeCreated(args: {
  total: number;
  wrong: number;
  passed: boolean;
  origin: "exam" | "challenge";
}): void {
  trackEvent("challenge_created", args);
}

export function trackChallengeLandingViewed(args: {
  total: number;
  challenger_wrong: number;
}): void {
  trackEvent("challenge_landing_viewed", args);
}

export function trackChallengeTestStarted(args: { total: number }): void {
  trackEvent("challenge_test_started", args);
}

export function trackChallengeTestCompleted(args: {
  total: number;
  wrong: number;
  passed: boolean;
  beat_challenge: boolean;
}): void {
  trackEvent("challenge_test_completed", args);
}

export function trackPwaInstallPromptAvailable(args: {
  source: PwaInstallPromptSource;
  platform: PwaPlatform;
  mode: PwaInstallMode;
}): void {
  trackEvent("pwa_install_prompt_available", args);
}

export function trackPwaInstallCtaClicked(args: {
  source: PwaInstallPromptSource | string;
  platform: PwaPlatform | string;
  mode: PwaInstallMode | string;
}): void {
  trackEvent("pwa_install_cta_clicked", args);
}

export function trackPwaInstallCompleted(args: {
  platform: PwaPlatform | string;
}): void {
  trackEvent("pwa_install_completed", args);
}
