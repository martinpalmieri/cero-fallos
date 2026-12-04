import { getActiveAccount } from "@/lib/accounts/identity";
import {
  accountJson,
  accountError,
  accountMethodNotAllowed,
} from "@/lib/accounts/http";
import { isTrustedOrigin } from "@/lib/accounts/contracts";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit/inMemoryRateLimit";
import { readJsonBody } from "@/lib/http/readJsonBody";
import {
  journeyRowSchema,
  saveJourneyRequest,
  validateJourney,
} from "@/lib/mi-carnet/schema";
import { listJourneys, trackerAvailable } from "@/lib/mi-carnet/repository";

export async function GET() {
  if (process.env.MI_CARNET_ENABLED !== "true") return accountError(404);
  try {
    const account = await getActiveAccount();
    if (!account) return accountError(401);
    if (!(await trackerAvailable(account.client))) return accountError(404);
    return accountJson({
      ok: true,
      journeys: await listJourneys(account.client),
    });
  } catch {
    return accountError(503);
  }
}
export async function POST(request: Request) {
  if (process.env.MI_CARNET_ENABLED !== "true") return accountError(404);
  if (
    !isTrustedOrigin(
      request.headers.get("origin"),
      process.env.ACCOUNT_APP_ORIGIN,
    )
  )
    return accountError(403);
  const rate = checkRateLimit(
    `tracker:${getClientIp(request)}`,
    120,
    10 * 60 * 1000,
  );
  if (!rate.allowed)
    return accountJson({ ok: false, error: "rate_limited" }, 429, {
      "Retry-After": String(rate.retryAfter),
    });
  const body = await readJsonBody(request, 512 * 1024);
  if (!body.ok) return accountError(body.status);
  const parsed = saveJourneyRequest.safeParse(body.value);
  if (!parsed.success || !validateJourney(parsed.data.document).success)
    return accountError(400);
  try {
    const account = await getActiveAccount();
    if (!account) return accountError(401);
    if (!(await trackerAvailable(account.client))) return accountError(404);
    const { id, expected_revision, mutation_id, document } = parsed.data;
    const { data, error } = await account.client.rpc("save_licence_journey", {
      p_id: id,
      p_expected_revision: expected_revision,
      p_mutation_id: mutation_id,
      p_document: document,
    });
    if (error) {
      if (error.code === "40001" || error.code === "23505")
        return accountJson({ ok: false, error: "conflict" }, 409);
      if (error.code === "23514" || error.code === "42501")
        return accountError(400);
      console.error("[mi-carnet] Save unavailable");
      return accountError(503);
    }
    const row = data?.[0];
    if (!row) return accountError(503);
    // RPC's generated status column is not part of the transport contract.
    const { status: _status, ...record } = row;
    void _status;
    return accountJson({ ok: true, journey: journeyRowSchema.parse(record) });
  } catch {
    console.error("[mi-carnet] Save unavailable");
    return accountError(503);
  }
}
export const PUT = () => accountMethodNotAllowed("GET, POST");
export const PATCH = () => accountMethodNotAllowed("GET, POST");
export const DELETE = () => accountMethodNotAllowed("GET, POST");
export const HEAD = () => accountMethodNotAllowed("GET, POST");
export const OPTIONS = () => accountMethodNotAllowed("GET, POST");
