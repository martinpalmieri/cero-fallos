"use client";

import { useEffect, useRef, useState } from "react";
import {
  trackPwaInstallCtaClicked,
  trackPwaInstallInstructionsViewed,
  trackPwaInstallPromptAccepted,
  trackPwaInstallPromptDismissed,
  trackPwaInstallPromptShown,
  type PwaInstallMode,
  type PwaInstallPromptSource,
} from "@/lib/analytics/events";
import {
  clearDeferredInstallPrompt,
  ensureDeferredInstallPromptListener,
  getDeferredInstallPrompt,
  subscribeInstallPrompt,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa/deferredPrompt";
import { readCanOfferPwaInstall } from "@/lib/pwa/installPromptState";
import {
  dismissInstallPrompt,
  getPwaPlatform,
  isIosMobile,
} from "@/lib/pwa/platform";
import { secondaryControlClass } from "@/lib/ui/buttonClasses";

type PwaInstallPromptProps = {
  source: PwaInstallPromptSource;
};

type PromptState = {
  visible: boolean;
  mode: PwaInstallMode;
};

function resolvePromptState(): PromptState {
  if (!readCanOfferPwaInstall()) {
    return { visible: false, mode: "native_prompt" };
  }

  ensureDeferredInstallPromptListener();

  if (getDeferredInstallPrompt()) {
    return { visible: true, mode: "native_prompt" };
  }

  if (isIosMobile()) {
    return { visible: true, mode: "ios_hint" };
  }

  return { visible: false, mode: "native_prompt" };
}

export function PwaInstallPrompt({ source }: PwaInstallPromptProps) {
  const [promptState, setPromptState] = useState<PromptState>({
    visible: false,
    mode: "native_prompt",
  });
  const shownTrackedRef = useRef(false);
  const choiceTrackedRef = useRef(false);

  useEffect(() => {
    ensureDeferredInstallPromptListener();

    function sync() {
      setPromptState(resolvePromptState());
    }

    sync();
    return subscribeInstallPrompt(sync);
  }, []);

  useEffect(() => {
    if (!promptState.visible || shownTrackedRef.current) return;
    shownTrackedRef.current = true;
    const payload = {
      source,
      platform: getPwaPlatform(),
      mode: promptState.mode,
    };
    trackPwaInstallPromptShown(payload);
    // On iOS the visible prompt is the manual instructions. This is not an
    // installation signal; iOS never confirms installs to the page.
    if (promptState.mode === "ios_hint") trackPwaInstallInstructionsViewed(payload);

    // Installation confirmation is recorded by the global `appinstalled`
    // listener (lib/pwa/deferredPrompt.ts); here it only hides the prompt.
    function handleAppInstalled() {
      setPromptState((current) => ({ visible: false, mode: current.mode }));
      clearDeferredInstallPrompt();
    }

    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [promptState.visible, promptState.mode, source]);

  if (!promptState.visible) return null;

  const platform = getPwaPlatform();
  const { mode } = promptState;

  function hide() {
    dismissInstallPrompt();
    setPromptState({ visible: false, mode });
    clearDeferredInstallPrompt();
  }

  function handleDismiss() {
    trackPwaInstallPromptDismissed({ source, platform, mode, dismissal_type: "in_app" });
    hide();
  }

  async function handleInstall() {
    trackPwaInstallCtaClicked({ source, platform, mode });

    if (mode === "ios_hint") {
      // "Entendido" acknowledges the instructions: same UI result as before,
      // but it is not recorded as a dismissal.
      hide();
      return;
    }

    const deferredPrompt: BeforeInstallPromptEvent | null =
      getDeferredInstallPrompt();
    if (!deferredPrompt) return;

    let outcome: "accepted" | "dismissed";
    try {
      await deferredPrompt.prompt();
      outcome = (await deferredPrompt.userChoice).outcome;
    } catch {
      // Unsupported or already-used prompt: no install signal.
      clearDeferredInstallPrompt();
      setPromptState({ visible: false, mode });
      return;
    }
    clearDeferredInstallPrompt();

    if (!choiceTrackedRef.current) {
      choiceTrackedRef.current = true;
      if (outcome === "accepted") {
        trackPwaInstallPromptAccepted({ source, platform, mode });
      } else {
        trackPwaInstallPromptDismissed({ source, platform, mode, dismissal_type: "browser" });
      }
    }

    if (outcome === "accepted") {
      setPromptState({ visible: false, mode });
      return;
    }
    hide();
  }

  const isIosHint = mode === "ios_hint";

  return (
    <aside
      className="rounded-card border border-border bg-surface p-4 shadow-card"
      aria-label="Instalar aplicación"
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="font-heading text-sm font-bold text-foreground">
            Practica más rápido desde tu móvil
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Instala Cero Fallos y ten tus tests a mano.
          </p>
          {isIosHint ? (
            <p className="text-sm leading-relaxed text-muted-foreground">
              En iPhone o iPad, abre Compartir en el navegador y elige «Añadir
              a pantalla de inicio». Safari no avisa a la web cuando termina la
              instalación.
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleInstall}
            className={`${secondaryControlClass} w-full border-primary bg-warning-soft hover:border-primary hover:bg-warning-soft sm:w-auto`}
          >
            {isIosHint ? "Entendido" : "Instalar"}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className={`${secondaryControlClass} w-full sm:w-auto`}
          >
            Ahora no
          </button>
        </div>
      </div>
    </aside>
  );
}
