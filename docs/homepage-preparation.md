# Returning homepage and preparation estimate

A browser with at least one saved correct or incorrect answer sees **Tu preparación** and the recommended next action first. This includes a learner whose saved answers are all for retired questions. The homepage, progress and study remain available without an account. A fresh browser sees the acquisition hero and exam facts first. If hydration misses the short initial display window, the page reveals the server-rendered acquisition order and keeps that order for the current home view. Progress can still fill in when hydration finishes.

The card uses answers saved on this browser for questions currently eligible for public study. Retired, unknown and reference-only IDs and rows with no answer contribute zero evidence. The three measures use these definitions.

- **Precision** is recorded correct attempts divided by recorded correct and incorrect attempts, rounded to the nearest whole percentage point. Repeated answers affect this measure.
- **Bank coverage** is the number of distinct public questions answered divided by the size of the current public bank. The card displays both counts.
- **Estimated preparation** uses distinct public questions answered in at least five topics. Before 30 distinct questions and five distinct topics, the card displays progress toward each minimum and omits the estimate.

Once both minimums are met, let `n` be the distinct public questions answered and `c` the number of those questions without a pending mistake. The displayed value is:

```text
min(99, round(100 × c / (n + 5)))
```

Each distinct question contributes one unit to the evidence count. A question with no historical mistakes contributes one unit to `c`. A question with a pending mistake contributes zero. A successful mistake review records `resolvedAt` and restores that question's unit. A later incorrect answer clears `resolvedAt` and removes the unit until the mistake is resolved again. Additional correct repetitions leave the contribution as it is. The five extra denominator units discount a small sample. Thirty credited questions across five topics give an estimate of 86%. This is an unvalidated study indicator. A complete mock exam lets learners practise under the existing exam format.

The mistakes stat counts distinct public questions ever missed. A mistake-review action requires a pending mistake on a currently public question. The primary recommendation uses the existing review threshold of ten pending questions, or a weak topic that still has a pending question. Weak-topic links lead to topic practice. Resolved misses can still affect attempt accuracy and indicate topics worth practising.

See [returning-session activation](analytics-dashboard.md#returning-homepage-session-activation) for the corresponding measurement.
