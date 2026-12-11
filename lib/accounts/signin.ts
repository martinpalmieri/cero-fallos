import "server-only";
import { createAccountClient } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { signupEnabled } from "@/lib/accounts/config";
import {
  ACCOUNT_NOTICE_VERSION,
  authRequestSchema,
} from "@/lib/accounts/contracts";
import {
  accountError,
  accountJson,
  guardAccountMutation,
} from "@/lib/accounts/http";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { activateEnrollment, isEmailApproved } from "@/lib/accounts/enrollment";
import type { AccountNext } from "@/lib/accounts/paths";

export async function handleSignIn(request: Request, verify: boolean) {
  const rejected = guardAccountMutation(request, verify ? "verify" : "code");
  if (rejected) return rejected;
  const body = await readJsonBody(request);
  if (!body.ok) return accountError(body.status);
  const parsed = authRequestSchema.safeParse(body.value);
  if (!parsed.success || (verify && !parsed.data.token))
    return accountError(400);
  try {
    const client = await createAccountClient();
    if (!client) return accountError(503);
    const { email, token } = parsed.data;
    if (!verify) {
      // Public GoTrue signup MUST be disabled in Auth configuration. Only this
      // server path creates accounts: when acquisition is open, or for an email
      // the owner explicitly approved for the private beta. Existing-email
      // failures stay generic.
      if (signupEnabled() || (await isEmailApproved(email))) {
        const admin = getSupabaseAdmin();
        if (!admin) return accountError(503);
        await admin.auth.admin.createUser({
          email,
          email_confirm: false,
          app_metadata: { account_source: "mi-carnet" },
        });
      }
      await client.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false },
      });
      // Same response for new/unknown users, throttles and delivery failures.
      return accountJson({ ok: true });
    }
    const { data, error } = await client.auth.verifyOtp({
      email,
      token: token!,
      type: "email",
    });
    if (
      error ||
      !data.user ||
      !data.user.email_confirmed_at ||
      data.user.is_anonymous
    )
      return accountError(400);
    // RLS hides pending-deletion rows, so "no row" covers missing and pending.
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("*")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (profileError) return accountError(503);
    if (profile) return verified("/mi-carnet");
    if (signupEnabled()) {
      const admin = getSupabaseAdmin();
      if (!admin) return accountError(503);
      const timestamp = new Date().toISOString();
      const { error: insertError } = await admin.from("profiles").upsert(
        {
          user_id: data.user.id,
          eligibility_attested_at: timestamp,
          notice_version: ACCOUNT_NOTICE_VERSION,
          notice_acknowledged_at: timestamp,
        },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
      if (insertError) return accountError(503);
      return verified("/mi-carnet");
    }
    // Private beta: both declarations were received and validated in this same
    // request, and the OTP was just verified, so the approval can be consumed.
    const result = await activateEnrollment(data.user.id);
    if (result === "activated" || result === "active")
      return verified("/mi-carnet");
    if (result === "pending_deletion") return verified("/cuenta");
    // Verified but not (or no longer) approved: a session exists, but there is
    // no profile, so the tracker stays closed. Explain and offer recovery.
    return verified("/acceder/activar");
  } catch {
    console.error("[account] Sign-in unavailable");
    return accountError(503);
  }
}

function verified(next: AccountNext) {
  return accountJson({ ok: true, next });
}
