/** Route stays live for bookmarks/direct links; hidden from nav and discovery while unstable. */
export const JUGAR_PUBLIC_LINKS = false;

export function isJugarLinkVisible(href: string): boolean {
  if (JUGAR_PUBLIC_LINKS) return true;
  return href !== "/jugar";
}

export function withoutJugarLink<T extends { href: string }>(
  links: readonly T[],
): T[] {
  return links.filter((link) => isJugarLinkVisible(link.href));
}
