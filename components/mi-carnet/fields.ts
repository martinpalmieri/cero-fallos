import {
  unknownDate,
  type EntryKind,
  type JourneyEntry,
} from "@/lib/mi-carnet/schema";
export const entryLabels: Record<EntryKind, string> = {
  periods: "Periodo de autoescuela",
  milestones: "Hito",
  lessons: "Práctica",
  payments: "Gasto",
  exams: "Examen",
  waits: "Espera",
  summaries: "Resumen histórico",
};
export type FieldSpec = {
  key: string;
  label: string;
  type:
    | "date"
    | "number"
    | "text"
    | "select"
    | "checkbox"
    | "period"
    | "payment"
    | "service";
  options?: Array<[string, string]>;
  step?: string;
  min?: number;
  max?: number;
  hint?: string;
};
const date = (key: string, label: string): FieldSpec => ({
  key,
  label,
  type: "date",
});
const select = (
  key: string,
  label: string,
  options: Array<[string, string]>,
): FieldSpec => ({ key, label, type: "select", options });
const period: FieldSpec = {
  key: "school_period_id",
  label: "Periodo de autoescuela",
  type: "period",
  hint: "Sin atribuir si no lo sabes. No deducimos la autoescuela de tu municipio.",
};
const payment: FieldSpec = {
  key: "payment_id",
  label: "Pago ya registrado (opcional)",
  type: "payment",
  hint: "Vincularlo no vuelve a sumarlo. Para un pack, vincula sus clases al mismo pago.",
};
const precisions: Array<[string, string]> = [
  ["unknown", "Desconocido"],
  ["exact", "Exacto"],
  ["estimated", "Aproximado"],
];
export const fields: Record<EntryKind, FieldSpec[]> = {
  periods: [
    {
      key: "private_label",
      label: "Nombre privado de la autoescuela",
      type: "text",
    },
    { key: "province", label: "Provincia de la autoescuela", type: "text" },
    { key: "municipality", label: "Municipio de la autoescuela", type: "text" },
    date("start", "Inicio del periodo"),
    date("end", "Fin del periodo"),
  ],
  milestones: [
    period,
    select("kind", "Hito", [
      ["registration", "Matriculación"],
      ["theory_pass", "Teórico aprobado"],
      ["first_practice", "Primera práctica"],
      ["practical_pass", "Práctico aprobado"],
      ["obtained", "Carnet conseguido"],
    ]),
    date("date", "Fecha del hito"),
  ],
  lessons: [
    period,
    date("date", "Fecha o inicio del lote"),
    date("end_date", "Fin del lote (si lo conoces)"),
    {
      key: "count",
      label: "Número de clases",
      type: "number",
      min: 1,
      max: 1000,
    },
    {
      key: "minutes_per_lesson",
      label: "Minutos por clase (deja vacío si no lo sabes)",
      type: "number",
      min: 1,
      max: 480,
    },
    {
      key: "estimated",
      label: "Es un lote histórico o un registro aproximado",
      type: "checkbox",
    },
    payment,
  ],
  payments: [
    period,
    select("kind", "Tipo de importe", [
      ["paid", "Importe ya pagado o devuelto"],
      ["quote", "Presupuesto: todavía no pagado"],
    ]),
    select("category", "Concepto", [
      ["registration", "Matrícula"],
      ["dgt", "Tasas DGT"],
      ["medical", "Reconocimiento médico"],
      ["materials", "Material teórico"],
      ["lesson", "Clase práctica"],
      ["lesson_pack", "Pack de prácticas"],
      ["exam", "Examen / gestión"],
      ["transfer", "Traslado"],
      ["other", "Otro"],
    ]),
    select("direction", "Movimiento", [
      ["payment", "Pago"],
      ["refund", "Devolución"],
    ]),
    {
      key: "amount_cents",
      label: "Importe en euros (vacío si desconocido)",
      type: "number",
      step: "0.01",
      min: 0,
      max: 1000000,
    },
    select("precision", "Precisión del importe", precisions),
    date("date", "Fecha"),
    {
      key: "purchased_minutes",
      label: "Minutos de prácticas comprados (opcional)",
      type: "number",
      min: 1,
      max: 480000,
    },
  ],
  exams: [
    period,
    select("kind", "Tipo de examen", [
      ["theory", "Teórico"],
      ["practical", "Práctico"],
    ]),
    select("status", "Estado", [
      ["scheduled", "Pendiente / convocado"],
      ["completed", "Realizado"],
      ["cancelled", "Cancelado"],
    ]),
    date("scheduled", "Fecha prevista"),
    date("taken", "Fecha real"),
    select("result", "Resultado", [
      ["", "Sin resultado todavía"],
      ["unknown", "Desconocido"],
      ["pass", "Apto"],
      ["fail", "No apto"],
      ["no_show", "No presentado"],
    ]),
    payment,
  ],
  waits: [
    period,
    select("kind", "Qué estás esperando", [
      ["first_practice", "Primera práctica"],
      ["practical_exam", "Examen práctico"],
    ]),
    select("status", "Estado de la espera", [
      ["active", "Sigo esperando"],
      ["completed", "Espera completada"],
      ["cancelled", "Cancelada / traslado"],
    ]),
    date("ready", "Desde cuándo estabas preparado/a"),
    date("requested", "Cuándo lo solicitaste realmente"),
    date(
      "quoted_from",
      "Fecha anunciada por la autoescuela (o inicio del intervalo)",
    ),
    date("quoted_to", "Fin del intervalo anunciado (opcional)"),
    {
      key: "service_id",
      label: "Práctica individual o examen realizado que completó la espera",
      type: "service",
    },
    date("as_of", "Última fecha en que confirmaste esta situación"),
  ],
  summaries: [
    period,
    select("dimension", "Qué quieres resumir", [
      ["cost", "Coste neto total"],
      ["practice", "Clases / minutos totales"],
    ]),
    {
      key: "amount_cents",
      label: "Coste neto total en euros (solo gastos)",
      type: "number",
      step: "0.01",
      min: 0,
      max: 1000000,
    },
    select("amount_precision", "Precisión del coste", precisions),
    {
      key: "count",
      label: "Clases totales (solo prácticas)",
      type: "number",
      min: 0,
      max: 10000,
    },
    select("count_precision", "Precisión del número de clases", precisions),
    {
      key: "minutes",
      label: "Minutos totales (vacío si desconocido)",
      type: "number",
      min: 0,
      max: 4800000,
    },
    select("minutes_precision", "Precisión de los minutos", precisions),
  ],
};
export function newEntry(kind: EntryKind): JourneyEntry {
  const base = { id: crypto.randomUUID(), school_period_id: null };
  switch (kind) {
    case "periods":
      return {
        id: base.id,
        private_label: null,
        province: null,
        municipality: null,
        start: unknownDate(),
        end: unknownDate(),
      };
    case "milestones":
      return { ...base, kind: "registration", date: unknownDate() };
    case "lessons":
      return {
        ...base,
        date: unknownDate(),
        end_date: unknownDate(),
        count: 1,
        minutes_per_lesson: null,
        estimated: false,
        payment_id: null,
      };
    case "payments":
      return {
        ...base,
        kind: "paid",
        category: "registration",
        direction: "payment",
        amount_cents: null,
        precision: "unknown",
        date: unknownDate(),
        purchased_minutes: null,
      };
    case "exams":
      return {
        ...base,
        kind: "theory",
        status: "scheduled",
        scheduled: unknownDate(),
        taken: unknownDate(),
        result: null,
        payment_id: null,
      };
    case "waits":
      return {
        ...base,
        school_period_id: "",
        kind: "first_practice",
        status: "active",
        ready: unknownDate(),
        requested: unknownDate(),
        quoted_from: unknownDate(),
        quoted_to: unknownDate(),
        service_id: null,
        as_of: unknownDate(),
      };
    case "summaries":
      return {
        ...base,
        dimension: "cost",
        amount_cents: null,
        amount_precision: "unknown",
        count: null,
        count_precision: "unknown",
        minutes: null,
        minutes_precision: "unknown",
      };
  }
}
