-- Additive slice 02. Do not edit/apply the slice 01 profiles migration again.
-- Structural JSON schema is injected by scripts/generate-tracker-schema.mjs.
create extension if not exists pg_jsonschema with schema extensions;

create table public.mi_carnet_rollout (
  singleton boolean primary key default true check(singleton),
  enabled boolean not null default false
);
insert into public.mi_carnet_rollout(singleton,enabled) values(true,false);
alter table public.mi_carnet_rollout enable row level security;
revoke all on public.mi_carnet_rollout from public,anon,authenticated;
grant select on public.mi_carnet_rollout to authenticated;
grant all on public.mi_carnet_rollout to service_role;
create policy tracker_flag_read on public.mi_carnet_rollout for select to authenticated using(true);

create function public.mc_date_bounds(d jsonb) returns date[]
language plpgsql immutable security invoker set search_path='' as $$
declare v text := d->>'value'; p text := d->>'precision'; first_day date;
begin
  if p='unknown' then
    if v is not null then raise exception 'invalid date'; end if;
    return null;
  end if;
  if p='month' then
    if v is null or v !~ '^\d{4}-\d{2}$' then raise exception 'invalid month'; end if;
    first_day := (v||'-01')::date;
    if to_char(first_day,'YYYY-MM')<>v then raise exception 'invalid month'; end if;
    return array[first_day,(first_day+interval '1 month'-interval '1 day')::date];
  end if;
  if v is null or v !~ '^\d{4}-\d{2}-\d{2}$' or p not in ('exact','estimated') then raise exception 'invalid date'; end if;
  first_day:=v::date;
  if to_char(first_day,'YYYY-MM-DD')<>v then raise exception 'invalid date'; end if;
  return array[first_day,first_day];
end $$;
create function public.mc_date_valid(d jsonb, future_allowed boolean default false) returns boolean
language plpgsql stable security invoker set search_path='' as $$
declare bounds date[];
begin
  bounds:=public.mc_date_bounds(d);
  return bounds is null or (bounds[1]>='1900-01-01'::date and bounds[2]<='2100-12-31'::date and (future_allowed or bounds[1]<=(now() at time zone 'Europe/Madrid')::date));
exception when others then return false;
end $$;
create function public.mc_dates_ordered(a jsonb,b jsonb) returns boolean
language plpgsql immutable security invoker set search_path='' as $$
declare x date[]; y date[];
begin
  x:=public.mc_date_bounds(a); y:=public.mc_date_bounds(b);
  return x is null or y is null or x[1]<=y[2];
exception when others then return false;
end $$;

