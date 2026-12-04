import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { User } from "@supabase/supabase-js";

/** Verify a fresh OTP without replacing the caller's session or accepting a UID. */
export async function deleteAccount(
  user: User,
  token: string,
): Promise<boolean> {
  const admin = getSupabaseAdmin();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!admin || !url || !key || !user.email) return false;
  const verifier = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  const { data, error } = await verifier.auth.verifyOtp({
    email: user.email,
    token,
    type: "email",
  });
  if (error || data.user?.id !== user.id || !data.session) return false;
  const { error: markError } = await admin
    .from("profiles")
    .update({ deletion_requested_at: new Date().toISOString() })
    .eq("user_id", user.id);
  if (markError) return false;
  // Marking first blocks RLS access with old JWTs even if a later call fails.
  const { error: revokeError } = await admin.auth.admin.signOut(
    data.session.access_token,
    "global",
  );
  if (revokeError) return false;
  const { error: deleteError } = await admin.auth.admin.deleteUser(user.id);
  return !deleteError;
}
