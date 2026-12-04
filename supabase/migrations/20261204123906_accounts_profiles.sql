-- Additive; question_reports is intentionally untouched.
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  eligibility_attested_at timestamptz not null,
  notice_version text not null check (char_length(notice_version) between 1 and 40),
  notice_acknowledged_at timestamptz not null,
  deletion_requested_at timestamptz,
  constraint valid_attestation check (eligibility_attested_at <= created_at and notice_acknowledged_at <= created_at)
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;
create policy profiles_owner_active_select on public.profiles for select to authenticated
using ((select auth.uid()) = user_id and deletion_requested_at is null);
-- No client INSERT/UPDATE/DELETE: initialization uses a narrow verified server
-- boundary, with server timestamps and fixed notice version, never user metadata.
-- A pending-deletion row is retained if Auth deletion fails. It cannot be restored
-- by initialization and all future owner policies must require an active profile.
