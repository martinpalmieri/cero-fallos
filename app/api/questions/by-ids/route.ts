import { NextResponse } from "next/server";
import { checkQuestionsByIdsRateLimit } from "@/lib/rateLimit/questionsByIdsRateLimit";
import { getPublishedQuestionById } from "@/lib/questions/loadQuestions";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { parseQuestionIds } from "@/lib/questionReports/validation";
import type { Question } from "@/lib/questions/schema";

export const HEAD = methodNotAllowed;
export const OPTIONS = methodNotAllowed;

function methodNotAllowed() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405, headers: { Allow: "POST" } },
  );
}

export function GET() {
  return methodNotAllowed();
}

export function PUT() {
  return methodNotAllowed();
}

export function PATCH() {
  return methodNotAllowed();
}

export function DELETE() {
  return methodNotAllowed();
}

export async function POST(request: Request) {
  const rate = checkQuestionsByIdsRateLimit(request);
  if (!rate.allowed) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  const body = await readJsonBody(request);
  if (!body.ok) return NextResponse.json({ ok: false, error: "invalid_request" }, { status: body.status });
  const ids = parseQuestionIds(body.value);
  if (ids === null) return NextResponse.json({ ok: false, error: "invalid_request" }, { status: 400 });
  try {
    const questions = ids.map(getPublishedQuestionById).filter((question): question is Question => question !== undefined);
    return NextResponse.json({ ok: true, questions });
  } catch {
    console.error("[questions/by-ids] Failed to load questions");
    return NextResponse.json({ ok: false, error: "could_not_load_questions" }, { status: 500 });
  }
}
