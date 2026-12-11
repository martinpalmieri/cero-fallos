"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { AccountDatabase } from "@/lib/accounts/contracts";

export function createAccountBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return createBrowserClient<AccountDatabase>(url, key, {
    // Sessions come only from the server OTP routes. Never adopt tokens from a
    // URL (e.g. an invitation link's fragment): they may have been shared.
    auth: { detectSessionInUrl: false },
    cookieOptions: { sameSite: "lax", secure: window.location.protocol === "https:", path: "/" },
  });
}
