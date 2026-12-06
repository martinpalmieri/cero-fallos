import type { Database } from "@/lib/supabase/database.generated";
export type TrackerTables = Pick<
  Database["public"]["Tables"],
  "licence_journeys" | "mi_carnet_rollout"
>;
export type TrackerFunctions = Pick<
  Database["public"]["Functions"],
  "save_licence_journey"
>;
