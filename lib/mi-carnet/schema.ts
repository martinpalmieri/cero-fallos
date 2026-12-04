import { z } from "zod";

const uuid = z.uuid();
const nullableId = uuid.nullable();
const precision = z.enum(["exact", "estimated", "unknown"]);
const money = z.number().int().min(0).max(100_000_000).nullable();
const text = z.string().trim().min(1).max(120).nullable();
export const evidenceDateSchema = z
  .object({
    value: z.string().max(10).nullable(),
    precision: z.enum(["exact", "estimated", "month", "unknown"]),
  })
  .strict();
export type EvidenceDate = z.infer<typeof evidenceDateSchema>;
export const unknownDate = (): EvidenceDate => ({
  value: null,
  precision: "unknown",
});
const coverage = z
  .object({
    state: z.enum(["unknown", "partial", "complete"]),
    reviewed_at: z.iso.datetime({ offset: true }).nullable(),
  })
  .strict();
const scoped = { id: uuid, school_period_id: nullableId };
export const periodSchema = z
  .object({
    id: uuid,
    private_label: text,
    province: text,
    municipality: text,
    start: evidenceDateSchema,
    end: evidenceDateSchema,
  })
  .strict();
export const milestoneSchema = z
  .object({
    ...scoped,
    kind: z.enum([
      "registration",
      "theory_pass",
      "first_practice",
      "practical_pass",
      "obtained",
    ]),
    date: evidenceDateSchema,
  })
  .strict();
export const lessonSchema = z
  .object({
    ...scoped,
    date: evidenceDateSchema,
    end_date: evidenceDateSchema,
    count: z.number().int().min(1).max(1000),
    minutes_per_lesson: z.number().int().min(1).max(480).nullable(),
    estimated: z.boolean(),
    payment_id: nullableId,
  })
  .strict();
export const paymentSchema = z
  .object({
    ...scoped,
    date: evidenceDateSchema,
    kind: z.enum(["paid", "quote"]),
    category: z.enum([
      "registration",
      "dgt",
      "medical",
      "materials",
      "lesson",
      "lesson_pack",
      "exam",
      "transfer",
      "other",
    ]),
    direction: z.enum(["payment", "refund"]),
    amount_cents: money,
    precision,
    purchased_minutes: z.number().int().min(1).max(480_000).nullable(),
  })
  .strict();
export const examSchema = z
  .object({
    ...scoped,
    kind: z.enum(["theory", "practical"]),
    status: z.enum(["scheduled", "completed", "cancelled"]),
    scheduled: evidenceDateSchema,
    taken: evidenceDateSchema,
    result: z.enum(["pass", "fail", "no_show", "unknown"]).nullable(),
    payment_id: nullableId,
  })
  .strict();
export const waitSchema = z
  .object({
    ...scoped,
    school_period_id: uuid,
    kind: z.enum(["first_practice", "practical_exam"]),
    ready: evidenceDateSchema,
    requested: evidenceDateSchema,
    quoted_from: evidenceDateSchema,
    quoted_to: evidenceDateSchema,
    status: z.enum(["active", "completed", "cancelled"]),
    service_id: nullableId,
    as_of: evidenceDateSchema,
  })
  .strict();
export const summarySchema = z
  .object({
    ...scoped,
    dimension: z.enum(["cost", "practice"]),
    amount_cents: money,
    amount_precision: precision,
    count: z.number().int().min(0).max(10000).nullable(),
    count_precision: precision,
    minutes: z.number().int().min(0).max(4_800_000).nullable(),
    minutes_precision: precision,
  })
  .strict();
// Strict structural schema is also emitted as JSON Schema for database validation.
export const journeyStructure = z
  .object({
    schema_version: z.literal(1),
    permit: z.literal("B"),
    status: z.enum(["active", "completed", "abandoned"]),
    mode: z.enum(["school", "independent", "mixed", "unknown"]),
    province: text,
    municipality: text,
    started: evidenceDateSchema,
    obtained: evidenceDateSchema,
    expense_coverage: coverage,
    practice_coverage: coverage,
    periods: z.array(periodSchema).max(50),
    milestones: z.array(milestoneSchema).max(100),
    lessons: z.array(lessonSchema).max(1000),
    payments: z.array(paymentSchema).max(1000),
    exams: z.array(examSchema).max(100),
    waits: z.array(waitSchema).max(100),
    summaries: z.array(summarySchema).max(102),
  })
  .strict();
