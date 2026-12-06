"use client";
import { useEffect } from "react";
import { createAccountBrowserClient } from "@/lib/supabase/browser";

export function notifyAccountChange() {
  const channel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("cero-fallos-account")
      : null;
  channel?.postMessage("changed");
  channel?.close();
}
export function SessionSync({
  hasUnsavedChanges = false,
}: {
  hasUnsavedChanges?: boolean;
}) {
  useEffect(() => {
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("cero-fallos-account")
        : null;
    if (channel) channel.onmessage = () => window.location.reload();
    const client = createAccountBrowserClient();
    const subscription = client?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") window.location.replace("/acceder");
    });
    // Revalidate after history restore, tab return or another device revocation.
    const refresh = () => window.location.reload();
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    const focus = () => {
      if (document.visibilityState === "visible" && !hasUnsavedChanges)
        refresh();
    };
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", focus);
    return () => {
      channel?.close();
      subscription?.data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", focus);
    };
  }, [hasUnsavedChanges]);
  return null;
}
