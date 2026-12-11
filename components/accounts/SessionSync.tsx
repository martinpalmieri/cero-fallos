"use client";
// Keeps an open private page honest about the session without reloading it.
//
// - Returning to the tab, restoring the page from history or coming back
//   online asks the server again (router.refresh): the page's server
//   components re-run getUser(), so an expired, revoked or signed-out session
//   redirects or drops the private content, and fresh data replaces the old.
//   Client state (scroll, open sheets, typed input) survives, which a
//   full-document reload did not.
// - Signing out or switching account still leaves with a full navigation:
//   that also empties the in-memory router cache of private pages, so Back
//   cannot show them again.
// - Nothing is revalidated while a form has unsaved changes; saving answers
//   401 if the session ended meanwhile, without losing the input.
import { startTransition, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createAccountBrowserClient } from "@/lib/supabase/browser";

const CHANNEL = "cero-fallos-account";
export type AccountChange = "signed-in" | "signed-out";
type ChangeMessage = { type: AccountChange; from: string };
/** Revalidation triggers often fire together (visibilitychange + pageshow). */
export const REVALIDATE_GAP_MS = 5_000;

/** Lets this tab ignore the messages it sent itself. */
const tabId =
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : String(Math.random());

export function notifyAccountChange(type: AccountChange = "signed-in") {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage({ type, from: tabId } satisfies ChangeMessage);
  channel.close();
}

/** What an open private page does when another tab changes the account. */
export function actionForMessage(
  data: unknown,
  ownTab: string = tabId,
): "leave" | "reload" | "ignore" {
  if (!data || typeof data !== "object") return "reload";
  const { type, from } = data as Partial<ChangeMessage>;
  if (from === ownTab) return "ignore";
  // Another tab signed out (this device or all) or deleted the account.
  if (type === "signed-out") return "leave";
  // Another tab signed in, possibly as someone else: start this page afresh.
  return "reload";
}

export function SessionSync({
  hasUnsavedChanges = false,
}: {
  hasUnsavedChanges?: boolean;
}) {
  const router = useRouter();
  const unsaved = useRef(hasUnsavedChanges);
  useEffect(() => {
    unsaved.current = hasUnsavedChanges;
  }, [hasUnsavedChanges]);

  useEffect(() => {
    const leave = () => window.location.replace("/acceder");
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel(CHANNEL)
        : null;
    if (channel)
      channel.onmessage = (event: MessageEvent) => {
        const action = actionForMessage(event.data);
        if (action === "leave") leave();
        else if (action === "reload") window.location.reload();
      };
    const client = createAccountBrowserClient();
    const subscription = client?.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") leave();
    });

    let last = 0;
    const revalidate = (force = false) => {
      if (unsaved.current) return;
      if (typeof navigator !== "undefined" && navigator.onLine === false)
        return;
      const now = Date.now();
      if (!force && now - last < REVALIDATE_GAP_MS) return;
      last = now;
      startTransition(() => router.refresh());
    };
    const restore = (event: PageTransitionEvent) => {
      // A page restored from the back/forward cache may show private data
      // from before a sign-out: always check it.
      if (event.persisted) revalidate(true);
    };
    const visible = () => {
      if (document.visibilityState === "visible") revalidate();
    };
    const online = () => revalidate();
    window.addEventListener("pageshow", restore);
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", visible);
    return () => {
      channel?.close();
      subscription?.data.subscription.unsubscribe();
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [router]);
  return null;
}
