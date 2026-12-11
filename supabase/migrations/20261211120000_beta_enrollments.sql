-- Additive. Private-beta enrollment: the owner approves an exact email, the
-- person proves control of it with the existing OTP login and acknowledges the
-- notice/eligibility in that same request, then the server activates a profile.
-- Approval alone never creates a profile; email verification alone never grants
-- tracker access. Rows hold only pending approvals and are deleted on use.
create table public.beta_enrollments (
  email text primary key
    check (email = lower(btrim(email)) and char_length(email) between 3 and 254 and position('@' in email) > 1),
  approved_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '14 days',
  constraint beta_enrollment_window check (expires_at > approved_at and expires_at <= approved_at + interval '30 days')
);
alter table public.beta_enrollments enable row level security;
revoke all on public.beta_enrollments from public, anon, authenticated;
grant select, insert, update, delete on public.beta_enrollments to service_role;
-- No policies: anon/authenticated have no grants. Only server code (service
-- role) and the owner's SQL editor can read or change approvals.

-- Read-only status for a verified identity. 'approved' | 'expired' | 'none'.
create function public.beta_enrollment_status(target_user uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case when e.expires_at > now() then 'approved' else 'expired' end
    from auth.users u
    join public.beta_enrollments e on e.email = lower(btrim(u.email))
    where u.id = target_user
      and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous, false)
  ), 'none');
$$;

-- Atomically consumes an approval and creates the profile with server
-- timestamps. Call ONLY after the same request verified a fresh OTP (or a
-- fresh getUser) for target_user and received both acknowledgements.
-- Returns 'activated' | 'active' | 'pending_deletion' | 'expired' | 'not_approved'.
create function public.activate_beta_enrollment(target_user uuid, target_notice text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  identity_email text;
  approval public.beta_enrollments;
  existing public.profiles;
begin
  if target_notice is null or char_length(target_notice) not between 1 and 40 then
    raise exception 'invalid notice version';
  end if;
  select lower(btrim(u.email)) into identity_email
  from auth.users u
  where u.id = target_user
    and u.email_confirmed_at is not null
    and not coalesce(u.is_anonymous, false);
  if identity_email is null then
    return 'not_approved';
  end if;
  -- Lock the approval first so a concurrent activation is serialised; the
  -- profile read below then sees whatever the other transaction committed.
  select * into approval from public.beta_enrollments e where e.email = identity_email for update;
  select * into existing from public.profiles p where p.user_id = target_user;
  if existing.user_id is not null then
    return case when existing.deletion_requested_at is null then 'active' else 'pending_deletion' end;
  end if;
  if approval.email is null then
    return 'not_approved';
  end if;
  if approval.expires_at <= now() then
    return 'expired';
  end if;
  insert into public.profiles (user_id, eligibility_attested_at, notice_version, notice_acknowledged_at)
  values (target_user, now(), target_notice, now())
  on conflict (user_id) do nothing;
  delete from public.beta_enrollments e where e.email = identity_email;
  return 'activated';
end;
$$;

revoke all on function public.beta_enrollment_status(uuid) from public, anon, authenticated;
revoke all on function public.activate_beta_enrollment(uuid, text) from public, anon, authenticated;
grant execute on function public.beta_enrollment_status(uuid) to service_role;
grant execute on function public.activate_beta_enrollment(uuid, text) to service_role;
