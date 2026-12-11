/**
 * Supabase email links (invitations, magic links, confirmations) land on the
 * Site URL with tokens or errors in the fragment or query. The app does not
 * accept URL-borne sessions: people sign in with an emailed OTP instead. These
 * helpers classify such a URL so the page can drop the tokens unused and send
 * the person to /acceder with an understandable message.
 *
 * Pure and client-safe. Never returns, logs or forwards token values.
 */
export const AUTH_LINK_STATES = ["caducado", "invalido", "invitacion"] as const;
export type AuthLinkState = (typeof AUTH_LINK_STATES)[number];

const TOKEN_KEYS = [
  "access_token",
  "refresh_token",
  "provider_token",
  "token_hash",
];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function params(raw: string): URLSearchParams {
  return new URLSearchParams(raw.replace(/^[#?]/, ""));
}

export function classifyAuthLink(
  hash: string,
  search: string,
): AuthLinkState | null {
  const fragment = params(hash);
  const query = params(search);
  const read = (key: string) => fragment.get(key) ?? query.get(key);
  const errorCode = read("error_code");
  if (errorCode === "otp_expired") return "caducado";
  if (errorCode || read("error") || read("error_description"))
    return "invalido";
  if (TOKEN_KEYS.some((key) => fragment.has(key) || query.has(key)))
    return "invitacion";
  // PKCE callbacks use ?code=<uuid>; other ?code values are not auth links.
  const code = query.get("code");
  if (code && UUID.test(code)) return "invitacion";
  return null;
}

/** Keys removed from the visible URL before anything else reads it. */
export function stripAuthParams(search: string): string {
  const query = params(search);
  for (const key of [
    ...TOKEN_KEYS,
    "code",
    "type",
    "error",
    "error_code",
    "error_description",
    "expires_at",
    "expires_in",
    "token_type",
  ])
    query.delete(key);
  const rest = query.toString();
  return rest ? `?${rest}` : "";
}

export function authLinkNotice(
  value: unknown,
): { title: string; body: string } | null {
  switch (value) {
    case "caducado":
      return {
        title: "Este enlace ha caducado o ya se ha usado",
        body: "No necesitas otro enlace. Escribe abajo el correo en el que recibiste la invitación y te enviaremos un código de acceso.",
      };
    case "invalido":
      return {
        title: "Este enlace no es válido",
        body: "Puede que esté incompleto o que ya se haya usado. Escribe abajo el correo en el que recibiste la invitación y te enviaremos un código de acceso.",
      };
    case "invitacion":
      return {
        title: "Ya casi está",
        body: "En Cero Fallos se entra con un código que te enviamos por correo, no con el enlace. Escribe abajo el mismo correo en el que recibiste la invitación.",
      };
    default:
      return null;
  }
}
