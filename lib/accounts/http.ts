import "server-only";
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit/inMemoryRateLimit";
import { isTrustedOrigin } from "@/lib/accounts/contracts";

export function accountJson(
  body: unknown,
  status = 200,
  extra: Record<string, string> = {},
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Referrer-Policy": "no-referrer",
      ...extra,
    },
  });
}
export function accountError(status: number) {
  return accountJson(
    {
      ok: false,
      error: status === 401 ? "authentication_required" : "request_failed",
    },
    status,
  );
}
export function guardAccountMutation(request: Request, action: string) {
  if (
    !isTrustedOrigin(
      request.headers.get("origin"),
      process.env.ACCOUNT_APP_ORIGIN,
    )
  )
    return accountError(403);
  const rate = checkRateLimit(
    `account:${action}:${getClientIp(request)}`,
    10,
    10 * 60 * 1000,
  );
  if (!rate.allowed)
    return accountJson({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfter),
    });
  return null;
}

export function accountMethodNotAllowed(allow: string) {
  return accountJson({ ok: false, error: "method_not_allowed" }, 405, { Allow: allow });
}
