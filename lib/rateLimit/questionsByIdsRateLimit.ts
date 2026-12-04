import "server-only";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit/inMemoryRateLimit";

export function checkQuestionsByIdsRateLimit(request: Request) {
  return checkRateLimit(`questions-by-ids:${getClientIp(request)}`, 60, 10 * 60 * 1000);
}
