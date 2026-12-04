import { type Journey } from "@/lib/mi-carnet/schema";
import {
  calculateJourney,
  completedWaitDays,
  dayDifference,
  displayDate,
  euros,
  pricePerHour,
} from "@/lib/mi-carnet/calculations";
const coverageLabels = {
  unknown: "Cobertura sin revisar",
  partial: "Registro parcial",
  complete: "Registro completo según tu revisión",
};
export function TrackerSummary({
  journey: j,
  today,
}: {
  journey: Journey;
  today: string;
}) {
  const totals = calculateJourney(j, today);
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{totals.stage}</h2>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-card border border-border bg-surface p-4">
          <dt>Dinero registrado</dt>
          <dd className="mt-2 text-3xl font-bold">
            {euros(totals.spendCents)}
          </dd>
          <dd className="mt-2 text-sm text-muted-foreground">
            {coverageLabels[j.expense_coverage.state]}
            {totals.estimatedSpend ? " · incluye importes aproximados" : ""}
            {totals.hasUnknownAmounts ? " · faltan importes" : ""}
          </dd>
          {totals.spendCents !== null && totals.spendCents < 0 && (
            <dd className="mt-2 text-sm">
              Las devoluciones superan los pagos: revisa el detalle.
            </dd>
          )}
          {j.status === "completed" && totals.finalCostCents === null && (
            <dd className="mt-2 text-sm">
              Todavía no se puede presentar como coste final.
            </dd>
          )}
        </div>
        <div className="rounded-card border border-border bg-surface p-4">
          <dt>
            {j.status === "completed"
              ? "Duración del recorrido"
              : "Días desde el inicio"}
          </dt>
          <dd className="mt-2 text-3xl font-bold">
            {totals.elapsedDays ?? "Sin fecha exacta"}
          </dd>
          <dd className="mt-2 text-sm">Inicio: {displayDate(j.started)}</dd>
        </div>
        <div className="rounded-card border border-border bg-surface p-4">
          <dt>Clases registradas</dt>
          <dd className="mt-2 text-3xl font-bold">
            {totals.lessonCount ?? "Sin registrar"}
          </dd>
          <dd className="mt-2 text-sm text-muted-foreground">
            {coverageLabels[j.practice_coverage.state]}
            {totals.partialCount ? " · faltan cantidades" : ""}
            {totals.estimatedPractice ? " · incluye aproximaciones" : ""}
          </dd>
        </div>
        <div className="rounded-card border border-border bg-surface p-4">
          <dt>Minutos de práctica</dt>
          <dd className="mt-2 text-3xl font-bold">
            {totals.lessonMinutes ?? "Duración desconocida"}
          </dd>
        </div>
      </dl>
      {j.waits.length > 0 && (
        <section className="space-y-3">
          <h3 className="text-lg font-bold">Tus esperas, sin mezclar fechas</h3>
          {j.waits.map((wait) => {
            const completed = completedWaitDays(j, wait);
            const ongoing =
              wait.status === "active"
                ? dayDifference(wait.requested, {
                    value: today,
                    precision: "exact",
                  })
                : null;
            const preparation = dayDifference(wait.ready, wait.requested);
            return (
              <div
                key={wait.id}
                className="rounded-control border border-border p-4"
              >
                <p className="font-semibold">
                  {wait.kind === "first_practice"
                    ? "Primera práctica"
                    : "Examen práctico"}{" "}
                  ·{" "}
                  {j.periods.find((p) => p.id === wait.school_period_id)
                    ?.private_label ?? "Autoescuela sin nombre"}
                </p>
                <p>
                  {wait.status === "cancelled"
                    ? "Espera cancelada. No cuenta como espera completada."
                    : wait.status === "completed"
                      ? completed === null
                        ? "Completada, sin intervalo exacto calculable."
                        : `${completed} días desde la solicitud hasta el servicio.`
                      : ongoing === null
                        ? "Sigues esperando; falta la fecha exacta de solicitud."
                        : `${ongoing} días desde que lo solicitaste; sigues esperando.`}
                </p>
                {preparation !== null && (
                  <p className="text-sm">
                    Preparación → solicitud: {preparation} días (intervalo
                    distinto).
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  Última confirmación: {displayDate(wait.as_of)}
                </p>
              </div>
            );
          })}
        </section>
      )}
      {j.payments.some(
        (p) =>
          p.kind === "paid" &&
          p.direction === "payment" &&
          ["lesson", "lesson_pack"].includes(p.category) &&
          p.amount_cents !== null &&
          p.purchased_minutes !== null,
      ) && (
        <details>
          <summary className="min-h-11 cursor-pointer py-2 font-semibold">
            Precio comparable de las prácticas compradas
          </summary>
          <ul className="space-y-2">
            {j.payments
              .filter(
                (p) =>
                  p.kind === "paid" &&
                  p.direction === "payment" &&
                  ["lesson", "lesson_pack"].includes(p.category) &&
                  p.amount_cents !== null &&
                  p.purchased_minutes !== null,
              )
              .map((p) => (
                <li key={p.id}>
                  {displayDate(p.date)} ·{" "}
                  {euros(pricePerHour(p.amount_cents, p.purchased_minutes))} /
                  60 min{p.precision === "estimated" ? " (aproximado)" : ""}
                </li>
              ))}
          </ul>
          <p className="mt-2 text-sm">
            Solo el precio de ese pago y sus minutos comprados; no dividimos
            todos tus gastos entre las horas de clase.
          </p>
        </details>
      )}
    </section>
  );
}
