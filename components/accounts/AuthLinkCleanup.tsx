"use client";
import { useEffect } from "react";
import { classifyAuthLink, stripAuthParams } from "@/lib/accounts/authLink";

/**
 * Drops Supabase link tokens/errors from the URL without using them and sends
 * the person to the OTP sign-in screen with an explanation. Renders nothing.
 */
export function AuthLinkCleanup() {
  useEffect(() => {
    const { hash, search, pathname } = window.location;
    const state = classifyAuthLink(hash, search);
    if (!state) return;
    // Remove tokens from the address bar and history entry first.
    window.history.replaceState(
      null,
      "",
      `${pathname}${stripAuthParams(search)}`,
    );
    window.location.replace(`/acceder?enlace=${state}`);
  }, []);
  return null;
}
