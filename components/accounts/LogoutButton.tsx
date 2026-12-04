"use client";
import { useState } from "react";
import { accountButton } from "./AccountShell";
import { notifyAccountChange } from "./SessionSync";
import { send } from "./formHelpers";
export function LogoutButton() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        type="button"
        className={accountButton}
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          try {
            await send("logout", {});
            notifyAccountChange();
            window.location.replace("/acceder");
          } catch {
            setError("No se ha podido cerrar la sesión. Inténtalo de nuevo.");
            setBusy(false);
          }
        }}
      >
        Cerrar sesión en todos los dispositivos
      </button>
      <p role="status">{error}</p>
    </div>
  );
}
