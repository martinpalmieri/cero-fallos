import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
// Lifecycle export remains available with rollout disabled and pending deletion.
// This narrowly scoped privileged read is never used for ordinary tracker CRUD.
export async function exportJourneys(admin: SupabaseClient, userId: string) {
  const result = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await admin
      .from("licence_journeys")
      .select("id,revision,created_at,updated_at,document")
      .eq("user_id", userId)
      .order("id")
      .range(offset, offset + 499);
    // Before slice 02 migration exists, slice 01 export must keep working.
    if (error?.code === "42P01" || error?.code === "PGRST205") return [];
    if (error) throw new Error("Export unavailable");
    result.push(...(data ?? []));
    if (!data || data.length < 500) return result;
  }
}
