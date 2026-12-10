export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

import { trackPwaInstallConfirmed } from "@/lib/analytics/events";
import { getPwaPlatform } from "@/lib/pwa/platform";

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let listenerAttached = false;
let installConfirmedTracked = false;
const listeners = new Set<() => void>();

function notifyInstallPromptListeners(): void {
  for (const listener of listeners) listener();
}

export function subscribeInstallPrompt(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getDeferredInstallPrompt(): BeforeInstallPromptEvent | null {
  return deferredPrompt;
}

export function clearDeferredInstallPrompt(): void {
  deferredPrompt = null;
}

export function ensureDeferredInstallPromptListener(): void {
  if (typeof window === "undefined" || listenerAttached) return;

  listenerAttached = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notifyInstallPromptListeners();
  });

  // Global listener, independent of any prompt component: the browser's
  // `appinstalled` is the only confirmed installation signal.
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    if (!installConfirmedTracked) {
      installConfirmedTracked = true;
      trackPwaInstallConfirmed({ platform: getPwaPlatform() });
    }
    notifyInstallPromptListeners();
  });
}
