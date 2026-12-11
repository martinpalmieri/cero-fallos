"use client";
import { useState } from "react";
import { accountButton, accountInput } from "./AccountShell";
import { notifyAccountChange } from "./SessionSync";
import { send, useCooldown, CodeInput } from "./formHelpers";
export function DeleteForm() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [deleted, setDeleted] = useState(false);
  const cooldown = useCooldown();
  if (deleted)
    return (
      <p role="status">
        Tu cuenta se ha eliminado. Puedes seguir utilizando los tests sin
        registrarte.
      </p>
    );
  return (
    <div className="space-y-5">
      <button
        type="button"
        className={accountButton}
        disabled={busy || cooldown.seconds > 0}
        onClick={async () => {
          setBusy(true);
          try {
            await send("delete-code", {});
            setSent(true);
            cooldown.reset();
            setMessage(
              "Te hemos enviado un código para confirmar la eliminación.",
            );
          } catch {
            setMessage(
              "No se ha podido enviar. Espera unos minutos y vuelve a intentarlo.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        {cooldown.seconds
          ? `Reenviar en ${cooldown.seconds} s`
          : "Recibir código para eliminar"}
      </button>
      {sent && (
        <form
          className="space-y-5"
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setBusy(true);
            try {
              await send("delete", {
                token: data.get("token"),
                confirmation: data.get("confirmation"),
              });
              notifyAccountChange("signed-out");
              setDeleted(true);
            } catch {
              setMessage(
                "No hemos podido completar la eliminación. Tu acceso puede estar bloqueado por seguridad. Solicita otro código y vuelve a intentarlo; si tu sesión ha caducado, accede de nuevo.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <CodeInput />
          <label className="block space-y-2">
            <span>Escribe ELIMINAR para confirmar</span>
            <input
              className={accountInput}
              name="confirmation"
              pattern="ELIMINAR"
              required
              autoComplete="off"
            />
          </label>
          <button className={accountButton} disabled={busy} type="submit">
            Eliminar definitivamente mi cuenta
          </button>
        </form>
      )}
      <p role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
