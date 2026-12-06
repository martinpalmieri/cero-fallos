-- Read-only counts. No email, user identifier, IP, token or journey contents.
begin read only;
set local statement_timeout = '15s';
select count(*) as abandoned_accounts_eligible
from auth.users u
where u.raw_app_meta_data ->> 'account_source' = 'mi-carnet'
  and u.email_confirmed_at is null and u.phone_confirmed_at is null
  and u.last_sign_in_at is null and u.created_at < now() - interval '24 hours'
  and not exists (select 1 from public.profiles p where p.user_id = u.id);
select count(*) as pending_deletions,
 count(*) filter (where deletion_requested_at < now() - interval '24 hours') as overdue_investigation,
 count(*) filter (where deletion_requested_at < now() - interval '7 days') as overdue_resolution
from public.profiles where deletion_requested_at is not null;
commit;
