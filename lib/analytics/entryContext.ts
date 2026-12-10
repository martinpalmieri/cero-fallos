/**
 * Short-lived, in-memory entry attribution for study attempts.
 *
 * A tracked control (home CTA, SEO link, navigation, recommendation, summary
 * CTA) records which entry point initiated a navigation. The attempt created
 * on the destination route reads it. Nothing is persisted and nothing goes
 * into the URL. When no control was observed:
 * - an attempt on the first page of the document is `direct`
 *   (deep link, bookmark, external link or reload);
 * - otherwise it is `unknown`.
 */
import type { EntryPoint } from "@/lib/analytics/registry";
import { normalizePublicPath } from "@/lib/analytics/sanitize";

const PENDING_TTL_MS = 60_000;

type Pending = { entryPoint: EntryPoint; path: string; at: number };
type RouteEntry = { entryPoint: EntryPoint; path: string; navigation: number };

let pending: Pending | null = null;
let routeEntry: RouteEntry | null = null;
let navigationCount = 0;
let lastPath: string | null = null;

function pathOf(href: string): string | null {
  const withoutOrigin = href.replace(/^https?:\/\/[^/]+/i, "");
  return normalizePublicPath(withoutOrigin || "/");
}

/** Call right before a tracked control navigates (or restarts in place). */
export function setPendingEntry(entryPoint: EntryPoint, href: string): void {
  const path = pathOf(href);
  if (!path) return;
  pending = { entryPoint, path, at: Date.now() };
}

/** Called by the analytics provider for every client-side pathname. */
export function noteRouteChange(pathname: string): void {
  const path = normalizePublicPath(pathname);
  if (path === lastPath) return;
  if (lastPath !== null) navigationCount += 1;
  lastPath = path;
}

/**
 * Resolves the entry point for an attempt starting now on `pathname`.
 * A matching pending entry is consumed once and remembered for later
 * attempts on the same page visit.
 */
export function resolveEntryPoint(pathname: string, fallback?: EntryPoint): EntryPoint {
  const path = normalizePublicPath(pathname);
  if (!path) return "unknown";
  const now = Date.now();
  // Child effects run before the provider notes the new route, so a path
  // different from the last noted one already counts as a navigation.
  const navigation =
    lastPath === null || lastPath === path ? navigationCount : navigationCount + 1;
  if (pending && pending.path === path && now - pending.at <= PENDING_TTL_MS) {
    const entryPoint = pending.entryPoint;
    pending = null;
    routeEntry = { entryPoint, path, navigation };
    return entryPoint;
  }
  if (routeEntry && routeEntry.path === path && routeEntry.navigation === navigation) {
    return routeEntry.entryPoint;
  }
  if (fallback) return fallback;
  return navigation === 0 ? "direct" : "unknown";
}

/** Test-only reset. */
export function resetEntryContextForTests(): void {
  pending = null;
  routeEntry = null;
  navigationCount = 0;
  lastPath = null;
}
