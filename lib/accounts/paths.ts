export function isAccountPath(path: string): boolean {
  return ["/acceder", "/cuenta", "/mi-carnet", "/api/account"].some(
    (root) => path === root || path.startsWith(`${root}/`),
  );
}

/** The only destinations the sign-in API may return; the client checks too. */
export const ACCOUNT_NEXT_PATHS = [
  "/mi-carnet",
  "/cuenta",
  "/acceder/activar",
] as const;
export type AccountNext = (typeof ACCOUNT_NEXT_PATHS)[number];
export function toAccountNext(value: unknown): AccountNext {
  return (ACCOUNT_NEXT_PATHS as readonly unknown[]).includes(value)
    ? (value as AccountNext)
    : "/cuenta";
}
