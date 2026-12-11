import "server-only";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { ACCOUNT_NOTICE_VERSION } from "@/lib/accounts/contracts";

/**
 * Private-beta enrollment. The owner approves an exact email in
 * `public.beta_enrollments` (service role only). Approval lets the server
 * create the Auth identity and, after a verified OTP plus the person's own
 * acknowledgements, a profile. It is consumed on activation.
 */
export const activationResultSchema = z.enum([
  "activated",
  "active",
  "pending_deletion",
  "expired",
  "not_approved",
]);
export type ActivationResult = z.infer<typeof activationResultSchema>;
export const enrollmentStatusSchema = z.enum(["approved", "expired", "none"]);
export type EnrollmentStatus = z.infer<typeof enrollmentStatusSchema>;

/** True only for an unexpired approval of this exact (normalised) email. */
export async function isEmailApproved(email: string): Promise<boolean> {
  // Fails closed: any configuration or provider error means "not approved".
  try {
    const admin = getSupabaseAdmin();
    if (!admin) return false;
    const { data, error } = await admin
      .from("beta_enrollments")
      .select("expires_at")
      .eq("email", email)
      .maybeSingle();
    if (error || !data) return false;
    const expires = Date.parse(String(data.expires_at));
    return Number.isFinite(expires) && expires > Date.now();
  } catch {
    return false;
  }
}

/**
 * Atomically creates the profile and consumes the approval. Callers must have
 * verified the identity in this same request and received both declarations.
 */
export async function activateEnrollment(
  userId: string,
): Promise<ActivationResult> {
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Enrollment unavailable");
  const { data, error } = await admin.rpc("activate_beta_enrollment", {
    target_user: userId,
    target_notice: ACCOUNT_NOTICE_VERSION,
  });
  if (error) throw new Error("Enrollment unavailable");
  return activationResultSchema.parse(data);
}

export async function getEnrollmentStatus(
  userId: string,
): Promise<EnrollmentStatus> {
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Enrollment unavailable");
  const { data, error } = await admin.rpc("beta_enrollment_status", {
    target_user: userId,
  });
  if (error) throw new Error("Enrollment unavailable");
  return enrollmentStatusSchema.parse(data);
}
