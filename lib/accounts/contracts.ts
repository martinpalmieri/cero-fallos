import type { Database } from "@/lib/supabase/database.generated";
import { z } from "zod";

export const ACCOUNT_NOTICE_VERSION = "2026-12-05";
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
export const activationRequestSchema = z
  .object({
    eligible: z.literal(true),
    noticeAccepted: z.literal(true),
  })
  .strict();
export const emptyRequestSchema = z.object({}).strict();
/** "local" ends this browser's session; "global" (the default) every session. */
export const logoutRequestSchema = z
  .object({ scope: z.enum(["local", "global"]).optional() })
  .strict();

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

// Generated from the real isolated Supabase migration replay. JSONB documents
// are narrowed by Zod at the repository/API boundary, not by an unchecked cast.
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type AccountDatabase = Database;
