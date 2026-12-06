"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { AccountDatabase } from "@/lib/accounts/contracts";

export function createAccountBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createBrowserClient<AccountDatabase>(url, key, {
    cookieOptions: { sameSite: "lax", secure: window.location.protocol === "https:", path: "/" },
  });
}
