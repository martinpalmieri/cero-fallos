import type { Journey, JourneyRow } from "./schema";
// Database contract mirrors the additive migration; regenerate/check against an
// isolated Supabase instance before release. Not claimed as CLI-generated types.
export type TrackerTables = {
  licence_journeys: {
    Row: JourneyRow & { status: Journey["status"] };
    Insert: {
      id: string;
      user_id?: string;
      document: Journey;
      last_mutation_id: string;
      revision?: number;
    };
    Update: {
      document?: Journey;
      revision?: number;
      last_mutation_id?: string;
    };
    Relationships: [];
  };
  mi_carnet_rollout: {
    Row: { singleton: boolean; enabled: boolean };
    Insert: { singleton?: boolean; enabled: boolean };
    Update: { enabled?: boolean };
    Relationships: [];
  };
};
export type TrackerFunctions = {
  save_licence_journey: {
    Args: {
      p_id: string;
      p_expected_revision: number;
      p_mutation_id: string;
      p_document: Journey;
    };
    Returns: Array<JourneyRow & { status: Journey["status"] }>;
  };
};
