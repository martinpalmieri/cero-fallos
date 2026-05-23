import type { QuestionReportReason } from "@/lib/questionReports/localQuestionReports";

export type SubmitQuestionReportResult =
  | { ok: true; remote: boolean }
  | {
      ok: false;
      error: string;
      code?: "rate_limited" | "invalid_report" | "not_configured" | "server";
    };

export async function submitQuestionReport(args: {
  questionId: string;
  reason: QuestionReportReason;
  note?: string;
  sourceType?: string;
  sourceTitle?: string;
  pageUrl?: string;
}): Promise<SubmitQuestionReportResult> {
  try {
    const response = await fetch("/api/question-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(args),
    });

    if (response.ok) {
      return { ok: true, remote: true };
    }

    let error = "Could not save report";
    let code: "rate_limited" | "invalid_report" | "not_configured" | "server" =
      "server";

    try {
      const data = (await response.json()) as { error?: string };
      if (typeof data.error === "string" && data.error.length > 0) {
        error = data.error;
        if (data.error === "rate_limited") {
          code = "rate_limited";
        } else if (data.error === "invalid_report") {
          code = "invalid_report";
        } else if (data.error === "reports_not_configured") {
          code = "not_configured";
        }
      }
    } catch {
      // ignore JSON parse errors
    }

    if (response.status === 429) {
      code = "rate_limited";
    }

    return { ok: false, error, code };
  } catch {
    return { ok: false, error: "Network error", code: "server" };
  }
}