create function public.mc_document_valid(j jsonb) returns boolean
language plpgsql stable security invoker set search_path='' as $$
declare
  e jsonb; p jsonb; service jsonb; other jsonb; d jsonb; k text; field text; ids text[]:='{}'; services text[]:='{}';
  schema_value constant json := $schema${"$schema":"http://json-schema.org/draft-07/schema#","type":"object","properties":{"schema_version":{"type":"number","const":1},"permit":{"type":"string","const":"B"},"status":{"type":"string","enum":["active","completed","abandoned"]},"mode":{"type":"string","enum":["school","independent","mixed","unknown"]},"province":{"anyOf":[{"type":"string","minLength":1,"maxLength":120},{"type":"null"}]},"municipality":{"anyOf":[{"type":"string","minLength":1,"maxLength":120},{"type":"null"}]},"started":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"obtained":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"expense_coverage":{"type":"object","properties":{"state":{"type":"string","enum":["unknown","partial","complete"]},"reviewed_at":{"anyOf":[{"type":"string","format":"date-time","pattern":"^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"},{"type":"null"}]}},"required":["state","reviewed_at"],"additionalProperties":false},"practice_coverage":{"type":"object","properties":{"state":{"type":"string","enum":["unknown","partial","complete"]},"reviewed_at":{"anyOf":[{"type":"string","format":"date-time","pattern":"^(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))T(?:(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d+)?(?:Z|([+-](?:[01]\\d|2[0-3]):[0-5]\\d)))$"},{"type":"null"}]}},"required":["state","reviewed_at"],"additionalProperties":false},"periods":{"maxItems":50,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"private_label":{"anyOf":[{"type":"string","minLength":1,"maxLength":120},{"type":"null"}]},"province":{"anyOf":[{"type":"string","minLength":1,"maxLength":120},{"type":"null"}]},"municipality":{"anyOf":[{"type":"string","minLength":1,"maxLength":120},{"type":"null"}]},"start":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"end":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false}},"required":["id","private_label","province","municipality","start","end"],"additionalProperties":false}},"milestones":{"maxItems":100,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"kind":{"type":"string","enum":["registration","theory_pass","first_practice","practical_pass","obtained"]},"date":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false}},"required":["id","school_period_id","kind","date"],"additionalProperties":false}},"lessons":{"maxItems":1000,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"date":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"end_date":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"count":{"type":"integer","minimum":1,"maximum":1000},"minutes_per_lesson":{"anyOf":[{"type":"integer","minimum":1,"maximum":480},{"type":"null"}]},"estimated":{"type":"boolean"},"payment_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]}},"required":["id","school_period_id","date","end_date","count","minutes_per_lesson","estimated","payment_id"],"additionalProperties":false}},"payments":{"maxItems":1000,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"date":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"kind":{"type":"string","enum":["paid","quote"]},"category":{"type":"string","enum":["registration","dgt","medical","materials","lesson","lesson_pack","exam","transfer","other"]},"direction":{"type":"string","enum":["payment","refund"]},"amount_cents":{"anyOf":[{"type":"integer","minimum":0,"maximum":100000000},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","unknown"]},"purchased_minutes":{"anyOf":[{"type":"integer","minimum":1,"maximum":480000},{"type":"null"}]}},"required":["id","school_period_id","date","kind","category","direction","amount_cents","precision","purchased_minutes"],"additionalProperties":false}},"exams":{"maxItems":100,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"kind":{"type":"string","enum":["theory","practical"]},"status":{"type":"string","enum":["scheduled","completed","cancelled"]},"scheduled":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"taken":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"result":{"anyOf":[{"type":"string","enum":["pass","fail","no_show","unknown"]},{"type":"null"}]},"payment_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]}},"required":["id","school_period_id","kind","status","scheduled","taken","result","payment_id"],"additionalProperties":false}},"waits":{"maxItems":100,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"kind":{"type":"string","enum":["first_practice","practical_exam"]},"ready":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"requested":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"quoted_from":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"quoted_to":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false},"status":{"type":"string","enum":["active","completed","cancelled"]},"service_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"as_of":{"type":"object","properties":{"value":{"anyOf":[{"type":"string","maxLength":10},{"type":"null"}]},"precision":{"type":"string","enum":["exact","estimated","month","unknown"]}},"required":["value","precision"],"additionalProperties":false}},"required":["id","school_period_id","kind","ready","requested","quoted_from","quoted_to","status","service_id","as_of"],"additionalProperties":false}},"summaries":{"maxItems":102,"type":"array","items":{"type":"object","properties":{"id":{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},"school_period_id":{"anyOf":[{"type":"string","format":"uuid","pattern":"^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$"},{"type":"null"}]},"dimension":{"type":"string","enum":["cost","practice"]},"amount_cents":{"anyOf":[{"type":"integer","minimum":0,"maximum":100000000},{"type":"null"}]},"amount_precision":{"type":"string","enum":["exact","estimated","unknown"]},"count":{"anyOf":[{"type":"integer","minimum":0,"maximum":10000},{"type":"null"}]},"count_precision":{"type":"string","enum":["exact","estimated","unknown"]},"minutes":{"anyOf":[{"type":"integer","minimum":0,"maximum":4800000},{"type":"null"}]},"minutes_precision":{"type":"string","enum":["exact","estimated","unknown"]}},"required":["id","school_period_id","dimension","amount_cents","amount_precision","count","count_precision","minutes","minutes_precision"],"additionalProperties":false}}},"required":["schema_version","permit","status","mode","province","municipality","started","obtained","expense_coverage","practice_coverage","periods","milestones","lessons","payments","exams","waits","summaries"],"additionalProperties":false}$schema$;
