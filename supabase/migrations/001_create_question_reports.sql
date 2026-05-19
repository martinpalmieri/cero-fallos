create table if not exists public.question_reports (
  id uuid primary key default gen_random_uuid(),
  question_id text not null,
  reason text not null check (
    reason in ('wrong_answer', 'confusing', 'typo', 'outdated', 'other')
  ),
  note text,
  source_type text,
  source_title text,
  page_url text,
  user_agent text,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (
    status in ('new', 'reviewing', 'fixed', 'dismissed')
  )
);

alter table public.question_reports enable row level security;

-- No public select policy.
-- Reports should be inserted through the server route using the service role key.
