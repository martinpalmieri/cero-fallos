"use client";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { accountButton } from "./AccountShell";
import { notifyAccountChange } from "./SessionSync";
import { send } from "./formHelpers";
import { toAccountNext } from "@/lib/accounts/paths";

const subscribeToHydration = () => () => {};

/** The person's own declarations, sent with the activation request. */
export function ActivationForm() {
  // Server-rendered controls must not accept input before React handles changes.
  const ready = useSyncExternalStore(
    subscribeToHydration,
    () => true,
    () => false,
  );
  const [eligible, setEligible] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setMessage("");
        try {
          const result = await send("activate", { eligible, noticeAccepted });
          notifyAccountChange();
          const next =
            result && typeof result === "object" && "next" in result
              ? result.next
              : undefined;
          window.location.replace(toAccountNext(next));
        } catch {
          setMessage(
            "No se ha podido activar. Recarga la página; si la invitación ha caducado, pide que la renueven.",
          );
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={!ready} className="space-y-5">
        <p>
          Tu correo está invitado a la beta privada. Para empezar, confirma:
        </p>
        <label className="flex items-start gap-3">
          <input
            className="mt-1 h-5 w-5 shrink-0"
            type="checkbox"
            required
            checked={eligible}
            onChange={(event) => setEligible(event.target.checked)}
          />
          <span>Declaro que tengo 16 años o más.</span>
        </label>
        <label className="flex items-start gap-3">
          <input
            className="mt-1 h-5 w-5 shrink-0"
            type="checkbox"
            required
            checked={noticeAccepted}
            onChange={(event) => setNoticeAccepted(event.target.checked)}
          />
          <span>
            He leído el{" "}
            <Link href="/privacidad" target="_blank" className="underline">
              aviso de privacidad
            </Link>
            . Mi cuenta no autoriza a compartir datos con la comunidad.
          </span>
        </label>
        <button className={accountButton} disabled={busy} type="submit">
          {busy ? "Un momento…" : "Activar y entrar en Mi carnet"}
        </button>
        <p role="status" aria-live="polite">
          {message}
        </p>
      </fieldset>
    </form>
  );
}