begin
  if octet_length(j::text)>524288 or not extensions.jsonb_matches_schema(schema_value,j) then return false; end if;
  if not public.mc_date_valid(j->'started') or not public.mc_date_valid(j->'obtained') or not public.mc_dates_ordered(j->'started',j->'obtained') then return false; end if;
  if j->>'status'<>'completed' and j->'obtained'->>'value' is not null then return false; end if;
  foreach k in array array['periods','milestones','lessons','payments','exams','waits','summaries'] loop
    for e in select value from jsonb_array_elements(j->k) loop
      if e->>'id'=any(ids) then return false; end if;
      ids:=array_append(ids,e->>'id');
      p:=null;
      if e->>'school_period_id' is not null then
        select value into p from jsonb_array_elements(j->'periods') where value->>'id'=e->>'school_period_id';
        if p is null then return false; end if;
      end if;
      -- Validate actual/quoted dates separately; no guessed dates for month/unknown.
      foreach field in array array['date','end_date','start','end','scheduled','taken','ready','requested','quoted_from','quoted_to','as_of'] loop
        if e ? field then
          d:=e->field;
          if not public.mc_date_valid(d,field in ('scheduled','quoted_from','quoted_to') or (k='payments' and e->>'kind'='quote')) then return false; end if;
          if p is not null and field in ('date','end_date','taken') and not (k='payments' and e->>'kind'='quote') then
            if not public.mc_dates_ordered(p->'start',d) or not public.mc_dates_ordered(d,p->'end') then return false; end if;
          end if;
        end if;
      end loop;
      if k='periods' and not public.mc_dates_ordered(e->'start',e->'end') then return false; end if;
      if k='lessons' then
        if not public.mc_dates_ordered(e->'date',e->'end_date') or ((e->>'count')::int>1 and not (e->>'estimated')::boolean) then return false; end if;
      end if;
      if k in ('lessons','exams') and e->>'payment_id' is not null then
        select value into other from jsonb_array_elements(j->'payments') where value->>'id'=e->>'payment_id';
        if other is null or other->>'kind'<>'paid' or other->>'direction'<>'payment' or other->>'school_period_id' is distinct from e->>'school_period_id' then return false; end if;
      end if;
      if k='payments' then
        if (e->>'amount_cents' is null)<>(e->>'precision'='unknown') or (e->>'amount_cents')::bigint=0 then return false; end if;
      end if;
      if k='exams' then
        if e->>'status'='completed' then
          if e->>'result' is null then return false; end if;
        elsif e->>'result' is not null or e->'taken'->>'value' is not null then return false;
        end if;
      end if;
      if k='waits' then
        if not public.mc_dates_ordered(e->'ready',e->'requested') or not public.mc_dates_ordered(e->'quoted_from',e->'quoted_to') then return false; end if;
        if e->>'status'='active' and (not public.mc_dates_ordered(e->'requested',e->'as_of') or not public.mc_dates_ordered(e->'ready',e->'as_of')) then return false; end if;
        if e->>'status'<>'completed' then
          if e->>'service_id' is not null then return false; end if;
        else
          service:=null;
          if e->>'kind'='first_practice' then
            select value into service from jsonb_array_elements(j->'lessons') where value->>'id'=e->>'service_id' and (value->>'count')::int=1;
            d:=service->'date';
          else
            select value into service from jsonb_array_elements(j->'exams') where value->>'id'=e->>'service_id' and value->>'kind'='practical' and value->>'status'='completed' and value->>'result'<>'no_show';
            d:=service->'taken';
          end if;
          if service is null or service->>'school_period_id' is distinct from e->>'school_period_id' or service->>'id'=any(services) then return false; end if;
          services:=array_append(services,service->>'id');
          if not public.mc_dates_ordered(e->'requested',d) or not public.mc_dates_ordered(e->'ready',d) then return false; end if;
        end if;
      end if;
      if k='summaries' then
        if (e->>'amount_cents' is null)<>(e->>'amount_precision'='unknown') or (e->>'count' is null)<>(e->>'count_precision'='unknown') or (e->>'minutes' is null)<>(e->>'minutes_precision'='unknown') then return false; end if;
        if e->>'dimension'='cost' and (e->>'count' is not null or e->>'minutes' is not null) then return false; end if;
        if e->>'dimension'='practice' and e->>'amount_cents' is not null then return false; end if;
        for other in select value from jsonb_array_elements(j->'summaries') where value->>'id'<>e->>'id' and value->>'dimension'=e->>'dimension' loop
          if e->>'school_period_id' is null or other->>'school_period_id' is null or e->>'school_period_id'=other->>'school_period_id' then return false; end if;
        end loop;
        for other in select value from jsonb_array_elements(j->case when e->>'dimension'='cost' then 'payments' else 'lessons' end) loop
          if e->>'dimension'='cost' and other->>'kind'='quote' then continue; end if;
          if e->>'school_period_id' is null or e->>'school_period_id'=other->>'school_period_id' then return false; end if;
        end loop;
      end if;
    end loop;
  end loop;
  return true;
exception when others then return false;
end $$;

create table public.licence_journeys (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.profiles(user_id) on delete cascade,
  document jsonb not null,
  status text generated always as (document->>'status') stored,
  revision integer not null default 1 check(revision>0),
  last_mutation_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_journey_document check(public.mc_document_valid(document))
);
create unique index one_active_licence_journey on public.licence_journeys(user_id) where status='active';
create index licence_journeys_owner_updated on public.licence_journeys(user_id,updated_at desc);
alter table public.licence_journeys enable row level security;
revoke all on public.licence_journeys from public,anon,authenticated;
grant select,insert,update on public.licence_journeys to authenticated;
grant all on public.licence_journeys to service_role;
-- RLS applies to direct REST as well as the invoker RPC. No user metadata.
create policy tracker_owner_select on public.licence_journeys for select to authenticated using (
  user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.deletion_requested_at is null)
  and exists(select 1 from public.mi_carnet_rollout where enabled)
);
create policy tracker_owner_insert on public.licence_journeys for insert to authenticated with check (
  user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.deletion_requested_at is null)
  and exists(select 1 from public.mi_carnet_rollout where enabled)
);
create policy tracker_owner_update on public.licence_journeys for update to authenticated using (
  user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.deletion_requested_at is null)
  and exists(select 1 from public.mi_carnet_rollout where enabled)
) with check (
  user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.user_id=(select auth.uid()) and p.deletion_requested_at is null)
  and exists(select 1 from public.mi_carnet_rollout where enabled)
);

