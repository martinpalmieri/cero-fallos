"use client";

import { useEffect, useRef, useState } from "react";
import {
  trackPwaInstallPromptClicked,
  trackPwaInstallPromptDismissed,
  trackPwaInstallPromptShown,
  trackPwaInstalled,
  type PwaInstallPromptSource,
} from "@/lib/analytics/events";
import {
  clearDeferredInstallPrompt,
  ensureDeferredInstallPromptListener,
  getDeferredInstallPrompt,
  type BeforeInstallPromptEvent,
} from "@/lib/pwa/deferredPrompt";
import {
  dismissInstallPrompt,
  getPwaPlatform,
  isInstallPromptDismissed,
  isIosSafari,
  isStandaloneMode,
  type PwaInstallMode,
} from "@/lib/pwa/platform";
import { secondaryControlClass } from "@/lib/ui/buttonClasses";

type PwaInstallPromptProps = {
  source: PwaInstallPromptSource;
};

type PromptState = {
  visible: boolean;
  mode: PwaInstallMode;
};

function resolveInitialPromptState(): PromptState {
  if (isStandaloneMode() || isInstallPromptDismissed()) {
    return { visible: false, mode: "native_prompt" };
  }

  ensureDeferredInstallPromptListener();

  if (getDeferredInstallPrompt()) {
    return { visible: true, mode: "native_prompt" };
  }

  if (isIosSafari() && getPwaPlatform() === "ios") {
    return { visible: true, mode: "ios_hint" };
  }

  return { visible: false, mode: "native_prompt" };
}

export function PwaInstallPrompt({ source }: PwaInstallPromptProps) {
  const [promptState, setPromptState] = useState<PromptState>(resolveInitialPromptState);
  const shownTrackedRef = useRef(false);

  useEffect(() => {
    if (!promptState.visible || shownTrackedRef.current) return;

    shownTrackedRef.current = true;
    trackPwaInstallPromptShown({
      source,
      platform: getPwaPlatform(),
      mode: promptState.mode,
    });

    function handleAppInstalled() {
      trackPwaInstalled({ platform: getPwaPlatform() });
      setPromptState({ visible: false, mode: promptState.mode });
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

  function handleDismiss() {
    dismissInstallPrompt();
    trackPwaInstallPromptDismissed({ source, platform, mode });
    setPromptState({ visible: false, mode });
    clearDeferredInstallPrompt();
  }

  async function handleInstall() {
    trackPwaInstallPromptClicked({ source, platform, mode });

    if (mode === "ios_hint") {
      handleDismiss();
      return;
    }

    const deferredPrompt: BeforeInstallPromptEvent | null =
      getDeferredInstallPrompt();
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    clearDeferredInstallPrompt();

    if (choice.outcome === "accepted") {
      setPromptState({ visible: false, mode });
      return;
    }

    handleDismiss();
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
            Instala Cero Fallos
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isIosHint
              ? "En iPhone, puedes añadir Cero Fallos a tu pantalla de inicio desde el botón compartir."
              : "Accede más rápido desde la pantalla de inicio y continúa practicando cuando quieras."}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={handleInstall}
            className={`${secondaryControlClass} w-full border-primary bg-warning-soft hover:border-primary hover:bg-warning-soft sm:w-auto`}
          >
            {isIosHint ? "Entendido" : "Instalar"}
          </button>
          {!isIosHint ? (
            <button
              type="button"
              onClick={handleDismiss}
              className={`${secondaryControlClass} w-full sm:w-auto`}
            >
              Ahora no
            </button>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
