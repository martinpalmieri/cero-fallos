import "server-only";

import {
  checkRateLimit,
  getClientIp,
} from "@/lib/rateLimit/inMemoryRateLimit";

const LIMIT = 60;
const WINDOW_MS = 10 * 60 * 1000;

export function isQuestionsByIdsRateLimited(request: Request): boolean {
  const key = getClientIp(request);
  return !checkRateLimit(`questions-by-ids:${key}`, LIMIT, WINDOW_MS).allowed;
}
