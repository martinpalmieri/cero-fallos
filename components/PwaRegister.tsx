"use client";

import { useEffect } from "react";
import {
  trackPwaLaunched,
  trackServiceWorkerRegistered,
  trackServiceWorkerRegistrationFailed,
} from "@/lib/analytics/events";
import { hasAnalyticsConsent } from "@/lib/analytics/consent";
import { ensureDeferredInstallPromptListener } from "@/lib/pwa/deferredPrompt";
import { recordVisit } from "@/lib/pwa/installPromptState";
import { getPwaDisplayMode, getPwaPlatform } from "@/lib/pwa/platform";

const PWA_LAUNCHED_KEY = "cero-fallos:pwa-launched-tracked";

export function PwaRegister() {
  useEffect(() => {
    recordVisit();
    ensureDeferredInstallPromptListener();

    if (isStandaloneSession()) {
      trackPwaLaunchedOnce();
    }

    if (
      typeof navigator === "undefined" ||
      !("serviceWorker" in navigator) ||
      process.env.NODE_ENV !== "production"
    ) {
      return;
    }

    navigator.serviceWorker
      .register("/sw.js")
      .then(() => {
        trackServiceWorkerRegistered();
      })
      .catch(() => {
        trackServiceWorkerRegistrationFailed();
      });
  }, []);

  return null;
}

function isStandaloneSession(): boolean {
  if (typeof window === "undefined") return false;

  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
      true
  );
}

function trackPwaLaunchedOnce(): void {
  // This session flag exists only to de-duplicate an analytics event, so it
  // is not written without analytics consent.
  if (!hasAnalyticsConsent()) return;
  try {
    if (typeof sessionStorage === "undefined") return;
    if (sessionStorage.getItem(PWA_LAUNCHED_KEY)) return;
    sessionStorage.setItem(PWA_LAUNCHED_KEY, "1");
  } catch {
    return;
  }
  trackPwaLaunched({ displayMode: getPwaDisplayMode(), platform: getPwaPlatform() });
}
