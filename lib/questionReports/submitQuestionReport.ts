import type { QuestionReportReason } from "@/lib/questionReports/localQuestionReports";

export async function submitQuestionReport(args: {
  questionId: string;
  reason: QuestionReportReason;
  note?: string;
  sourceType?: string;
  sourceTitle?: string;
  pageUrl?: string;
}): Promise<{ ok: true; remote: boolean } | { ok: false; error: string }> {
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
    try {
      const data = (await response.json()) as { error?: string };
      if (typeof data.error === "string" && data.error.length > 0) {
        error = data.error;
      }
    } catch {
      // ignore JSON parse errors
    }

    return { ok: false, error };
  } catch {
    return { ok: false, error: "Network error" };
  }
}
