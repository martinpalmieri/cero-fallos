import type { JourneyRow } from "./schema";

/**
 * Merges a fresh server snapshot (after revalidation) into the journeys the
 * tracker already shows. The server wins unless this tab already holds a
 * newer revision of a journey: a snapshot requested just before a save
 * finished must not roll the save back. Journeys are never deleted one by
 * one, so a journey this tab has and the snapshot lacks was just created
 * here and is kept. Returns `local` itself when nothing changed, so React
 * can skip the update.
 */
export function mergeServerRows(
  local: JourneyRow[],
  server: JourneyRow[],
): JourneyRow[] {
  const localById = new Map(local.map((row) => [row.id, row]));
  const serverIds = new Set(server.map((row) => row.id));
  const merged = [
    ...local.filter((row) => !serverIds.has(row.id)),
    ...server.map((row) => {
      const mine = localById.get(row.id);
      return mine && mine.revision >= row.revision ? mine : row;
    }),
  ];
  const unchanged =
    merged.length === local.length &&
    merged.every((row, index) => row === local[index]);
  return unchanged ? local : merged;
}
