// Spanish display helpers for Mi carnet. Pure functions over stored values:
// a month-precision date is never shown with an invented day.
import type { EvidenceDate, Journey } from "./schema";

const SHORT = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];
const LONG = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  return Math.round(
    (Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000,
  );
}

/** Human Spanish date for an evidence date. Never invents a day for a month. */
export function fmtDate(d: EvidenceDate, today: string, long = false): string {
  if (!d.value || d.precision === "unknown") return "Sin fecha";
  const [y, m, day] = d.value.split("-").map(Number);
  const months = long ? LONG : SHORT;
  if (d.precision === "month")
    return long ? `${months[m - 1]} de ${y}` : `${months[m - 1]} ${y}`;
  let label: string;
  if (d.value === today) label = "hoy";
  else if (d.value === addDays(today, -1)) label = "ayer";
  else if (d.value === addDays(today, 1)) label = "mañana";
  else
    label =
      String(y) === today.slice(0, 4)
        ? `${day} ${long ? "de " + months[m - 1] : months[m - 1]}`
        : `${day} ${long ? "de " + months[m - 1] + " de" : months[m - 1]} ${y}`;
  if (d.precision === "estimated") return `hacia el ${label}`;
  return label;
}
/** "14 de enero" — for near-future dates where the year is obvious. */
export function dayMonth(value: string): string {
  const [, m, d] = value.split("-").map(Number);
  return `${d} de ${LONG[m - 1]}`;
}
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export function monthHeading(value: string): string {
  const [y, m] = value.split("-").map(Number);
  return `${cap(LONG[m - 1])} de ${y}`;
}

export function money(cents: number, opts: { sign?: boolean } = {}): string {
  const whole = cents % 100 === 0;
  const text = new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
    useGrouping: "always",
  }).format(Math.abs(cents) / 100);
  if (cents < 0) return `−${text}`;
  return opts.sign ? `+${text}` : text;
}
export function hours(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
export const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export function sortKey(d: EvidenceDate): string | null {
  if (!d.value || d.precision === "unknown") return null;
  return d.precision === "month" ? d.value + "-15" : d.value;
}

export const categoryLabels = {
  registration: "Matrícula",
  dgt: "Tasas de la DGT",
  medical: "Reconocimiento médico",
  materials: "Material de estudio",
  lesson: "Clase práctica",
  lesson_pack: "Pack de clases",
  exam: "Examen y gestiones",
  transfer: "Cambio de autoescuela",
  other: "Otros gastos",
} as const;
export type Category = keyof typeof categoryLabels;
export const categories = Object.keys(categoryLabels) as Category[];

export const milestoneLabels = {
  registration: "Te matriculaste",
  theory_pass: "Teórico aprobado",
  first_practice: "Primera clase práctica",
  practical_pass: "Práctico aprobado",
  obtained: "Carnet conseguido",
} as const;

export const resultLabels = {
  pass: "Apto",
  fail: "No apto",
  no_show: "No presentado",
  unknown: "Resultado sin anotar",
} as const;

export function schoolName(j: Journey, periodId: string | null): string | null {
  if (!periodId) return null;
  const p = j.periods.find((x) => x.id === periodId);
  return p ? (p.private_label ?? "Autoescuela sin nombre") : null;
}
export function openPeriod(j: Journey) {
  return j.periods.find((p) => !p.end.value) ?? null;
}
