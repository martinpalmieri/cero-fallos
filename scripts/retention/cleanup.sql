-- OPERATOR-ONLY maintenance, never a public RPC or automatic hosted migration.
-- Apply only after reviewing dry-run.sql, backup policy and approved scheduler.
-- Each batch is bounded; row locks serialize against concurrent Auth confirmation.
-- Server-owned app_metadata prevents deleting unrelated/legacy Auth accounts.
begin;
set local lock_timeout = '2s';
set local statement_timeout = '15s';
with candidates as (
  select u.id from auth.users u
  where u.raw_app_meta_data ->> 'account_source' = 'mi-carnet'
    and u.email_confirmed_at is null and u.phone_confirmed_at is null
    and u.last_sign_in_at is null
    and u.created_at < now() - interval '24 hours'
    and not exists (select 1 from public.profiles p where p.user_id = u.id)
  order by u.created_at limit 100
  for update of u skip locked
), removed as (
  delete from auth.users u using candidates c where u.id = c.id returning u.id
)
select count(*) as abandoned_accounts_removed from removed;
-- Profiles are server-owned; a pending deletion cannot be canceled by the user.
-- Auth user deletion cascades sessions, profile and private journeys.
with candidates as (
  select u.id from auth.users u
  join public.profiles p on p.user_id = u.id
  where p.deletion_requested_at <= now() - interval '1 hour'
  order by p.deletion_requested_at limit 100
  for update of u, p skip locked
), removed as (
  delete from auth.users u using candidates c where u.id = c.id returning u.id
)
select count(*) as pending_deletions_completed from removed;
commit;
