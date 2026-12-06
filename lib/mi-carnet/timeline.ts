import {
  type Journey,
  type EntryKind,
  type JourneyEntry,
  unknownDate,
} from "./schema";
import { displayDate, euros } from "./calculations";
const milestones = {
  registration: "Matriculación",
  theory_pass: "Teórico aprobado",
  first_practice: "Primera práctica",
  practical_pass: "Práctico aprobado",
  obtained: "Carnet conseguido",
};
export function journeyTimeline(j: Journey): Array<{
  kind: EntryKind;
  entry: JourneyEntry;
  label: string;
  date: string;
  sort: string;
}> {
  const rows: Array<{
    kind: EntryKind;
    entry: JourneyEntry;
    label: string;
    date: string;
    sort: string;
  }> = [];
  const add = (
    kind: EntryKind,
    entry: JourneyEntry,
    label: string,
    d = unknownDate(),
  ) =>
    rows.push({
      kind,
      entry,
      label,
      date: displayDate(d),
      sort: d.value ?? "9999",
    });
  j.periods.forEach((e) =>
    add(
      "periods",
      e,
      `Autoescuela: ${e.private_label ?? "sin nombre"}${e.end.value ? " · periodo cerrado" : ""}`,
      e.start,
    ),
  );
  j.milestones.forEach((e) => add("milestones", e, milestones[e.kind], e.date));
  j.lessons.forEach((e) =>
    add(
      "lessons",
      e,
      `${e.count} práctica${e.count === 1 ? "" : "s"} · ${e.minutes_per_lesson ?? "?"} min/clase${e.estimated ? " · aproximado" : ""}`,
      e.date,
    ),
  );
  j.payments.forEach((e) =>
    add(
      "payments",
      e,
      `${e.kind === "quote" ? "Presupuesto" : e.direction === "refund" ? "Devolución" : "Gasto"} · ${euros(e.amount_cents)}${e.precision === "estimated" ? " · aproximado" : ""}`,
      e.date,
    ),
  );
  j.exams.forEach((e) =>
    add(
      "exams",
      e,
      `${e.kind === "theory" ? "Teórico" : "Práctico"} · ${{ scheduled: "pendiente", completed: "realizado", cancelled: "cancelado" }[e.status]}${e.result ? " · " + { pass: "apto", fail: "no apto", no_show: "no presentado", unknown: "resultado desconocido" }[e.result] : ""}`,
      e.status === "completed" ? e.taken : e.scheduled,
    ),
  );
  j.waits.forEach((e) =>
    add(
      "waits",
      e,
      `Espera de ${e.kind === "first_practice" ? "prácticas" : "examen"} · ${{ active: "en curso", completed: "completada", cancelled: "cancelada" }[e.status]}`,
      e.requested,
    ),
  );
  j.summaries.forEach((e) =>
    add(
      "summaries",
      e,
      e.dimension === "cost"
        ? `Resumen histórico · ${euros(e.amount_cents)}`
        : `Resumen histórico · ${e.count ?? "?"} clases · ${e.minutes ?? "?"} min`,
    ),
  );
  return rows.sort(
    (a, b) =>
      a.sort.localeCompare(b.sort) || a.entry.id.localeCompare(b.entry.id),
  );
}
