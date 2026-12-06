import type { Journey, EvidenceDate, WaitEpisode } from "./schema";

export function dayDifference(
  start: EvidenceDate,
  end: EvidenceDate,
): number | null {
  if (
    start.precision !== "exact" ||
    end.precision !== "exact" ||
    !start.value ||
    !end.value
  )
    return null;
  return Math.round(
    (Date.parse(end.value + "T00:00:00Z") -
      Date.parse(start.value + "T00:00:00Z")) /
      86400000,
  );
}
export function completedWaitDays(
  j: Journey,
  wait: WaitEpisode,
): number | null {
  if (wait.status !== "completed" || !wait.service_id) return null;
  const service =
    wait.kind === "first_practice"
      ? j.lessons.find((l) => l.id === wait.service_id)
      : j.exams.find(
          (e) =>
            e.id === wait.service_id &&
            e.status === "completed" &&
            e.kind === "practical" &&
            e.result !== "no_show",
        );
  if (!service || service.school_period_id !== wait.school_period_id)
    return null;
  return dayDifference(
    wait.requested,
    "date" in service ? service.date : service.taken,
  );
}
export function calculateJourney(j: Journey, today: string) {
  const paid = j.payments.filter((p) => p.kind === "paid");
  const costs = j.summaries.filter((s) => s.dimension === "cost");
  const practices = j.summaries.filter((s) => s.dimension === "practice");
  const knownAmounts = [
    ...paid.map((p) =>
      p.amount_cents === null
        ? null
        : p.amount_cents * (p.direction === "refund" ? -1 : 1),
    ),
    ...costs.map((s) => s.amount_cents),
  ];
  const recorded = knownAmounts.filter((n): n is number => n !== null);
  const spendCents = recorded.length
    ? recorded.reduce((sum, n) => sum + n, 0)
    : null;
  const hasUnknownAmounts = knownAmounts.some((n) => n === null);
  const estimatedSpend =
    paid.some((p) => p.precision === "estimated") ||
    costs.some((s) => s.amount_precision === "estimated");
  const counts = [
    ...j.lessons.map((l) => l.count),
    ...practices.map((s) => s.count),
  ];
  const minutes = [
    ...j.lessons.map((l) =>
      l.minutes_per_lesson === null ? null : l.count * l.minutes_per_lesson,
    ),
    ...practices.map((s) => s.minutes),
  ];
  const knownCounts = counts.filter((n): n is number => n !== null);
  const lessonCount = knownCounts.length
    ? knownCounts.reduce((a, b) => a + b, 0)
    : null;
  const lessonMinutes =
    minutes.length && !minutes.includes(null)
      ? minutes.reduce<number>((a, b) => a + (b ?? 0), 0)
      : null;
  const exactEnd: EvidenceDate = { precision: "exact", value: today };
  const elapsedDays =
    j.status === "abandoned"
      ? null
      : dayDifference(
          j.started,
          j.status === "completed" ? j.obtained : exactEnd,
        );
  return {
    spendCents,
    hasUnknownAmounts,
    estimatedSpend,
    lessonCount,
    lessonMinutes,
    elapsedDays,
    partialCount: counts.includes(null),
    estimatedPractice:
      j.lessons.some((l) => l.estimated) ||
      practices.some(
        (s) =>
          s.count_precision === "estimated" ||
          s.minutes_precision === "estimated",
      ),
    finalCostCents:
      j.status === "completed" &&
      j.expense_coverage.state === "complete" &&
      !hasUnknownAmounts
        ? spendCents
        : null,
    stage:
      j.status === "completed"
        ? "Carnet conseguido"
        : j.status === "abandoned"
          ? "Recorrido archivado"
          : j.exams.some(
                (e) => e.status === "scheduled" && e.kind === "practical",
              )
            ? "Examen práctico pendiente"
            : j.lessons.length || practices.length
              ? "En prácticas"
              : j.milestones.some((m) => m.kind === "theory_pass")
                ? "Teórico aprobado"
                : "Preparando el carnet",
  };
}
export function pricePerHour(
  amountCents: number | null,
  purchasedMinutes: number | null,
): number | null {
  return amountCents === null || !purchasedMinutes
    ? null
    : Math.round((amountCents * 60) / purchasedMinutes);
}
export function displayDate(date: EvidenceDate): string {
  if (!date.value) return "Fecha desconocida";
  const parts = date.value.split("-");
  const label =
    date.precision === "month"
      ? `${parts[1]}/${parts[0]} (mes)`
      : `${parts[2]}/${parts[1]}/${parts[0]}`;
  return date.precision === "estimated" ? `${label} (aproximada)` : label;
}
export function euros(cents: number | null): string {
  return cents === null
    ? "Sin registrar"
    : new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
      }).format(cents / 100);
}
