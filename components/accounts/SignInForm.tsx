"use client";
import { useState, useSyncExternalStore } from "react";
import { accountButton, accountInput } from "./AccountShell";
import { notifyAccountChange } from "./SessionSync";
import { send, useCooldown, CodeInput } from "./formHelpers";
import Link from "next/link";
import { toAccountNext } from "@/lib/accounts/paths";
const subscribeToHydration = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function SignInForm({ signup }: { signup: boolean }) {
  // Server-rendered controls must not accept input before React handles changes.
  const ready = useSyncExternalStore(
    subscribeToHydration,
    clientReady,
    serverReady,
  );
  const [email, setEmail] = useState("");
  const [eligible, setEligible] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const cooldown = useCooldown();
  async function requestCode() {
    setBusy(true);
    setMessage("");
    try {
      await send("code", { email, eligible, noticeAccepted });
      setSent(true);
      cooldown.reset();
      setMessage(
        "Si puedes acceder con ese correo, recibirás un código. Revisa también la carpeta de spam.",
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "No se ha podido enviar. Inténtalo más tarde.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="space-y-5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!sent) {
          await requestCode();
          return;
        }
        const token = new FormData(event.currentTarget).get("token");
        setBusy(true);
        setMessage("");
        try {
          const result = await send("verify", {
            email,
            eligible,
            noticeAccepted,
            token,
          });
          notifyAccountChange();
          // Full navigation: the new session cookies must reach the server render.
          const next =
            result && typeof result === "object" && "next" in result
              ? result.next
              : undefined;
          window.location.replace(toAccountNext(next));
        } catch (error) {
          setMessage(
            error instanceof Error ? error.message : "No se ha podido acceder.",
          );
          setBusy(false);
        }
      }}
    >
      <fieldset disabled={!ready} className="space-y-5">
        <p>
          {signup
            ? "Crea tu cuenta o entra con tu correo, sin contraseña."
            : "Mi carnet está en beta privada. Si te han invitado, escribe el correo en el que recibiste la invitación y te enviaremos un código. No hace falta contraseña."}
        </p>
        <label className="block space-y-2">
          <span className="font-semibold">Correo electrónico</span>
          <input
            className={accountInput}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            readOnly={sent}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="flex items-start gap-3">
          <input
            className="mt-1 h-5 w-5 shrink-0"
            type="checkbox"
            required
            checked={eligible}
            disabled={sent}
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
            disabled={sent}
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
        {sent && <CodeInput />}
        <button className={accountButton} disabled={busy} type="submit">
          {busy
            ? "Un momento…"
            : sent
              ? "Verificar y entrar"
              : "Recibir código"}
        </button>
        {sent && (
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="min-h-11 underline disabled:opacity-50"
              disabled={busy || cooldown.seconds > 0}
              onClick={requestCode}
            >
              {cooldown.seconds
                ? `Reenviar en ${cooldown.seconds} s`
                : "Reenviar código"}
            </button>
            <button
              type="button"
              className="min-h-11 underline"
              disabled={busy}
              onClick={() => {
                setSent(false);
                setMessage("");
              }}
            >
              Cambiar correo
            </button>
          </div>
        )}
        <p role="status" aria-live="polite">
          {message}
        </p>
      </fieldset>
    </form>
  );
}
