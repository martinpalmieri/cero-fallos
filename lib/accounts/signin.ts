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
      if (signupEnabled()) {
        const admin = getSupabaseAdmin();
        if (!admin) return accountError(503);
        // Public GoTrue signup MUST be disabled in Auth configuration. Only this
        // flagged path creates accounts. Existing-email failures stay generic.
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
    const { data: profile, error: profileError } = await client
      .from("profiles")
      .select("*")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (profileError) return accountError(503);
    if (!profile && signupEnabled()) {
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
    }
    // Missing/pending profiles may still access export/delete, never the tracker.
    return accountJson({ ok: true, next: "/cuenta" });
  } catch {
    console.error("[account] Sign-in unavailable");
    return accountError(503);
  }
}
