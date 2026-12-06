export function isAccountPath(path: string): boolean {
  return ["/acceder", "/cuenta", "/mi-carnet", "/api/account"].some(
    (root) => path === root || path.startsWith(`${root}/`),
  );
}

