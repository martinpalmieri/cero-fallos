import { createAccountClient } from "@/lib/supabase/server";
import {
  accountError,
  accountJson,
  guardAccountMutation,
} from "@/lib/accounts/http";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { emptyRequestSchema } from "@/lib/accounts/contracts";
export async function POST(request: Request) {
  const rejected = guardAccountMutation(request, "logout");
  if (rejected) return rejected;
  const body = await readJsonBody(request);
  if (!body.ok) return accountError(body.status);
  if (!emptyRequestSchema.safeParse(body.value).success)
    return accountError(400);
  try {
    const client = await createAccountClient();
    if (!client) return accountError(503);
    const { error } = await client.auth.signOut({ scope: "global" });
    return error ? accountError(503) : accountJson({ ok: true });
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
