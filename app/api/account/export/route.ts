import { exportJourneys } from "@/lib/mi-carnet/export";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getAccountIdentity } from "@/lib/accounts/identity";
import { accountError, accountJson } from "@/lib/accounts/http";

export async function GET() {
  try {
    const identity = await getAccountIdentity();
    if (!identity) return accountError(401);
    const admin = getSupabaseAdmin();
    if (!admin) return accountError(503);
    // Include pending-deletion records for this verified owner only.
    const { data: profile, error } = await admin
      .from("profiles")
      .select(
        "user_id,created_at,eligibility_attested_at,notice_version,notice_acknowledged_at,deletion_requested_at",
      )
      .eq("user_id", identity.user.id)
      .maybeSingle();
    if (error) return accountError(503);
    // Explicit allowlist: no tokens, identities, IPs or arbitrary auth metadata.
    return accountJson(
      {
        version: 1,
        exported_at: new Date().toISOString(),
        account: {
          id: identity.user.id,
          email: identity.user.email,
          created_at: identity.user.created_at,
        },
        profile,
        licence_journeys: await exportJourneys(admin, identity.user.id),
      },
      200,
      {
        "Content-Disposition": 'attachment; filename="cero-fallos-cuenta.json"',
      },
    );
  } catch {
    return accountError(503);
  }
}

import { accountMethodNotAllowed } from "@/lib/accounts/http";
export const POST = () => accountMethodNotAllowed("GET");
export const PUT = () => accountMethodNotAllowed("GET");
export const PATCH = () => accountMethodNotAllowed("GET");
export const DELETE = () => accountMethodNotAllowed("GET");
export const HEAD = () => accountMethodNotAllowed("GET");
export const OPTIONS = () => accountMethodNotAllowed("GET");
