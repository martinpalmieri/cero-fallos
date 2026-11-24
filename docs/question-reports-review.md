## Local fallback: no retry

If `/api/question-reports` is unavailable, the client writes the report to
`localStorage` on that browser only (`cero-fallos:question-reports:v1`).

Those entries are **not** retried, queued, or synced when Supabase returns.
They stay on the device until someone opens `/dev/reports` in the same
browser or clears them. The user-facing copy should not imply that Cero
Fallos will review a local-only report.

## Question reports review workflow (lightweight)

This doc is a small, manual workflow to keep `question_reports` useful.

### Statuses

The database table `public.question_reports` includes a `status` column. Treat it as:

- **new**: newly received, not reviewed yet
- **reviewing**: in progress
- **fixed**: question was corrected (and ideally deployed)
- **dismissed**: report is invalid / not actionable / duplicate

### Weekly classification

Review new Supabase reports once a week. Group them by question and classify each one as:

- `wrong_answer`
- `ambiguous`
- `outdated_regulation`
- `bad_explanation`
- `duplicate`
- `image_problem`
- `other`

The public form still stores the shorter reason set (`wrong_answer`, `confusing`, `outdated`, `typo`, `other`). Map `confusing` to `ambiguous` or `bad_explanation`, and `typo` to `other`, when you review.

Flag a question for manual review when it has 2 or more non-dismissed reports. A high error rate is a separate signal and does not mean the question is wrong. Do not publish an error-rate ranking until there is an anonymous server aggregate with at least 100 answers for that question. Progress today lives in each browser, so there is no public statistic to show.

```sql
select question_id, reason, count(*) as reports
from public.question_reports
where status <> 'dismissed'
group by question_id, reason
having count(*) >= 2
order by reports desc;
```

## Suggested daily flow

- **Triage new reports**: group by `question_id` + `reason`.
- **Fix the question** if the report is valid.
- **Mark status** accordingly (`fixed` or `dismissed`).

### Mark local/debug noise reports

Some reports may come from local development or test runs and should not pollute the real queue.

Example SQL (adjust conditions as needed):

```sql
update public.question_reports
set
  status = 'dismissed',
  note = coalesce(note, '') || '\n[auto] Local/debug report. Ignored for production question review.',
  created_at = created_at
where
  question_id = 'debug-test'
  or lower(coalesce(page_url, '')) like '%localhost%'
  or lower(coalesce(note, '')) like '%debug%'
  or lower(coalesce(note, '')) like '%test%';
```

Notes:

- We currently reuse `note` for the appended review context to avoid adding extra columns.
- If you need a richer workflow later, add dedicated `review_note` / `reviewed_at` columns in a follow-up task and keep the public API insert locked down to `status = 'new'`.

