import { getAccountIdentity } from "@/lib/accounts/identity";
import { deleteAccount } from "@/lib/accounts/delete";
import { deleteRequestSchema } from "@/lib/accounts/contracts";
import {
  accountError,
  accountJson,
  guardAccountMutation,
} from "@/lib/accounts/http";
import { readJsonBody } from "@/lib/http/readJsonBody";
export async function POST(request: Request) {
  const rejected = guardAccountMutation(request, "delete");
  if (rejected) return rejected;
  const body = await readJsonBody(request);
  if (!body.ok) return accountError(body.status);
  const parsed = deleteRequestSchema.safeParse(body.value);
  if (!parsed.success) return accountError(400);
  try {
    const identity = await getAccountIdentity();
    if (!identity) return accountError(401);
    if (!(await deleteAccount(identity.user, parsed.data.token)))
      return accountError(503);
    await identity.client.auth.signOut({ scope: "local" });
    return accountJson({ ok: true, state: "deleted" });
  } catch {
    console.error("[account] Deletion incomplete");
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
