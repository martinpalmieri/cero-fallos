import { NextResponse } from "next/server";
import { checkQuestionReportRateLimit } from "@/lib/rateLimit/questionReportsRateLimit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getPublishedQuestionById } from "@/lib/questions/loadQuestions";
import { readJsonBody } from "@/lib/http/readJsonBody";
import { parseReport } from "@/lib/questionReports/validation";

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
  const rate = checkQuestionReportRateLimit(request);
  if (!rate.allowed) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  const body = await readJsonBody(request);
  if (!body.ok) return NextResponse.json({ ok: false, error: "invalid_report" }, { status: body.status });
  // Next can construct request.url with an internal hostname. Host is the
  // authority that routed this request; it is used only to validate page context,
  // never for authentication, redirects or an outbound request.
  const requestUrl = new URL(request.url);
  requestUrl.host = request.headers.get("host") ?? requestUrl.host;
  const parsed = parseReport(body.value, requestUrl.origin);
  const question = parsed && getPublishedQuestionById(parsed.questionId);
  if (!parsed || !question) return NextResponse.json({ ok: false, error: "invalid_report" }, { status: 400 });

  try {
    const supabase = getSupabaseAdmin();
    if (!supabase) return NextResponse.json({ ok: false, error: "reports_not_configured" }, { status: 503 });
    const { error } = await supabase.from("question_reports").insert({
      question_id: question.id,
      reason: parsed.reason,
      note: parsed.note ?? null,
      source_type: question.sourceType,
      source_title: question.source?.title ?? null,
      page_url: parsed.pageUrl ?? null,
      user_agent: request.headers.get("user-agent")?.slice(0, 512) ?? null,
    });
    if (error) {
      // Provider messages can contain submitted text; log only a fixed diagnostic.
      console.error("[question-reports] Storage insert failed");
      return NextResponse.json({ ok: false, error: "could_not_save_report" }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    console.error("[question-reports] Storage unavailable");
    return NextResponse.json({ ok: false, error: "could_not_save_report" }, { status: 503 });
  }
}
