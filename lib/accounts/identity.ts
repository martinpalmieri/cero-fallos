import "server-only";
import { createAccountClient } from "@/lib/supabase/server";

export async function getAccountIdentity(readOnly = false) {
  const client = await createAccountClient(readOnly);
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (
    error ||
    !data.user ||
    data.user.is_anonymous ||
    !data.user.email_confirmed_at
  )
    return null;
  return { client, user: data.user };
}
export async function getAccountState(readOnly = false) {
  const identity = await getAccountIdentity(readOnly);
  if (!identity) return null;
  const { data, error } = await identity.client
    .from("profiles")
    .select("*")
    .eq("user_id", identity.user.id)
    .maybeSingle();
  if (error) throw new Error("Account unavailable");
  return { ...identity, profile: data && !data.deletion_requested_at ? data : null };
}

export async function getActiveAccount(readOnly = false) {
  const account = await getAccountState(readOnly);
  if (!account?.profile) return null;
  return { ...account, profile: account.profile };
}
