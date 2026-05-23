import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

let adminClient: SupabaseClient | null | undefined;

/** Project URL only — no `/rest/v1` suffix (the client adds that). */
function normalizeSupabaseUrl(url: string): string {
  return url.trim().replace(/\/rest\/v1\/?$/i, "").replace(/\/$/, "");
}

export function getSupabaseAdmin(): SupabaseClient | null {
  if (adminClient !== undefined) {
    return adminClient;
  }

  const rawUrl = env.supabaseUrl;
  const serviceRoleKey = env.supabaseServiceRoleKey;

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
