"use client";
import { useEffect, useState } from "react";
import { accountInput } from "./AccountShell";
export async function send(action: string, body: unknown): Promise<unknown> {
  const response = await fetch(`/api/account/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok)
    throw new Error(
      response.status === 429
        ? "Demasiados intentos. Espera unos minutos antes de volver a intentarlo."
        : "No se ha podido completar. Comprueba el código o solicita uno nuevo. Si continúa, inténtalo más tarde.",
    );
  return response.json().catch(() => null);
}
export function useCooldown() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (!seconds) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);
  return { seconds, reset: () => setSeconds(60) };
}
export function CodeInput() {
  return (
    <label className="block space-y-2">
      <span className="font-semibold">Código del correo</span>
      <input
        className={accountInput}
        name="token"
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern="[0-9]{6,8}"
        minLength={6}
        maxLength={8}
        required
      />
      <span className="block text-sm text-muted-foreground">
        Usa el último código recibido. Si ha caducado, solicita otro.
      </span>
    </label>
  );
}