export type Journey = z.infer<typeof journeyStructure>;
export type WaitEpisode = z.infer<typeof waitSchema>;
export type EntryKind =
  | "periods"
  | "milestones"
  | "lessons"
  | "payments"
  | "exams"
  | "waits"
  | "summaries";
export type JourneyEntry = Journey[EntryKind][number];
export const entryKinds: EntryKind[] = [
  "periods",
  "milestones",
  "lessons",
  "payments",
  "exams",
  "waits",
  "summaries",
];
export function emptyJourney(): Journey {
  return {
    schema_version: 1,
    permit: "B",
    status: "active",
    mode: "unknown",
    province: null,
    municipality: null,
    started: unknownDate(),
    obtained: unknownDate(),
    expense_coverage: { state: "unknown", reviewed_at: null },
    practice_coverage: { state: "unknown", reviewed_at: null },
    periods: [],
    milestones: [],
    lessons: [],
    payments: [],
    exams: [],
    waits: [],
    summaries: [],
  };
}
export function todayInSpain(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Madrid",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)?.value)
    .join("-");
}
export function validCalendarDate(value: string): boolean {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < "1900-01-01" ||
    value > "2100-12-31"
  )
    return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function dateBounds(date: EvidenceDate): [string, string] | null {
  if (!date.value || date.precision === "unknown") return null;
  if (
    date.precision === "month"
      ? !/^\d{4}-\d{2}$/.test(date.value) ||
        !validCalendarDate(date.value + "-01")
      : !validCalendarDate(date.value)
  )
    return null;
  if (date.precision === "month") {
    const [year, month] = date.value.split("-").map(Number);
    const last = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
    return [date.value + "-01", last];
  }
  return [date.value, date.value];
}
export function validateJourney(value: unknown, today = todayInSpain()) {
  return journeyStructure
    .superRefine((j, ctx) => {
      const issue = (message: string) =>
        ctx.addIssue({ code: "custom", message });
      const checkDate = (d: EvidenceDate, future = false) => {
        if (d.precision === "unknown") {
          if (d.value !== null)
            issue("Una fecha desconocida debe quedar vacía.");
          return;
        }
        if (
          !d.value ||
          (d.precision === "month"
            ? !/^\d{4}-\d{2}$/.test(d.value) ||
              !validCalendarDate(d.value + "-01")
            : !validCalendarDate(d.value))
        ) {
          issue("Revisa el formato y la precisión de las fechas.");
          return;
        }
        if (!future && dateBounds(d)![0] > today)
          issue("Una fecha real no puede estar en el futuro.");
      };
      const ordered = (a: EvidenceDate, b: EvidenceDate) => {
        const x = dateBounds(a),
          y = dateBounds(b);
        if (x && y && x[0] > y[1])
          issue("Revisa el orden de las fechas conocidas.");
      };
      const numericPrecision = (n: number | null, p: string) => {
        if ((n === null) !== (p === "unknown"))
          issue("Distingue los valores desconocidos de los conocidos.");
      };
      checkDate(j.started);
      checkDate(j.obtained);
      ordered(j.started, j.obtained);
      if (j.status !== "completed" && j.obtained.value)
        issue(
          "Marca el recorrido como conseguido para registrar la fecha final.",
        );
      const allIds = entryKinds.flatMap((k) => j[k].map((e) => e.id));
      if (new Set(allIds).size !== allIds.length)
        issue("Cada registro necesita un identificador distinto.");
      const periods = new Map(j.periods.map((p) => [p.id, p]));
      const scope = (
        e: { school_period_id: string | null },
        d?: EvidenceDate,
      ) => {
        if (e.school_period_id && !periods.has(e.school_period_id))
          issue("El periodo de autoescuela no pertenece a este recorrido.");
        const p = e.school_period_id ? periods.get(e.school_period_id) : null;
        if (p && d) {
          ordered(p.start, d);
          ordered(d, p.end);
        }
      };
      j.periods.forEach((p) => {
        checkDate(p.start);
        checkDate(p.end);
        ordered(p.start, p.end);
      });
      j.milestones.forEach((e) => {
        checkDate(e.date);
        scope(e, e.date);
      });
      const payments = new Map(j.payments.map((p) => [p.id, p]));
      const paymentLink = (e: {
        school_period_id: string | null;
        payment_id: string | null;
      }) => {
        if (!e.payment_id) return;
        const p = payments.get(e.payment_id);
        if (
          !p ||
          p.kind !== "paid" ||
          p.direction !== "payment" ||
          p.school_period_id !== e.school_period_id
        )
          issue("El gasto vinculado debe ser un pago del mismo periodo.");
      };
      j.lessons.forEach((e) => {
        checkDate(e.date);
        checkDate(e.end_date);
        ordered(e.date, e.end_date);
        scope(e, e.date);
        scope(e, e.end_date);
        paymentLink(e);
        if (e.count > 1 && !e.estimated)
          issue("Identifica los lotes históricos como aproximados.");
      });
      j.payments.forEach((e) => {
        checkDate(e.date, e.kind === "quote");
        scope(e, e.kind === "paid" ? e.date : undefined);
        numericPrecision(e.amount_cents, e.precision);
        if (e.amount_cents === 0)
          issue(
            "Un gasto individual debe ser positivo; usa un resumen para confirmar cero.",
          );
      });
      j.exams.forEach((e) => {
        checkDate(e.scheduled, true);
        checkDate(e.taken);
        scope(e, e.taken);
        paymentLink(e);
        if (e.status === "completed" && !e.result)
          issue("Indica el resultado o «desconocido».");
        if (
          e.status !== "completed" &&
          (e.result !== null || e.taken.value !== null)
        )
          issue(
            "Una convocatoria pendiente o cancelada no es un examen realizado.",
          );
      });
      const services = new Set<string>();
      j.waits.forEach((e) => {
        scope(e);
        checkDate(e.ready);
        checkDate(e.requested);
        checkDate(e.quoted_from, true);
        checkDate(e.quoted_to, true);
        checkDate(e.as_of);
        ordered(e.ready, e.requested);
        ordered(e.quoted_from, e.quoted_to);
        if (e.status === "active") {
          ordered(e.requested, e.as_of);
          ordered(e.ready, e.as_of);
        }
        if (e.status !== "completed") {
          if (e.service_id)
            issue("Solo una espera completada puede vincular un servicio.");
          return;
        }
        const service =
          e.kind === "first_practice"
            ? j.lessons.find((l) => l.id === e.service_id)
            : j.exams.find(
                (x) =>
                  x.id === e.service_id &&
                  x.kind === "practical" &&
                  x.status === "completed" &&
                  x.result !== "no_show",
              );
        if (!service || service.school_period_id !== e.school_period_id) {
          issue("Vincula un servicio realizado del mismo periodo.");
          return;
        }
        if ("count" in service && service.count !== 1)
          issue(
            "Una espera necesita la primera práctica individual, no un lote.",
          );
        if (services.has(service.id))
          issue("Un servicio no puede completar dos esperas.");
        services.add(service.id);
        const actual = "date" in service ? service.date : service.taken;
        ordered(e.requested, actual);
        ordered(e.ready, actual);
      });
      j.summaries.forEach((s) => {
        scope(s);
        numericPrecision(s.amount_cents, s.amount_precision);
        numericPrecision(s.count, s.count_precision);
        numericPrecision(s.minutes, s.minutes_precision);
        if (s.dimension === "cost" && (s.count !== null || s.minutes !== null))
          issue("Un resumen de gastos no contiene prácticas.");
        if (s.dimension === "practice" && s.amount_cents !== null)
          issue("Un resumen de prácticas no contiene gastos.");
        const overlapping = j.summaries.filter(
          (other) =>
            other.id !== s.id &&
            other.dimension === s.dimension &&
            (other.school_period_id === null ||
              s.school_period_id === null ||
              other.school_period_id === s.school_period_id),
        );
        const items =
          s.dimension === "cost"
            ? j.payments.filter((p) => p.kind === "paid")
            : j.lessons;
        if (
          overlapping.length ||
          items.some(
            (e) =>
              s.school_period_id === null ||
              e.school_period_id === s.school_period_id,
          )
        )
          issue(
            "Sustituye o concilia el resumen y el detalle antes de guardarlos: no se pueden sumar ambos.",
          );
      });
    })
    .safeParse(value);
}
export const saveJourneyRequest = z
  .object({
    id: uuid,
    expected_revision: z.number().int().min(0),
    mutation_id: uuid,
    document: journeyStructure,
  })
  .strict();
export type JourneyRow = {
  id: string;
  user_id: string;
  revision: number;
  last_mutation_id: string;
  created_at: string;
  updated_at: string;
  document: Journey;
};
export const journeyRowSchema = z
  .object({
    id: uuid,
    user_id: uuid,
    revision: z.number().int().positive(),
    last_mutation_id: uuid,
    created_at: z.string(),
    updated_at: z.string(),
    document: journeyStructure,
  })
  .strict();
