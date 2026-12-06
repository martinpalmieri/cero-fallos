import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccountDatabase } from "@/lib/accounts/contracts";
import { journeyRowSchema, type JourneyRow } from "./schema";
const columns =
  "id,user_id,revision,last_mutation_id,created_at,updated_at,document";
export async function listJourneys(
  client: SupabaseClient<AccountDatabase>,
): Promise<JourneyRow[]> {
  const journeys: JourneyRow[] = [];
  // Read every page: old completed journeys must not silently disappear.
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await client
      .from("licence_journeys")
      .select(columns)
      .order("id")
      .range(offset, offset + 99);
    if (error) throw new Error("Tracker unavailable");
    const page = journeyRowSchema.array().parse(data);
    journeys.push(...page);
    if (page.length < 100) break;
  }
  return journeys.sort((a, b) => b.updated_at.localeCompare(a.updated_at));
}
export async function trackerAvailable(
  client: SupabaseClient<AccountDatabase>,
): Promise<boolean> {
  if (process.env.MI_CARNET_ENABLED !== "true") return false;
  const { data, error } = await client
    .from("mi_carnet_rollout")
    .select("enabled")
    .eq("singleton", true)
    .maybeSingle();
  if (error) throw new Error("Tracker unavailable");
  return data?.enabled === true;
}
