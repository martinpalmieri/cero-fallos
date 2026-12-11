import { getAccountIdentity } from "@/lib/accounts/identity";
import {
  accountError,
  accountJson,
  guardAccountMutation,
} from "@/lib/accounts/http";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { activationRequestSchema } from "@/lib/accounts/contracts";
import { activateEnrollment } from "@/lib/accounts/enrollment";

/**
 * For a signed-in person without a profile whose email the owner has approved
 * (e.g. approved after they first signed in). Requires a fresh getUser and
 * both declarations in this request. No user ID is accepted from the client.
 */
export async function POST(request: Request) {
  const rejected = guardAccountMutation(request, "activate");
  if (rejected) return rejected;
  const body = await readJsonBody(request);
  if (!body.ok) return accountError(body.status);
  if (!activationRequestSchema.safeParse(body.value).success)
    return accountError(400);
  try {
    const identity = await getAccountIdentity();
    if (!identity) return accountError(401);
    const result = await activateEnrollment(identity.user.id);
    if (result === "activated" || result === "active")
      return accountJson({ ok: true, next: "/mi-carnet" });
    if (result === "pending_deletion")
      return accountJson({ ok: true, next: "/cuenta" });
    // Not approved or approval expired: same generic refusal.
    return accountError(403);
  } catch {
    console.error("[account] Activation unavailable");
    return accountError(503);
  }
}

import { accountMethodNotAllowed } from "@/lib/accounts/http";
export const GET = () => accountMethodNotAllowed("POST");
export const PUT = () => accountMethodNotAllowed("POST");
export const PATCH = () => accountMethodNotAllowed("POST");
export const DELETE = () => accountMethodNotAllowed("POST");
export const HEAD = () => accountMethodNotAllowed("POST");
export const OPTIONS = () => accountMethodNotAllowed("POST");
