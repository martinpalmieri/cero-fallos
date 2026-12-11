"use client";
// Keeps an open private page honest about the session without reloading it.
//
// - Returning to the tab or coming back online asks the server again
//   (router.refresh): the page's server components re-run getUser(), so an
//   expired, revoked or signed-out session redirects or drops the private
//   content, and fresh data replaces the old. Client state (scroll, open
//   sheets, typed input) survives, which a full-document reload did not.
// - While a form has unsaved changes an ordinary tab return does not
//   revalidate, so typed input is never thrown away for a tab switch. The
//   check is only deferred: it runs as soon as the form is saved or
//   discarded.
// - A page restored from the back/forward cache is always checked, unsaved
//   changes or not, and stays hidden until the server has answered. It is
//   hidden when it enters the cache, so the restored snapshot never shows
//   private data before validation. If the session is gone or belongs to
//   someone else, the private content is replaced: account isolation wins
//   over unsaved input.
// - Signing out or switching account in another tab still leaves with a full
//   navigation: that also empties the in-memory router cache of private
//   pages, so Back cannot show them again.
import { useEffect, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createAccountBrowserClient } from "@/lib/supabase/browser";

const CHANNEL = "cero-fallos-account";
export type AccountChange = "signed-in" | "signed-out";
type ChangeMessage = { type: AccountChange; from: string };
/** Revalidation triggers often fire together (visibilitychange + pageshow). */
export const REVALIDATE_GAP_MS = 5_000;
/** A hidden restored page that gets no answer falls back to a real reload. */
export const RESTORE_TIMEOUT_MS = 10_000;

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

export type RevalidateReason = "visible" | "online" | "restored" | "deferred";
/**
 * Ask the server now, defer until the form is saved or discarded (or the
 * connection is back), or skip a duplicate of a check just made.
 */
export function revalidationDecision({
  reason,
  unsaved,
  online,
  sinceLast,
}: {
  reason: RevalidateReason;
  unsaved: boolean;
  online: boolean;
  sinceLast: number;
}): "now" | "defer" | "skip" {
  // History restores are never skipped or deferred.
  if (reason === "restored") return "now";
  if (unsaved || !online) return "defer";
  if (reason === "deferred") return "now";
  return sinceLast < REVALIDATE_GAP_MS ? "skip" : "now";
}

/** Hides the whole document (top-layer dialogs included) or shows it again. */
function setHidden(hidden: boolean) {
  const root = document.documentElement;
  if (hidden) root.dataset.sessionCheck = "";
  else delete root.dataset.sessionCheck;
  root.style.visibility = hidden ? "hidden" : "";
}

export function SessionSync({
  hasUnsavedChanges = false,
}: {
  hasUnsavedChanges?: boolean;
}) {
  const router = useRouter();
  const [checkingRestore, startRestoreCheck] = useTransition();
  const unsaved = useRef(hasUnsavedChanges);
  const deferred = useRef(false);
  const hidden = useRef(false);
  const restoreInProgress = useRef(false);
  const revalidate = useRef<(reason: RevalidateReason) => void>(() => {});

  useEffect(() => {
    let last = 0;
    revalidate.current = (reason) => {
      const decision = revalidationDecision({
        reason,
        unsaved: unsaved.current,
        online: navigator.onLine !== false,
        sinceLast: Date.now() - last,
      });
      if (decision === "defer") deferred.current = true;
      if (decision !== "now") return;
      deferred.current = false;
      last = Date.now();
      if (reason === "restored") startRestoreCheck(() => router.refresh());
      else router.refresh();
    };
  }, [router]);

  // The form was saved or discarded: run the check a tab return deferred.
  useEffect(() => {
    unsaved.current = hasUnsavedChanges;
    if (!hasUnsavedChanges && deferred.current) revalidate.current("deferred");
  }, [hasUnsavedChanges]);

  // Only the restore check can reveal a hidden page. An ordinary refresh
  // can finish just as the document enters the history cache. If the check
  // redirected or dropped the private content, this component is gone and
  // the cleanup below shows the new page instead.
  useEffect(() => {
    if (!checkingRestore && restoreInProgress.current) {
      restoreInProgress.current = false;
      hidden.current = false;
      setHidden(false);
    }
  }, [checkingRestore]);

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

    let fallback: ReturnType<typeof setTimeout> | undefined;
    let restoreStarted = 0;
    const checkHidden = () => {
      // visibilitychange and pageshow both announce one restore.
      if (Date.now() - restoreStarted < 1_000) return;
      restoreStarted = Date.now();
      clearTimeout(fallback);
      // No answer (for example a stalled network): a document request is
      // validated by the server too.
      fallback = setTimeout(() => {
        if (hidden.current) window.location.reload();
      }, RESTORE_TIMEOUT_MS);
      restoreInProgress.current = true;
      revalidate.current("restored");
    };
    const pagehide = (event: PageTransitionEvent) => {
      // Entering the back/forward cache: hide now, so the snapshot shown on
      // restore holds no private content.
      if (!event.persisted) return;
      restoreStarted = 0;
      restoreInProgress.current = false;
      hidden.current = true;
      setHidden(true);
    };
    const pageshow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      hidden.current = true;
      setHidden(true);
      checkHidden();
    };
    const visible = () => {
      if (document.visibilityState !== "visible") return;
      // Hidden for the cache but shown again without a restore event.
      if (hidden.current) checkHidden();
      else revalidate.current("visible");
    };
    const online = () => revalidate.current("online");
    window.addEventListener("pagehide", pagehide);
    window.addEventListener("pageshow", pageshow);
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", visible);
    return () => {
      clearTimeout(fallback);
      if (hidden.current) {
        hidden.current = false;
        setHidden(false);
      }
      channel?.close();
      subscription?.data.subscription.unsubscribe();
      window.removeEventListener("pagehide", pagehide);
      window.removeEventListener("pageshow", pageshow);
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  return null;
}
