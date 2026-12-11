"use client";
import { useState } from "react";
import { accountButton } from "./AccountShell";
import { notifyAccountChange } from "./SessionSync";
import { send } from "./formHelpers";

const labels = {
  local: "Cerrar sesión",
  global: "Cerrar sesión en todos los dispositivos",
} as const;

export function LogoutButton({
  scope = "global",
  className = accountButton,
}: {
  /**
   * local: only this browser. global (default, and the behaviour before
   * scopes existed): every device with this account.
   */
  scope?: "local" | "global";
  className?: string;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        type="button"
        className={className}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          try {
            await send("logout", { scope });
            notifyAccountChange("signed-out");
            // A full navigation also empties the in-memory cache of private
            // pages, so Back cannot show them after signing out.
            window.location.replace("/acceder");
          } catch {
            setError("No se ha podido cerrar la sesión. Inténtalo de nuevo.");
            setBusy(false);
          }
        }}
      >
        {busy ? "Cerrando sesión…" : labels[scope]}
      </button>
      <p role="status" aria-live="polite" className="empty:hidden mt-2 text-sm text-danger">
        {error}
      </p>
    </div>
  );
}
