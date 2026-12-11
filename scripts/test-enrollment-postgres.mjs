// Private-beta enrollment SQL checks. Run ONLY against a disposable local
// PostgreSQL started for this purpose (never a hosted project):
//   ENROLLMENT_TEST_SOCKET=/tmp/enroll-pg ENROLLMENT_TEST_PORT=55440 \
//     node scripts/test-enrollment-postgres.mjs
// It creates stub auth.users/roles, applies the profiles and enrollment
// migrations, and checks activation, expiry, verification, grants and RLS.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const socket = process.env.ENROLLMENT_TEST_SOCKET;
if (!socket?.startsWith("/tmp/"))
  throw new Error("Requires an explicitly configured disposable /tmp socket");
const base = ["-h", socket, "-p", process.env.ENROLLMENT_TEST_PORT ?? "55440", "-U", "postgres", "-v", "ON_ERROR_STOP=1", "-At", "-q"];
const psql = (sql, database = "postgres") =>
  execFileSync("psql", [...base, "-d", database, "-c", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const db = `enrollment_${process.pid}`;
psql(`create database ${db}`);
const run = (sql) => psql(sql, db);
const fails = (sql, pattern) => assert.throws(() => run(sql), pattern);
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const as = (role, sql) => run(`set role ${role}; ${sql}`);
const activate = (n) => as("service_role", `select public.activate_beta_enrollment('${uid(n)}','2026-12-05')`);
try {
  run(`do $$ begin
    if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin; end if;
    if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin bypassrls; end if;
  end $$;
  create schema auth;
  create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz, is_anonymous boolean default false);
  create function auth.uid() returns uuid language sql stable as $f$ select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid $f$;
  grant usage on schema auth, public to anon, authenticated, service_role;`);
  for (const file of ["20261204123906_accounts_profiles.sql", "20261211120000_beta_enrollments.sql"])
    run(readFileSync(`supabase/migrations/${file}`, "utf8"));
  run(`insert into auth.users values
    ('${uid(1)}','invitee@example.test',now(),false),
    ('${uid(2)}','stranger@example.test',now(),false),
    ('${uid(3)}','unverified@example.test',null,false),
    ('${uid(4)}','late@example.test',now(),false),
    ('${uid(5)}','Mixed@Example.test',now(),false),
    ('${uid(6)}','anon@example.test',now(),true);
  insert into public.beta_enrollments(email) values ('invitee@example.test'),('unverified@example.test'),('mixed@example.test'),('anon@example.test');
  insert into public.beta_enrollments(email, approved_at, expires_at) values ('late@example.test', now()-interval '20 days', now()-interval '6 days');`);

  fails(`insert into public.beta_enrollments(email) values (' Upper@x.test')`, /check constraint/);
  fails(`insert into public.beta_enrollments(email, expires_at) values ('w@x.test', now()+interval '60 days')`, /beta_enrollment_window/);

  assert.equal(as("service_role", `select public.beta_enrollment_status('${uid(1)}')`), "approved");
  assert.equal(as("service_role", `select public.beta_enrollment_status('${uid(2)}')`), "none");
  assert.equal(as("service_role", `select public.beta_enrollment_status('${uid(3)}')`), "none");
  assert.equal(as("service_role", `select public.beta_enrollment_status('${uid(4)}')`), "expired");

  assert.equal(activate(2), "not_approved", "verified email alone grants nothing");
  assert.equal(activate(3), "not_approved", "unverified identity cannot activate");
  assert.equal(activate(6), "not_approved", "anonymous identity cannot activate");
  assert.equal(activate(4), "expired");
  assert.equal(activate(1), "activated");
  assert.equal(activate(1), "active", "idempotent");
  assert.equal(activate(5), "activated", "Auth email case is normalised");
  assert.equal(run(`select count(*) from public.profiles`), "2");
  assert.equal(run(`select notice_version || '|' || (eligibility_attested_at = notice_acknowledged_at) from public.profiles where user_id='${uid(1)}'`), "2026-12-05|true");
  assert.equal(run(`select count(*) from public.beta_enrollments where email in ('invitee@example.test','mixed@example.test')`), "0", "approval is consumed");

  run(`update public.profiles set deletion_requested_at=now() where user_id='${uid(1)}';
       insert into public.beta_enrollments(email) values ('invitee@example.test');`);
  assert.equal(activate(1), "pending_deletion", "a pending deletion is never restored");
  assert.equal(run(`select deletion_requested_at is not null from public.profiles where user_id='${uid(1)}'`), "t");

  for (const role of ["anon", "authenticated"]) {
    const prefix = role === "authenticated" ? `set request.jwt.claim.sub='${uid(2)}';` : "";
    fails(`set role ${role}; ${prefix} select * from public.beta_enrollments`, /permission denied/);
    fails(`set role ${role}; ${prefix} insert into public.beta_enrollments(email) values ('evil@x.test')`, /permission denied/);
    fails(`set role ${role}; ${prefix} select public.activate_beta_enrollment('${uid(2)}','x')`, /permission denied/);
    fails(`set role ${role}; ${prefix} select public.beta_enrollment_status('${uid(1)}')`, /permission denied/);
  }
  console.log("enrollment SQL checks passed");
} finally {
  psql(`drop database if exists ${db}`);
}
