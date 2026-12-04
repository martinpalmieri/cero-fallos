import type { TrackerTables, TrackerFunctions } from "@/lib/mi-carnet/database";
import { z } from "zod";

export const ACCOUNT_NOTICE_VERSION = "2026-12-04";
export const otpSchema = z.string().regex(/^\d{6,8}$/);
export const authRequestSchema = z
  .object({
    email: z
      .email()
      .max(254)
      .transform((value) => value.trim().toLowerCase()),
    eligible: z.literal(true),
    noticeAccepted: z.literal(true),
    token: otpSchema.optional(),
  })
  .strict();
export const deleteRequestSchema = z
  .object({
    token: otpSchema,
    confirmation: z.literal("ELIMINAR"),
  })
  .strict();
export const emptyRequestSchema = z.object({}).strict();

export function isTrustedOrigin(
  origin: string | null,
  configuredOrigin: string | undefined,
): boolean {
  if (!origin || !configuredOrigin) return false;
  try {
    const configured = new URL(configuredOrigin);
    return (
      configured.origin === configuredOrigin && origin === configuredOrigin
    );
  } catch {
    return false;
  }
}

export type Profile = {
  user_id: string;
  created_at: string;
  eligibility_attested_at: string;
  notice_version: string;
  notice_acknowledged_at: string;
  deletion_requested_at: string | null;
};
export type AccountDatabase = {
  public: {
    Tables: TrackerTables & {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "deletion_requested_at"> & {
          created_at?: string;
          deletion_requested_at?: string | null;
        };
        Update: { deletion_requested_at?: string | null };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: TrackerFunctions;
  };
};
