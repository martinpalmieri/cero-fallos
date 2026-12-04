import { getAccountPublicEnvironment } from "@/lib/accounts/config";
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { AccountDatabase } from "@/lib/accounts/contracts";

/** Per request. Pages are read-only; proxy refreshes their cookies. Handlers must write them. */
export async function createAccountClient(readOnly = false) {
  const config = getAccountPublicEnvironment();
  if (!config) return null;
  const { url, key } = config;
  const jar = await cookies();
  return createServerClient<AccountDatabase>(url, key, {
    cookieOptions: {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        if (readOnly) return;
        for (const { name, value, options } of values)
          jar.set(name, value, options);
      },
    },
  });
}
