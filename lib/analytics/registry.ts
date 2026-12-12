/**
 * Analytics event registry: the only event names and properties that the
 * public site may send to PostHog.
 *
 * TypeScript types are not a privacy boundary, so every payload is validated
 * at runtime by `validateEventProperties()`: unknown keys and invalid values
 * are dropped, and an event that loses a required property is not sent.
 *
 * See docs/analytics.md for trigger definitions and historical semantics.
 */

export type PropSpec =
  | { type: "string"; values: readonly string[] }
  | { type: "string"; pattern: RegExp; max: number }
  | { type: "number"; min?: number; max?: number; int?: boolean }
  | { type: "boolean" };

export type EventSpec = {
  /** Allowed properties. Anything else is dropped. */
  props: Readonly<Record<string, PropSpec>>;
  /** Properties that must survive validation, or the event is dropped. */
  required?: readonly string[];
  /** v2 contract: schema_version, app_version, environment, display_mode are added. */
  v2: boolean;
};

// ---------- Shared enums ----------

export const STUDY_MODES = [
  "exam",
  "practice",
  "topic",
  "mistakes",
  "mini_test",
  "challenge",
] as const;
export type StudyMode = (typeof STUDY_MODES)[number];

export const ENTRY_POINTS = [
  "home",
  "seo",
  "navigation",
  "recommendation",
  "summary",
  "referral",
  "direct",
  "unknown",
] as const;
export type EntryPoint = (typeof ENTRY_POINTS)[number];

export const ANALYTICS_ENVIRONMENTS = [
  "production",
  "preview",
  "development",
  "test",
] as const;
export type AnalyticsEnvironment = (typeof ANALYTICS_ENVIRONMENTS)[number];

export const DISPLAY_MODES = ["browser", "standalone", "unknown"] as const;
export type DisplayMode = (typeof DISPLAY_MODES)[number];

export const EXAM_SUMMARY_CTAS = [
  "review_mistakes",
  "retry",
  "topics",
  "share",
] as const;
export type ExamSummaryCta = (typeof EXAM_SUMMARY_CTAS)[number];

export const SHARE_METHODS = ["native_share", "copy"] as const;
export const SHARE_FAILURE_CATEGORIES = [
  "clipboard_unavailable",
  "clipboard_rejected",
  "native_share_failed",
] as const;
export type ShareFailureCategory = (typeof SHARE_FAILURE_CATEGORIES)[number];

export const SHARE_SOURCES = [
  "practice",
  "exam",
  "game",
  "mistakes",
  "homepage",
  "challenge",
] as const;

export const PWA_PLATFORMS = ["android", "ios", "desktop", "unknown"] as const;
export const PWA_MODES = ["native_prompt", "ios_hint"] as const;
export const PWA_SOURCES = [
  "practice_summary",
  "exam_summary",
  "mistakes_summary",
  "manual",
] as const;
export const PWA_DISMISSAL_TYPES = ["in_app", "browser"] as const;

export const NAVIGATION_SOURCES = ["header", "mobile_menu"] as const;
export const NAVIGATION_PLACEMENTS = ["primary", "secondary"] as const;
export const HOME_SECTIONS = ["hero", "final_cta"] as const;
export const RECOMMENDATION_TYPES = [
  "daily_primary",
  "daily_secondary",
  "weak_topic",
] as const;
export const TOOL_IDS = [
  "trailer_eligibility",
  "exchange_document_checklist",
  "exchange_cost_calculator",
] as const;
export type ToolId = (typeof TOOL_IDS)[number];

/**
 * Foreign licence guides (public editorial pages). Guide ids, page locales
 * and official source ids are fixed lists; see lib/foreign-licences/types.ts,
 * which a unit test keeps in step with these.
 */
