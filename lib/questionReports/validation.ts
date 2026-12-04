import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullish();
const reportSchema = z.object({
  questionId: z.string().trim().min(1).max(64),
  reason: z.enum(["wrong_answer", "confusing", "typo", "outdated", "other"]),
  note: optionalText(1000),
  // Retain compatibility with existing clients, but never store their provenance.
  sourceType: optionalText(100),
  sourceTitle: optionalText(300),
  pageUrl: optionalText(500),
}).refine((data) => !["wrong_answer", "outdated"].includes(data.reason) || (data.note?.length ?? 0) >= 8);

export function parseReport(body: unknown, origin: string) {
  const result = reportSchema.safeParse(body);
  if (!result.success) return null;
  const data = result.data;
  let pageUrl: string | undefined;
  if (data.pageUrl) {
    if (!data.pageUrl.startsWith("/") && !/^https?:\/\//i.test(data.pageUrl)) return null;
    try {
      const url = new URL(data.pageUrl, origin);
      if (url.origin !== origin || url.username || url.password) return null;
      pageUrl = url.pathname;
    } catch { return null; }
  }
  return { questionId: data.questionId, reason: data.reason, note: data.note || undefined, pageUrl };
}

const idsSchema = z.object({ ids: z.array(z.string().min(1).max(80)).max(100) });
export function parseQuestionIds(body: unknown): string[] | null {
  const result = idsSchema.safeParse(body);
  return result.success ? [...new Set(result.data.ids)] : null;
}
