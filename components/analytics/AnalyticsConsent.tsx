"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isAccountPath } from "@/lib/accounts/paths";
import {
  CONSENT_OPEN_EVENT,
  readConsent,
  setConsent,
  subscribeConsent,
  type ConsentDecision,
} from "@/lib/analytics/consent";
import {
  buildEnvironment,
  decideAvailability,
  decideWebAnalytics,
  hasBrowserPrivacySignal,
  posthogHost,
  posthogKey,
  productionCollectionApproved,
} from "@/lib/analytics/env";
/** Same look as the site's secondary button; identical for both choices. */
const choiceButtonClass =
  "inline-flex min-h-11 w-full items-center justify-center rounded-control border border-foreground bg-surface px-3 font-heading text-sm font-bold leading-tight text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:w-auto sm:px-5";

type Availability = "available" | "privacy_signal" | "off";

function availability(): Availability {
  const privacySignal = hasBrowserPrivacySignal(window.navigator);
  if (privacySignal) return "privacy_signal";
  const hostname = window.location.hostname;
  const posthog = decideAvailability({
    environment: buildEnvironment,
    hostname,
    hasKey: Boolean(posthogKey),
    apiHost: posthogHost,
    privacySignal,
    collectionApproved: productionCollectionApproved,
  });
  const vercel = decideWebAnalytics({
    environment: buildEnvironment,
    hostname,
    privacySignal,
    collectionApproved: productionCollectionApproved,
    consent: true,
  });
  return posthog.enabled || vercel ? "available" : "off";
}

/** Stable string snapshot: "<decision|none>|<decidedAt>|<availability>". */
function snapshot(): string {
  try {
    const record = readConsent();
    return `${record?.decision ?? "none"}|${record?.decidedAt ?? ""}|${availability()}`;
  } catch {
    return "none||off";
  }
}

function serverSnapshot(): string {
  return "server";
}

const dateFormat = new Intl.DateTimeFormat("es-ES", { dateStyle: "long" });

function statusText(decision: string, decidedAt: string, state: string): string {
  if (state === "privacy_signal") {
    return "Tu navegador envía una señal de privacidad (Global Privacy Control o Do Not Track). La respetamos: no medimos tu uso, aunque antes hayas aceptado.";
  }
  const when = decidedAt ? ` el ${dateFormat.format(new Date(decidedAt))}` : "";
  const now =
    decision === "granted"
      ? `Aceptaste la analítica${when}.`
      : decision === "denied"
        ? `Rechazaste la analítica${when}.`
        : "Todavía no has elegido. Sin tu permiso no usamos analítica.";
  const off = state === "off" ? " Ahora mismo la analítica no está activa en esta web; tu elección se aplicará si se activa." : "";
  return `${now}${off}`;
}

/**
 * Analytics consent banner and preferences panel. Non-modal: it never blocks
 * the page or takes focus on its own. Shown automatically only when this
 * build could collect, no valid choice exists and no GPC/DNT signal is set.
 * The footer control "Preferencias de analítica" reopens it at any time.
 */
export function AnalyticsConsent() {
  const pathname = usePathname();
  const state = useSyncExternalStore(subscribeConsent, snapshot, serverSnapshot);
  const [open, setOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onOpen = () => {
      returnFocusRef.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open]);

  if (state === "server") return null;
  const [decision, decidedAt, avail] = state.split("|");
  const automatic =
    avail === "available" && decision === "none" && !isAccountPath(pathname ?? "");
  if (!open && !automatic) return null;

  const close = () => {
    setOpen(false);
    returnFocusRef.current?.focus?.();
    returnFocusRef.current = null;
  };
  const choose = (value: ConsentDecision) => {
    setConsent(value);
    if (open) close();
  };

  return (
    <section
      aria-labelledby="analytics-consent-title"
      data-testid="analytics-consent"
      className="sticky bottom-0 z-40 px-2 pb-2 sm:px-6 sm:pb-4"
    >
      <div className="mx-auto max-w-3xl rounded-card border border-border-strong bg-surface p-3 shadow-raised sm:p-5">
        <h2
          id="analytics-consent-title"
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-sm font-bold text-foreground outline-none sm:text-base"
        >
          {open ? "Preferencias de analítica" : "Tu privacidad importa"}
        </h2>
        <p className="mt-1 text-[13px] leading-snug text-muted-foreground sm:mt-2 sm:text-sm sm:leading-relaxed">
          Con tu permiso, usamos cookies y almacenamiento local (PostHog) y la
          analítica web de Vercel para medir de forma seudónima cómo se usa
          Cero Fallos y mejorar la experiencia de estudio. Puedes seguir
          utilizando todas las funciones aunque rechaces la analítica.{" "}
          <Link
            href="/privacidad#analitica"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            Privacidad y cookies
          </Link>
        </p>
        {open ? (
          <p className="mt-2 text-[13px] leading-snug text-foreground sm:text-sm sm:leading-relaxed" data-testid="analytics-consent-status">
            {statusText(decision, decidedAt, avail)}
          </p>
        ) : (
          <p className="mt-2 hidden text-xs leading-relaxed text-muted-foreground sm:block">
            Puedes cambiar tu elección cuando quieras en «Preferencias de
            analítica», al pie de la página.
          </p>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:flex-row">
          {avail !== "privacy_signal" ? (
            <>
              <button
                type="button"
                className={choiceButtonClass}
                aria-pressed={open ? decision === "granted" : undefined}
                onClick={() => choose("granted")}
              >
                Aceptar analítica
              </button>
              <button
                type="button"
                className={choiceButtonClass}
                aria-pressed={open ? decision === "denied" : undefined}
                onClick={() => choose("denied")}
              >
                Rechazar analítica
              </button>
            </>
          ) : null}
          {open ? (
            <button
              type="button"
              className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-control px-4 text-sm font-semibold text-foreground underline underline-offset-4 sm:ml-auto"
              onClick={close}
            >
              Cerrar
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
