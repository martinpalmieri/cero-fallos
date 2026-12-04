import "server-only";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit/inMemoryRateLimit";

export function checkQuestionReportRateLimit(request: Request) {
  return checkRateLimit(`question-reports:${getClientIp(request)}`, 5, 10 * 60 * 1000);
}
