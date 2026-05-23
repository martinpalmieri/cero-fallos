import "server-only";

import {
  checkRateLimit,
  getClientIp,
} from "@/lib/rateLimit/inMemoryRateLimit";

const REPORT_LIMIT = 5;
const REPORT_WINDOW_MS = 10 * 60 * 1000;

export function isQuestionReportRateLimited(request: Request): boolean {
  const key = getClientIp(request);
  return !checkRateLimit(key, REPORT_LIMIT, REPORT_WINDOW_MS).allowed;
}
