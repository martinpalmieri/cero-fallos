import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

type QuestionReportReason =
  | "wrong_answer"
  | "confusing"
  | "typo"
  | "outdated"
  | "other";

type QuestionReportRequest = {
  questionId: string;
  reason: QuestionReportReason;
  note?: string;
  sourceType?: string;
  sourceTitle?: string;
  pageUrl?: string;
};

const ALLOWED_REASONS = new Set<QuestionReportReason>([
  "wrong_answer",
  "confusing",
  "typo",
  "outdated",
  "other",
]);

function parseOptionalString(
  value: unknown,
  maxLength: number,
): string | undefined | null {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

function parseBody(body: unknown): QuestionReportRequest | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;

  if (typeof record.questionId !== "string" || !record.questionId.trim()) {
    return null;
  }

  if (
    typeof record.reason !== "string" ||
    !ALLOWED_REASONS.has(record.reason as QuestionReportReason)
  ) {
    return null;
  }

  const note = parseOptionalString(record.note, 1000);
  if (note === null) return null;

  const sourceType = parseOptionalString(record.sourceType, 100);
  if (sourceType === null) return null;

  const sourceTitle = parseOptionalString(record.sourceTitle, 300);
  if (sourceTitle === null) return null;

  const pageUrl = parseOptionalString(record.pageUrl, 500);
  if (pageUrl === null) return null;

  return {
    questionId: record.questionId.trim(),
    reason: record.reason as QuestionReportReason,
    ...(note !== undefined ? { note } : {}),
    ...(sourceType !== undefined ? { sourceType } : {}),
    ...(sourceTitle !== undefined ? { sourceTitle } : {}),
    ...(pageUrl !== undefined ? { pageUrl } : {}),
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  }

  const parsed = parseBody(body);
  if (!parsed) {
    return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { error: "Reports backend not configured" },
      { status: 503 },
    );
  }

  const userAgent = request.headers.get("user-agent") ?? undefined;

  const { error } = await supabase.from("question_reports").insert({
    question_id: parsed.questionId,
    reason: parsed.reason,
    note: parsed.note ?? null,
    source_type: parsed.sourceType ?? null,
    source_title: parsed.sourceTitle ?? null,
    page_url: parsed.pageUrl ?? null,
    user_agent: userAgent ?? null,
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save report" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
