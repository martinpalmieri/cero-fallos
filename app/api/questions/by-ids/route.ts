import { NextResponse } from "next/server";
import { isQuestionsByIdsRateLimited } from "@/lib/rateLimit/questionsByIdsRateLimit";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import type { Question } from "@/lib/questions/schema";

const MAX_IDS = 100;
const MAX_ID_LENGTH = 80;

function methodNotAllowed() {
  return NextResponse.json(
    { ok: false, error: "method_not_allowed" },
    { status: 405 },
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

function parseIds(body: unknown): string[] | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return null;
  }

  const record = body as Record<string, unknown>;
  if (!Array.isArray(record.ids)) {
    return null;
  }

  const ids: string[] = [];
  const seen = new Set<string>();

  for (const id of record.ids) {
    if (typeof id !== "string") {
      return null;
    }

    if (id.length === 0 || id.length > MAX_ID_LENGTH) {
      return null;
    }

    if (seen.has(id)) {
      continue;
    }

    seen.add(id);
    ids.push(id);

    if (ids.length > MAX_IDS) {
      return null;
    }
  }

  return ids;
}

export async function POST(request: Request) {
  if (isQuestionsByIdsRateLimited(request)) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "invalid_request" },
      { status: 400 },
    );
  }

  const ids = parseIds(body);
  if (ids === null) {
    return NextResponse.json(
      { ok: false, error: "invalid_request" },
      { status: 400 },
    );
  }

  if (ids.length === 0) {
    return NextResponse.json({ ok: true, questions: [] });
  }

  try {
    const byId = new Map(
      getPublishedQuestions().map((question) => [question.id, question] as const),
    );

    const questions: Question[] = [];
    for (const id of ids) {
      const question = byId.get(id);
      if (question) {
        questions.push(question);
      }
    }

    return NextResponse.json({ ok: true, questions });
  } catch (error) {
    console.error("[questions/by-ids] Failed to load questions", error);
    return NextResponse.json(
      { ok: false, error: "could_not_load_questions" },
      { status: 500 },
    );
  }
}
