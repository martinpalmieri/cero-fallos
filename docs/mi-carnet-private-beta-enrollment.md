# Mi carnet — private-beta enrollment runbook

Status: implemented in code (feedback #008, PR A). **Nothing here has been applied to production.** The migration, deployment, Supabase Auth settings and every user-record step below need the owner's explicit approval.

## Why invitations failed

1. The Supabase **Invite user** email links to Supabase's `/auth/v1/verify`, which signs the person in and redirects to the Site URL with the session tokens in the URL fragment (`#access_token=…&refresh_token=…&type=invite`). The first invite used the old Site URL (`localhost:3000`); the second landed on the production homepage.
2. Cero Fallos only accepts sessions created server-side by its own OTP routes (SSR cookies). Nothing reads the fragment, so the homepage simply rendered and the person stayed signed out of the app.
3. Even after a normal OTP login, `ACCOUNT_SIGNUP_ENABLED=false` meant `/api/account/verify` never created a profile. Without a profile, RLS correctly keeps the tracker closed, so the collaborator had a verified Auth identity and nowhere to go.

A successful invitation therefore proved only that the email address worked. It never established an app session or a profile.

## The procedure in one paragraph

The owner approves an exact email address in `public.beta_enrollments`. That table is only reachable with the service role or the SQL editor, and approvals expire after 14 days by default (30 at most). The invitee opens `/acceder`, enters that email, ticks the 16+ and privacy-notice boxes and receives an 8-digit code. For an approved email the server creates the Auth identity if needed (public signup stays disabled; `shouldCreateUser` stays false). When the code is verified, the same request atomically creates the profile with server timestamps and the current notice version, then deletes the approval. The person lands on `/mi-carnet`. Afterwards they log in normally with a code. **Verifying an email alone never creates a profile:** an unapproved or expired email ends on `/acceder/activar`, which explains the situation, offers a way out (practice without an account, sign out, export or delete) and grants no tracker access.

No invitation links, magic links or URL-borne sessions are part of the flow.

## One-time setup (needs approval, in this order)

1. **Database:** apply `supabase/migrations/20261211120000_beta_enrollments.sql` using the established backup-then-migrate routine ([hosted migration record](mi-carnet-hosted-migration.md)). It is additive: one table and two `security definer` functions, executable by `service_role` only. Existing tables and rows are untouched.
2. **Deploy** the application with `ACCOUNT_SIGNUP_ENABLED=false` unchanged. Enrollment works with public acquisition closed.
3. **Supabase Auth → URL configuration:**
   - Site URL: `https://www.cerofallos.es/acceder` (recommended). The homepage also recovers stray links, so `https://www.cerofallos.es` keeps working, but `/acceder` shows the explanation directly.
   - Redirect URLs: exact production origins only. Remove any `localhost` entry from production.
4. **Supabase Auth → Email templates:**
   - *Invite user*: replace with `supabase/templates/invite.html` (no link, instructions only). This is defence in depth. Do not use **Invite user** for enrollment.
   - *Confirm signup*: must contain `{{ .Token }}` and no link, like *Magic link*. A brand-new invitee is created unconfirmed, so their **first** code uses this template. Check it before the first new invitee; existing owners have only ever received the *Magic link* email.
5. **Revoke exposed invitation sessions** (below).

## Resolve the current collaborator identities

A read-only check on 2026-12-11 found two invited identities with **no** profile, created today at 08:41 and 10:34 UTC. Both are verified, and together they have three live sessions from the invite links. The invitation tokens themselves are single-use and already consumed, but the session tokens they produced were exposed in a URL fragment and must be treated as compromised. They grant no tracker access (no profile, RLS), but revoke them anyway.

Do not delete or recreate these identities. Run in the SQL editor, after approval:

```sql
-- 1. Identify (shows emails only to you, in the dashboard).
select u.id, u.email, u.invited_at, u.last_sign_in_at,
       (select count(*) from auth.sessions s where s.user_id = u.id) as sessions
from auth.users u
where u.invited_at is not null
  and not exists (select 1 from public.profiles p where p.user_id = u.id);

-- 2. Revoke every session of those identities (refresh tokens cascade).
--    Replace the ids. Short-lived access JWTs expire within one hour.
delete from auth.sessions where user_id in ('<uuid-1>', '<uuid-2>');

-- 3. Approve the address(es) the collaborator will actually use.
insert into public.beta_enrollments (email) values (lower(btrim('<email>')))
on conflict (email) do update set approved_at = now(), expires_at = now() + interval '14 days';
```

Then send them the message below. Their next login creates the profile on the **same** Auth UID. If one of the two identities is an unwanted duplicate (e.g. a second address), leave it without approval. It cannot reach the tracker. Delete it later only with the owner's decision, after confirming it has no profile.

## Inviting the next collaborator

Before you start, confirm the [staged release policy](mi-carnet-release-acceptance.md) still allows another genuine user (cap: five) and that today's backup routine has run.

1. **Approve** the exact address they will use:

   ```sql
   insert into public.beta_enrollments (email) values (lower(btrim('persona@example.com')))
   on conflict (email) do update set approved_at = now(), expires_at = now() + interval '14 days';
   ```

2. **Send them this message yourself** (WhatsApp, email, anything; no Supabase invite):

   > ¡Hola! Ya tienes acceso a la beta privada de Mi carnet, en Cero Fallos.
   >
   > 1. Entra en https://www.cerofallos.es/acceder
   > 2. Escribe **este correo**: persona@example.com
   > 3. Marca las dos casillas (16 años o más y aviso de privacidad) y pulsa «Recibir código».
   > 4. Escribe el código de 8 cifras que te llegará por correo (mira también en spam; caduca en 10 minutos).
   >
   > Después irás directamente a Mi carnet. Para volver otro día, repite los pasos 1–4. No hay contraseña.
   >
   > La invitación vale 14 días. Si caduca, avísame y la renuevo.

3. **Confirm** it worked (no personal data in the output):

   ```sql
   select (select count(*) from public.beta_enrollments where email = lower('persona@example.com')) as approval_left,
          exists (select 1 from public.profiles p join auth.users u on u.id = p.user_id
                  where lower(u.email) = lower('persona@example.com') and p.deletion_requested_at is null) as active_profile;
   -- Expected after their first login: approval_left = 0, active_profile = true.
   ```

### Renew, withdraw, tidy up

- Renew an expired approval: run step 1 again.
- Withdraw before use: `delete from public.beta_enrollments where email = lower('persona@example.com');`
- Remove expired approvals (do this whenever you invite someone): `delete from public.beta_enrollments where expires_at <= now();`
- Remove access after activation: the person deletes their account from `/cuenta/eliminar`, or the owner follows the deletion procedure in [accounts](mi-carnet-accounts.md). Consumed approvals are already gone, so a deleted account cannot come back without a new approval.

## What the invitee may see

| Situation | Result |
| --- | --- |
| Approved, first login | Code email → `/mi-carnet` with an active profile |
| Returning member | Code email → `/mi-carnet` (approval no longer needed) |
| Approved, but already signed in without profile | `/acceder/activar` shows the two declarations and an **Activar** button |
| Not approved / wrong address | `/acceder/activar`: "todavía no está en la lista…", sign out, practise without an account, export or delete |
| Approval expired | `/acceder/activar`: "ha caducado… pide que la renueven" |
| Old Supabase invite link, expired or reused | `/acceder?enlace=caducado` with the sign-in form |
| Old invite link, malformed | `/acceder?enlace=invalido` with the sign-in form |
| Old invite link that still works | Tokens dropped unused → `/acceder?enlace=invitacion` with the sign-in form |
| Unknown email requests a code | Same generic "si puedes acceder…" response; no email is sent and no account is created |

## Security properties

- Public registration stays closed: hosted `disable_signup` remains true, `ACCOUNT_SIGNUP_ENABLED` stays false and every OTP request uses `shouldCreateUser: false`. Only the server creates identities, and only for an unexpired approval.
- Approval + verified OTP + the person's own declarations in the same request are all required for a profile. Declarations are never inferred, back-filled or set by the owner. Timestamps are server-side and the notice version is fixed.
- `beta_enrollments` has RLS enabled and no grants for `anon`/`authenticated`. Both functions are `security definer` with an empty `search_path`, and only `service_role` may execute them. No user ID is accepted from the client.
- Activation locks the approval row, is idempotent, never restores a pending deletion and consumes the approval.
- URL-borne tokens are never used. The browser client sets `detectSessionInUrl: false`. `AuthLinkCleanup` removes auth parameters from the address bar before redirecting. Analytics already drops query strings and fragments, and account routes send no analytics.
- Responses to `/api/account/code` are identical for approved, expired and unknown emails.

## Verification

- `pnpm test`: route tests cover approval-gated identity creation, generic responses, activation outcomes, fail-closed provider errors, `/api/account/activate` origin/body/session checks, the `/acceder` link notices and URL classification.
- `ENROLLMENT_TEST_SOCKET=/tmp/… node scripts/test-enrollment-postgres.mjs` against a disposable local PostgreSQL: constraints, status, activation, expiry, unverified/anonymous refusal, email case, consumption, idempotency, pending deletion and denied grants for `anon`/`authenticated`.
- Still required on the real stack after approval: one hosted end-to-end enrollment with a non-owner test address (confirm-signup email shows a code, first login creates the profile, a second login works) on a physical phone.
