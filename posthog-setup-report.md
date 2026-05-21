<wizard-report>
# PostHog post-wizard report

The wizard has completed a deep integration of PostHog analytics into Cero Fallos, a Next.js 16 (App Router) driving theory practice app. PostHog was added alongside the existing Vercel Analytics setup without replacing it. The integration uses `instrumentation-client.ts` for initialization (the recommended approach for Next.js 15.3+), a reverse proxy via Next.js rewrites to improve ad-blocker resilience, and event captures wired directly into the existing `lib/analytics/events.ts` abstraction layer — meaning every existing event call now fires both Vercel Analytics and PostHog automatically, with no changes needed in individual component files.

| Event | Description | File |
|---|---|---|
| `practice_started` | User starts a quick practice session (10 random questions with immediate feedback) | `lib/analytics/events.ts` |
| `practice_completed` | User finishes a quick practice session; properties: total, correct, wrong, percentage | `lib/analytics/events.ts` |
| `exam_started` | User starts a full DGT-style mock exam (30 questions, 30-minute timer) | `lib/analytics/events.ts` |
| `exam_completed` | User finishes a mock exam; properties: total, correct, wrong, passed, secondsUsed | `lib/analytics/events.ts` |
| `driving_game_started` | User starts the driving game mode (animated driving scene with questions) | `lib/analytics/events.ts` |
| `driving_game_completed` | User finishes the driving game; properties: total, correct, wrong, percentage | `lib/analytics/events.ts` |
| `mistakes_opened` | User opens the mistakes review page; properties: count | `lib/analytics/events.ts` |
| `mistakes_completed` | User completes a mistakes review session; properties: total, correct, wrong | `lib/analytics/events.ts` |
| `topic_practice_started` | User starts a topic-specific practice session; properties: topic, topicLabel, total | `lib/analytics/events.ts` |
| `topic_practice_completed` | User finishes a topic practice session; properties: topic, topicLabel, total, correct, wrong, percentage | `lib/analytics/events.ts` |
| `question_reported` | User reports a question as incorrect or unclear; properties: questionId, reason, remote | `lib/analytics/events.ts` |
| `result_copied` | User copies their result to share it; properties: context (practice/exam/topic/mistakes/game) | `lib/analytics/events.ts` |

## Next steps

We've built some insights and a dashboard for you to keep an eye on user behavior, based on the events we just instrumented:

- [Analytics basics dashboard](/dashboard/696579)
- [Study mode starts over time](/insights/if8Bw53B) — daily trend of all study modes being started
- [Exam completion funnel](/insights/uBoXcRHn) — conversion from exam started to exam completed
- [Unique active users per day](/insights/sk84xO2A) — DAU across practice, exam, and driving game
- [Session completions (started vs completed)](/insights/imJXmrjA) — weekly started vs completed for practice and exam (drop-off)
- [Result sharing rate](/insights/0moREZ8t) — daily trend of users sharing their results

### Agent skill

We've left an agent skill folder in your project. You can use this context for further agent development when using Claude Code. This will help ensure the model provides the most up-to-date approaches for integrating PostHog.

</wizard-report>
