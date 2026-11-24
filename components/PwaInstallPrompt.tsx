"use client";

import { useEffect, useRef, useState } from "react";
import {
  trackPwaInstallCompleted,
  trackPwaInstallCtaClicked,
  trackPwaInstallPromptAvailable,
  trackPwaInstallPromptClicked,
  trackPwaInstallPromptDismissed,
  trackPwaInstallPromptShown,
  trackPwaInstalled,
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
  const installTrackedRef = useRef(false);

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
    trackPwaInstallPromptAvailable(payload);
    trackPwaInstallPromptShown(payload);

    function handleAppInstalled() {
      if (installTrackedRef.current) return;
      installTrackedRef.current = true;
      trackPwaInstalled({ platform: getPwaPlatform() });
      trackPwaInstallCompleted({ platform: getPwaPlatform() });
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

  function trackInstallOnce() {
    if (installTrackedRef.current) return;
    installTrackedRef.current = true;
    trackPwaInstalled({ platform });
    trackPwaInstallCompleted({ platform });
  }

  function handleDismiss() {
    dismissInstallPrompt();
    trackPwaInstallPromptDismissed({ source, platform, mode });
    setPromptState({ visible: false, mode });
    clearDeferredInstallPrompt();
  }

  async function handleInstall() {
    trackPwaInstallPromptClicked({ source, platform, mode });
    trackPwaInstallCtaClicked({ source, platform, mode });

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
      trackInstallOnce();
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
