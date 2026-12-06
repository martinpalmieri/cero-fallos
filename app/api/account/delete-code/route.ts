import { getAccountIdentity } from "@/lib/accounts/identity";
import {
  accountError,
  accountJson,
  guardAccountMutation,
} from "@/lib/accounts/http";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { emptyRequestSchema } from "@/lib/accounts/contracts";
export async function POST(request: Request) {
  const rejected = guardAccountMutation(request, "delete-code");
  if (rejected) return rejected;
  const body = await readJsonBody(request);
  if (!body.ok) return accountError(body.status);
  if (!emptyRequestSchema.safeParse(body.value).success)
    return accountError(400);
  try {
    const identity = await getAccountIdentity();
    if (!identity?.user.email) return accountError(401);
    const { error } = await identity.client.auth.signInWithOtp({
      email: identity.user.email,
      options: { shouldCreateUser: false },
    });
    return error ? accountError(429) : accountJson({ ok: true });
  } catch {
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