create function public.mc_journey_write_guard() returns trigger
language plpgsql security invoker set search_path='' as $$
declare dimension text; coverage_key text; changed boolean; before_summaries jsonb; after_summaries jsonb;
begin
  if tg_op='UPDATE' then
    if new.id<>old.id or new.user_id<>old.user_id or new.created_at<>old.created_at then raise exception 'immutable identity' using errcode='23514'; end if;
    if new.revision<>old.revision+1 then raise exception 'revision conflict' using errcode='40001'; end if;
  else
    if new.revision<>1 then raise exception 'invalid initial revision' using errcode='23514'; end if;
    new.created_at:=now();
  end if;
  new.updated_at:=now();
  foreach dimension in array array['cost','practice'] loop
    coverage_key:=case when dimension='cost' then 'expense_coverage' else 'practice_coverage' end;
    if tg_op='INSERT' then
      new.document:=jsonb_set(new.document,array[coverage_key],'{"state":"unknown","reviewed_at":null}'::jsonb);
    else
      select coalesce(jsonb_agg(value order by value->>'id'),'[]') into before_summaries from jsonb_array_elements(old.document->'summaries') where value->>'dimension'=dimension;
      select coalesce(jsonb_agg(value order by value->>'id'),'[]') into after_summaries from jsonb_array_elements(new.document->'summaries') where value->>'dimension'=dimension;
      changed:=before_summaries<>after_summaries or (old.document->case when dimension='cost' then 'payments' else 'lessons' end) is distinct from (new.document->case when dimension='cost' then 'payments' else 'lessons' end);
      if changed then
        new.document:=jsonb_set(new.document,array[coverage_key],'{"state":"partial","reviewed_at":null}'::jsonb);
      elsif old.document->coverage_key is distinct from new.document->coverage_key then
        new.document:=jsonb_set(new.document,array[coverage_key,'reviewed_at'],to_jsonb(now()));
      end if;
    end if;
  end loop;
  return new;
end $$;
create trigger guard_licence_journey before insert or update on public.licence_journeys for each row execute function public.mc_journey_write_guard();

create function public.save_licence_journey(p_id uuid,p_expected_revision integer,p_mutation_id uuid,p_document jsonb)
returns setof public.licence_journeys
language plpgsql security invoker set search_path='' as $$
declare current_row public.licence_journeys;
begin
  if auth.uid() is null or p_expected_revision<0 then raise exception 'not permitted' using errcode='42501'; end if;
  select * into current_row from public.licence_journeys where id=p_id for update;
  if found then
    if current_row.last_mutation_id=p_mutation_id then return next current_row; return; end if;
    if current_row.revision<>p_expected_revision then raise exception 'revision conflict' using errcode='40001'; end if;
    update public.licence_journeys set document=p_document,revision=revision+1,last_mutation_id=p_mutation_id where id=p_id returning * into current_row;
  else
    if p_expected_revision<>0 then raise exception 'revision conflict' using errcode='40001'; end if;
    insert into public.licence_journeys(id,user_id,document,last_mutation_id) values(p_id,auth.uid(),p_document,p_mutation_id) on conflict(id) do nothing returning * into current_row;
    if not found then
      select * into current_row from public.licence_journeys where id=p_id;
      if not found or current_row.last_mutation_id<>p_mutation_id then raise exception 'revision conflict' using errcode='40001'; end if;
    end if;
  end if;
  return next current_row;
end $$;

revoke all on function public.mc_date_bounds(jsonb),public.mc_date_valid(jsonb,boolean),public.mc_dates_ordered(jsonb,jsonb),public.mc_document_valid(jsonb),public.mc_journey_write_guard(),public.save_licence_journey(uuid,integer,uuid,jsonb) from public,anon;
grant execute on function public.mc_date_bounds(jsonb),public.mc_date_valid(jsonb,boolean),public.mc_dates_ordered(jsonb,jsonb),public.mc_document_valid(jsonb),public.mc_journey_write_guard(),public.save_licence_journey(uuid,integer,uuid,jsonb) to authenticated,service_role;
