import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let adminClient: SupabaseClient | null | undefined;

/** Project URL only — no `/rest/v1` suffix (the client adds that). */
function normalizeSupabaseUrl(url: string): string {
  return url.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/$/, "");
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (adminClient !== undefined) {
    return adminClient;
  }

  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!rawUrl || !serviceRoleKey) {
    adminClient = null;
    return null;
  }

  const url = normalizeSupabaseUrl(rawUrl);

  adminClient = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });

  return adminClient;
}