export const FOREIGN_GUIDE_IDS = [
  "hub",
  "exchange",
  "eu",
  "no-agreement",
  "ukraine",
  "morocco",
  "argentina",
  "colombia",
  "peru",
  "united-kingdom",
  "venezuela",
  "exchange-appointment",
  "ukraine-verification",
  "exchange-documents",
  "exchange-cost",
  "medical-examination",
  "provisional-licence",
  "exchange-status",
] as const;
export const FOREIGN_GUIDE_LOCALES = ["es", "en", "uk", "ar"] as const;
export const FOREIGN_GUIDE_SOURCE_IDS = [
  "RGC",
  "DGT-VALID",
  "DGT-LIST",
  "DGT-SEDE",
  "DGT-ARPE",
  "DGT-MACO",
  "DGT-DIGITAL",
  "DGT-UA",
  "EU-UA",
  "EU-UA-END",
  "DGT-GB",
  "BOE-GB",
  "GOV-GB",
  "GB-CODE",
  "NI-CODE",
  "BOE-VE",
  "DGT-EU",
  "EU-RECOGNITION",
  "DGT-NEW",
  "DGT-UA-CURRENT",
  "DGT-APPOINT",
  "DGT-MED",
  "DGT-MED-90",
  "DGT-MED-REPORT",
  "DGT-TRACK",
  "DGT-TRACK-INFO",
  "UA-VERIFY",
  "UA-ACCOUNT",
  "UA-CONFIRM",
  "UA-UPDATE",
] as const;
export const ABANDON_REASONS = ["exit", "restart"] as const;
export const FINISH_REASONS = ["submitted", "timeout"] as const;
export const SEO_PAGE_TYPES = ["topic", "question", "guide", "data"] as const;

// ---------- Primitive specs ----------

const count = (max = 1000): PropSpec => ({ type: "number", min: 0, max, int: true });
const bool: PropSpec = { type: "boolean" };
const oneOf = (values: readonly string[]): PropSpec => ({ type: "string", values });

/** Public question ids, same alphabet as challenge tokens accept. */
const questionId: PropSpec = { type: "string", pattern: /^[A-Za-z0-9_-]{1,80}$/, max: 80 };
/** Public topic ids (data/dgt/topics.json) and SEO slugs. */
const slug: PropSpec = { type: "string", pattern: /^[a-z0-9][a-z0-9_-]{0,79}$/, max: 80 };
/** Opaque client-generated identifier (UUID v4 shape). */
const opaqueId: PropSpec = {
  type: "string",
  pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
  max: 36,
};
/** Feature-scoped referral digest: 128 bits as 32 lowercase hex chars. */
const referralId: PropSpec = { type: "string", pattern: /^[0-9a-f]{32}$/, max: 32 };
/**
 * Normalised public route label: a path, optionally with a static in-page
 * anchor. Never a query string. Private roots are rejected separately.
 */
