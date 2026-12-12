# Returning homepage and preparation estimate

A browser with at least one saved correct or incorrect answer sees **Tu preparación** and the recommended next action first. This includes a learner whose saved answers are all for retired questions. The homepage, progress and study remain available without an account. A fresh browser sees the acquisition hero and exam facts first. If hydration misses the short initial display window, the page reveals the server-rendered acquisition order and keeps that order for the current home view. Progress can still fill in when hydration finishes.

The card uses answers saved on this browser for questions currently eligible for public study. Retired, unknown and reference-only IDs and rows with no answer contribute zero evidence. The three measures use these definitions.

- **Precision** is recorded correct attempts divided by recorded correct and incorrect attempts, rounded to the nearest whole percentage point. Repeated answers affect this measure.
- **Bank coverage** is the number of distinct public questions answered divided by the size of the current public bank. The card displays both counts.
- **Estimated preparation** uses distinct public questions answered in at least five topics. Before 30 distinct questions and five distinct topics, the card displays progress toward each minimum and omits the estimate.

Once both minimums are met, let `n` be the distinct public questions answered and `c` the number of those questions with at least one recorded correct answer and zero recorded incorrect answers. The displayed value is:

```text
min(99, round(100 × c / (n + 5)))
```

Each question contributes at most one unit to the numerator and one to the evidence count. A correct retry cannot raise the estimate for an already answered question. A recorded miss disqualifies that question from the numerator, even after a successful review. This is a conservative choice supported by the saved counters. Learners can still improve their precision and clear their pending mistakes. The five extra denominator units discount a small sample. Thirty entirely correct questions across five topics give an estimate of 86%. This is an unvalidated study indicator. The suggested complete mock exam lets learners practise under the existing exam format.

See [returning-session activation](analytics-dashboard.md#returning-homepage-session-activation) for the corresponding measurement.