const routeLabel: PropSpec = {
  type: "string",
  pattern: /^\/[a-z0-9/_:-]{0,120}(#[a-z0-9-]{1,40})?$/,
  max: 160,
};
const percentage: PropSpec = { type: "number", min: 0, max: 100, int: true };
const seconds: PropSpec = { type: "number", min: 0, max: 24 * 60 * 60, int: true };
const shortEnum: PropSpec = { type: "string", pattern: /^[a-z0-9_]{1,40}$/, max: 40 };

// ---------- Property groups ----------

export const COMMON_V2_PROPS = {
  schema_version: { type: "number", min: 2, max: 2, int: true },
  app_version: { type: "string", pattern: /^[A-Za-z0-9._-]{1,40}$/, max: 40 },
  environment: oneOf(ANALYTICS_ENVIRONMENTS),
  display_mode: oneOf(DISPLAY_MODES),
} as const satisfies Record<string, PropSpec>;

const STUDY_CONTEXT = {
  attempt_id: opaqueId,
  study_mode: oneOf(STUDY_MODES),
  entry_point: oneOf(ENTRY_POINTS),
} as const satisfies Record<string, PropSpec>;
const STUDY_REQUIRED = ["attempt_id", "study_mode", "entry_point"] as const;

/** Optional attempt context added to legacy study events emitted by v2 code. */
const LEGACY_STUDY_CONTEXT = STUDY_CONTEXT;

const LEGACY_ANSWER = {
  questionId,
  topic: slug,
  isCorrect: bool,
  index: count(100),
  total: count(100),
};

const SEO_LANDING = {
  page_type: oneOf(SEO_PAGE_TYPES),
  slug,
  topic: slug,
};

const SHARE_BASE = {
  source: oneOf(SHARE_SOURCES),
  target: oneOf(SHARE_SOURCES),
  correct: count(100),
  total: count(100),
  wrong: count(100),
  passed: bool,
  share_attempt_id: opaqueId,
  attempt_id: opaqueId,
  referral_id: referralId,
};

const PWA_PROMPT = {
  source: oneOf(PWA_SOURCES),
  platform: oneOf(PWA_PLATFORMS),
  mode: oneOf(PWA_MODES),
};

// ---------- Registry ----------

export const EVENT_REGISTRY = {
  // SDK pageview: only the common v2 properties are added (so post-cutover
  // pageviews can be filtered by schema_version); SDK `$` properties are
  // sanitised separately in beforeSend.
  $pageview: { props: {}, v2: true },

  // ----- v2 study lifecycle -----
  study_session_opened: {
    props: { ...STUDY_CONTEXT, total: count(100), topic: slug, referral_id: referralId },
    required: [...STUDY_REQUIRED, "total"],
    v2: true,
  },
  study_session_activated: {
    props: { ...STUDY_CONTEXT, total: count(100), question_id: questionId, topic: slug, referral_id: referralId },
    required: [...STUDY_REQUIRED, "total", "question_id"],
    v2: true,
  },
  study_answer_finalized: {
    props: {
      ...STUDY_CONTEXT,
      question_id: questionId,
      topic: slug,
      question_index: count(100),
      is_correct: bool,
      total: count(100),
    },
    required: [...STUDY_REQUIRED, "question_id", "topic", "question_index", "is_correct", "total"],
    v2: true,
  },
  study_session_completed: {
    props: {
      ...STUDY_CONTEXT,
      total: count(100),
      answered_count: count(100),
      correct_count: count(100),
      incorrect_answer_count: count(100),
      unanswered_count: count(100),
      duration_seconds: seconds,
      finish_reason: oneOf(FINISH_REASONS),
      passed: bool,
      topic: slug,
      referral_id: referralId,
    },
    required: [
      ...STUDY_REQUIRED,
      "total",
      "answered_count",
      "correct_count",
      "incorrect_answer_count",
      "unanswered_count",
      "duration_seconds",
      "finish_reason",
    ],
    v2: true,
  },
  study_session_abandoned: {
    props: {
      ...STUDY_CONTEXT,
      answered_count: count(100),
      total: count(100),
      duration_seconds: seconds,
      reason: oneOf(ABANDON_REASONS),
      topic: slug,
    },
    required: [...STUDY_REQUIRED, "answered_count", "total", "duration_seconds", "reason"],
    v2: true,
  },

  // ----- Legacy study events (meaning unchanged, optional attempt context added) -----
  practice_started: { props: { total: count(100), ...LEGACY_STUDY_CONTEXT }, v2: true },
  practice_answered: { props: { ...LEGACY_ANSWER, ...LEGACY_STUDY_CONTEXT }, v2: true },
  practice_completed: {
    props: { total: count(100), correct: count(100), wrong: count(100), percentage, ...LEGACY_STUDY_CONTEXT },
    v2: true,
  },
  practice_summary_viewed: {
    props: {
      correct: count(100),
      wrong: count(100),
      total: count(100),
      weakTopicCount: count(100),
      completed: bool,
      ...LEGACY_STUDY_CONTEXT,
    },
    v2: true,
  },
  practice_summary_cta_clicked: {
    props: {
      cta: oneOf(["review_mistakes", "new_practice", "exam", "topics", "share"]),
      correct: count(100),
      wrong: count(100),
      total: count(100),
      ...LEGACY_STUDY_CONTEXT,
    },
    required: ["cta"],
    v2: true,
  },
  exam_started: { props: { total: count(100), ...LEGACY_STUDY_CONTEXT }, v2: true },
  exam_answered: {
    props: {
      questionId,
      topic: slug,
      index: count(100),
      total: count(100),
      ...LEGACY_STUDY_CONTEXT,
      is_answer_change: bool,
      is_selection_correct: bool,
    },
    v2: true,
  },
  exam_completed: {
    props: {
      total: count(100),
      correct: count(100),
      wrong: count(100),
      unanswered: count(100),
      percentage,
      passed: bool,
      ...LEGACY_STUDY_CONTEXT,
      duration_seconds: seconds,
      answered_count: count(100),
      incorrect_answer_count: count(100),
      unanswered_count: count(100),
      finish_reason: oneOf(FINISH_REASONS),
    },
    v2: true,
  },
  exam_summary_viewed: {
    props: { ...STUDY_CONTEXT, total: count(100), wrong: count(100), passed: bool, referral_id: referralId },
    required: [...STUDY_REQUIRED],
    v2: true,
  },
  exam_summary_cta_clicked: {
    props: { ...STUDY_CONTEXT, cta: oneOf(EXAM_SUMMARY_CTAS), referral_id: referralId },
    required: [...STUDY_REQUIRED, "cta"],
    v2: true,
  },
  topic_practice_started: { props: { topic: slug, total: count(100), ...LEGACY_STUDY_CONTEXT }, v2: true },
  topic_practice_answered: { props: { ...LEGACY_ANSWER, ...LEGACY_STUDY_CONTEXT }, v2: true },
  topic_practice_completed: {
    props: {
      topic: slug,
      total: count(100),
      correct: count(100),
      wrong: count(100),
      percentage,
      ...LEGACY_STUDY_CONTEXT,
    },
    v2: true,
  },
  mistakes_opened: {
    props: { pendingCount: count(5000), topicCount: count(200), resolvedCount: count(5000) },
    v2: true,
  },
  mistakes_review_started: {
    props: { pendingCount: count(5000), topicCount: count(200), ...LEGACY_STUDY_CONTEXT },
    v2: true,
  },
  mistakes_review_answered: {
    props: {
      questionId,
      topicId: slug,
      wasCorrect: bool,
      pendingCountAfter: count(5000),
      ...LEGACY_STUDY_CONTEXT,
    },
    v2: true,
  },
  mistakes_review_completed: {
    props: { reviewed: count(5000), corrected: count(5000), stillPending: count(5000), ...LEGACY_STUDY_CONTEXT },
    v2: true,
  },
  mistakes_cta_clicked: {
    props: {
      cta: oneOf(["start_review", "retry_pending", "practice", "exam", "topics", "topic_practice"]),
      pendingCount: count(5000),
    },
    required: ["cta"],
    v2: true,
  },
  mistakes_cleared: {
    props: { pendingCountBefore: count(5000), resolvedCountBefore: count(5000) },
    v2: true,
  },

  // ----- Driving game (route hidden from navigation; legacy, not migrated) -----
  driving_game_started: {
    props: {
      version: shortEnum,
      total: count(100),
      totalQuestionsLoaded: count(5000),
      questionCount: count(100),
      correctToWin: count(100),
      maxMistakes: count(100),
      timerSeconds: count(3600),
    },
    v2: true,
  },
  driving_game_answered: {
    props: {
      version: shortEnum,
      questionId,
      topic: slug,
      isCorrect: bool,
      index: count(100),
      total: count(100),
      questionIndex: count(100),
      selectedOptionId: oneOf(["A", "B"]),
      correctOptionId: oneOf(["A", "B"]),
      outcome: oneOf(["correct", "wrong", "timeout"]),
      correctCount: count(100),
      wrongCount: count(100),
      timeRemainingBucket: oneOf(["0", "1-10", "11-30", "31-45"]),
    },
    v2: true,
  },
  driving_game_completed: {
    props: {
      version: shortEnum,
      total: count(100),
      correct: count(100),
      wrong: count(100),
      percentage,
      passedRoute: bool,
      result: oneOf(["won", "lost", "finished"]),
      questionsAnswered: count(100),
      timed: bool,
    },
    v2: true,
  },

  // ----- First car -----
  first_car_quiz_started: { props: {}, v2: true },
  first_car_quiz_completed: {
    props: {
      budget: shortEnum,
      useCase: shortEnum,
      confidence: shortEnum,
      fuel: shortEnum,
      priority: shortEnum,
      resultIds: { type: "string", pattern: /^[a-z0-9,_-]{0,200}$/, max: 200 },
    },
    v2: true,
  },
  first_car_cta_clicked: {
    props: { source: oneOf(["hero", "quiz_result", "review_listing_placeholder", "homepage"]) },
    v2: true,
  },

  // ----- Question reports (no note text, ever) -----
  question_reported: {
    props: {
      questionId,
      topic: slug,
      reason: shortEnum,
      saved: oneOf(["remote", "local"]),
    },
    v2: true,
  },

  // ----- Sharing -----
  share_clicked: { props: SHARE_BASE, required: ["source", "target", "share_attempt_id"], v2: true },
  share_completed: {
    props: { ...SHARE_BASE, method: oneOf(SHARE_METHODS) },
    required: ["source", "target", "share_attempt_id", "method"],
    v2: true,
  },
  share_cancelled: {
    props: { ...SHARE_BASE, method: oneOf(SHARE_METHODS) },
    required: ["source", "target", "share_attempt_id", "method"],
    v2: true,
  },
  share_failed: {
    props: { ...SHARE_BASE, failure_category: oneOf(SHARE_FAILURE_CATEGORIES) },
    required: ["source", "target", "share_attempt_id", "failure_category"],
    v2: true,
  },

  // ----- SEO acquisition -----
  seo_cta_clicked: {
    props: { page: routeLabel, target: routeLabel, position: shortEnum },
    required: ["page", "target", "position"],
    v2: true,
  },
  seo_landing_viewed: { props: SEO_LANDING, required: ["page_type", "slug"], v2: true },
  seo_mini_test_started: {
    props: { ...SEO_LANDING, attempt_id: opaqueId },
    required: ["page_type", "slug"],
    v2: true,
  },
  seo_mini_test_completed: {
    props: { ...SEO_LANDING, total: count(100), correct: count(100), attempt_id: opaqueId },
    required: ["page_type", "slug"],
    v2: true,
  },
  seo_to_full_test_clicked: { props: SEO_LANDING, required: ["page_type", "slug"], v2: true },
  seo_to_topic_practice_clicked: { props: SEO_LANDING, required: ["page_type", "slug"], v2: true },

  // ----- Product navigation -----
  returning_homepage_viewed: { props: {}, v2: true },
  home_cta_clicked: {
    props: { section: oneOf(HOME_SECTIONS), target: routeLabel },
    required: ["section", "target"],
    v2: true,
  },
  navigation_clicked: {
    props: {
      source: oneOf(NAVIGATION_SOURCES),
      target: routeLabel,
      placement: oneOf(NAVIGATION_PLACEMENTS),
    },
    required: ["source", "target", "placement"],
    v2: true,
  },
  study_mode_selected: {
    props: { study_mode: oneOf(STUDY_MODES), entry_point: oneOf(ENTRY_POINTS) },
    required: ["study_mode", "entry_point"],
    v2: true,
  },
  topic_selected: {
    props: { topic: slug, entry_point: oneOf(ENTRY_POINTS) },
    required: ["topic", "entry_point"],
    v2: true,
  },
  study_recommendation_clicked: {
    props: { recommendation_type: oneOf(RECOMMENDATION_TYPES), target: routeLabel },
    required: ["recommendation_type", "target"],
    v2: true,
  },
  tool_started: {
    props: { tool_id: oneOf(TOOL_IDS), entry_point: oneOf(ENTRY_POINTS), tool_attempt_id: opaqueId },
    required: ["tool_id", "entry_point", "tool_attempt_id"],
    v2: true,
  },
  tool_completed: {
    props: { tool_id: oneOf(TOOL_IDS), tool_attempt_id: opaqueId, duration_seconds: seconds },
    required: ["tool_id", "tool_attempt_id", "duration_seconds"],
    v2: true,
  },
  // Click on a guide's primary or secondary official CTA (not citations).
  // A click, not a completed procedure. No URL, query or user detail.
  foreign_guide_official_link_clicked: {
    props: {
      guide_id: oneOf(FOREIGN_GUIDE_IDS),
      locale: oneOf(FOREIGN_GUIDE_LOCALES),
      source_id: oneOf(FOREIGN_GUIDE_SOURCE_IDS),
    },
    required: ["guide_id", "locale", "source_id"],
    v2: true,
  },

  // ----- Challenges -----
  challenge_created: {
    props: {
      total: count(100),
      wrong: count(100),
      passed: bool,
      origin: oneOf(["exam", "challenge"]),
    },
    v2: true,
  },
  challenge_available: {
    props: {
      attempt_id: opaqueId,
      origin: oneOf(["exam", "challenge"]),
      referral_id: referralId,
      total: count(100),
    },
    required: ["attempt_id", "origin"],
    v2: true,
  },
  challenge_landing_viewed: {
    props: { total: count(100), challenger_wrong: count(100), referral_id: referralId },
    v2: true,
  },
  challenge_test_started: {
    props: { total: count(100), referral_id: referralId, attempt_id: opaqueId, entry_point: oneOf(ENTRY_POINTS) },
    v2: true,
  },
  challenge_test_completed: {
    props: {
      total: count(100),
      wrong: count(100),
      passed: bool,
      beat_challenge: bool,
      referral_id: referralId,
      attempt_id: opaqueId,
      correct: count(100),
      duration_seconds: seconds,
      answered_count: count(100),
      incorrect_answer_count: count(100),
      unanswered_count: count(100),
      finish_reason: oneOf(FINISH_REASONS),
    },
    v2: true,
  },

  // ----- PWA -----
  pwa_install_prompt_shown: { props: PWA_PROMPT, v2: true },
  pwa_install_cta_clicked: { props: PWA_PROMPT, v2: true },
  pwa_install_prompt_accepted: { props: PWA_PROMPT, v2: true },
  pwa_install_prompt_dismissed: {
    props: { ...PWA_PROMPT, dismissal_type: oneOf(PWA_DISMISSAL_TYPES) },
    v2: true,
  },
  pwa_install_instructions_viewed: { props: PWA_PROMPT, v2: true },
  pwa_install_confirmed: { props: { platform: oneOf(PWA_PLATFORMS) }, v2: true },
  pwa_launched: {
    props: { displayMode: oneOf(DISPLAY_MODES), platform: oneOf(PWA_PLATFORMS) },
    v2: true,
  },
  service_worker_registered: { props: {}, v2: true },
  service_worker_registration_failed: { props: {}, v2: true },
} as const satisfies Record<string, EventSpec>;

export type AnalyticsEventName = keyof typeof EVENT_REGISTRY;

/**
 * Names that existed historically but are no longer emitted. Kept for the
 * documentation inventory; the runtime rejects them like any unknown name.
 */
export const RETIRED_EVENTS = [
  "mistakes_started",
  "mistakes_answered",
  "mistakes_completed",
  "result_copied",
  "share_copied",
  "pwa_install_prompt_available",
  "pwa_install_prompt_clicked",
  "pwa_installed",
  "pwa_install_completed",
] as const;

export function isRegisteredEvent(name: string): name is AnalyticsEventName {
  return Object.prototype.hasOwnProperty.call(EVENT_REGISTRY, name);
}

export function isValidValue(spec: PropSpec, value: unknown): boolean {
  switch (spec.type) {
    case "boolean":
      return typeof value === "boolean";
    case "number":
      if (typeof value !== "number" || !Number.isFinite(value)) return false;
      if (spec.int && !Number.isInteger(value)) return false;
      if (spec.min !== undefined && value < spec.min) return false;
      if (spec.max !== undefined && value > spec.max) return false;
      return true;
    case "string":
      if (typeof value !== "string") return false;
      if ("values" in spec) return spec.values.includes(value);
      return value.length <= spec.max && spec.pattern.test(value);
  }
}

export type ValidationResult =
  | { ok: true; properties: Record<string, string | number | boolean>; dropped: string[] }
  | { ok: false; reason: "unknown_event" | "missing_required"; dropped: string[] };

/**
 * Builds the outgoing custom properties from an explicit allowlist.
 * Returns only allowlisted, valid values. Values are never echoed into
 * `dropped`, only key names.
 */
export function validateEventProperties(
  name: string,
  input: Readonly<Record<string, unknown>> | undefined,
): ValidationResult {
  if (!isRegisteredEvent(name)) {
    return { ok: false, reason: "unknown_event", dropped: [] };
  }
  const spec: EventSpec = EVENT_REGISTRY[name];
  const allowed: Record<string, PropSpec> = spec.v2
    ? { ...COMMON_V2_PROPS, ...spec.props }
    : { ...spec.props };
  const properties: Record<string, string | number | boolean> = {};
  const dropped: string[] = [];

  for (const [key, value] of Object.entries(input ?? {})) {
    if (value === undefined) continue;
    const propSpec = Object.prototype.hasOwnProperty.call(allowed, key)
      ? allowed[key]
      : undefined;
    if (!propSpec || !isValidValue(propSpec, value)) {
      dropped.push(key);
      continue;
    }
    properties[key] = value as string | number | boolean;
  }

  for (const key of spec.required ?? []) {
    if (!(key in properties)) {
      return { ok: false, reason: "missing_required", dropped };
    }
  }

  return { ok: true, properties, dropped };
}

export function allowedPropertyKeys(name: AnalyticsEventName): string[] {
  const spec: EventSpec = EVENT_REGISTRY[name];
  return Object.keys(spec.v2 ? { ...COMMON_V2_PROPS, ...spec.props } : spec.props);
}
