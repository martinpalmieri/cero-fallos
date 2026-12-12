"use client";
// Pieces of the Mi carnet tracker: menu rows and the read-only detail of one
// entry (with the milestone it was merged with in the timeline, if any).
import Link from "next/link";
import type { Journey } from "@/lib/mi-carnet/schema";
import { completedWaitDays } from "@/lib/mi-carnet/calculations";
import {
  categoryLabels,
  fmtDate,
  hours,
  milestoneLabels,
  money,
  resultLabels,
  schoolName,
  cap,
} from "@/lib/mi-carnet/format";
import { dependents, type Item } from "@/lib/mi-carnet/overview";
import { Icon } from "./icons";
import { Pill, btn, linkBtn } from "./ui";

export function MenuLink({
  icon,
  label,
  href,
  download,
}: {
  icon: string;
  label: string;
  href: string;
  download?: boolean;
}) {
  const cls =
    "flex min-h-14 w-full items-center gap-3 rounded-control px-1 py-2 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2";
  const inner = (
    <>
      <span className="grid h-10 w-10 place-items-center rounded-full bg-muted">
        <Icon name={icon} />
      </span>
      <span className="flex-1 font-semibold">{label}</span>
      <Icon name="right" className="h-4 w-4 text-muted-foreground" />
    </>
  );
  return download ? (
    <a href={href} download className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export function MenuRow({
  icon,
  label,
  detail,
  onClick,
}: {
  icon: string;
  label: string;
  detail?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 rounded-control px-1 py-2 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2"
    >
      <span className="grid h-10 w-10 place-items-center rounded-full bg-muted">
        <Icon name={icon} />
      </span>
      <span className="flex-1">
        <span className="block font-semibold">{label}</span>
        {detail && (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        )}
      </span>
      <Icon name="right" className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}

export type Merged = NonNullable<Item["merged"]>;
export function Detail({
  item,
  j,
  today: t,
  onOutcome,
  onEditMerged,
  onDeleteMerged,
}: {
  item: Item;
  j: Journey;
  today: string;
  onOutcome: () => void;
  onEditMerged: (m: Merged) => void;
  onDeleteMerged: (m: Merged) => void;
}) {
  const rows: Array<[string, string]> = [];
  const e = item.entry as Record<string, unknown>;
  const school = schoolName(j, (e.school_period_id as string | null) ?? null);
  if (item.kind === "payments") {
    const p = j.payments.find((x) => x.id === item.entry.id)!;
    rows.push([
      "Tipo",
      p.kind === "quote"
        ? "Presupuesto (no suma)"
        : p.direction === "refund"
          ? "Devolución"
          : "Pago",
    ]);
    rows.push([
      "Importe",
      p.amount_cents === null
        ? "No lo sé"
        : `${money(p.amount_cents)}${p.precision === "estimated" ? " (aproximado)" : ""}`,
    ]);
    rows.push(["Concepto", categoryLabels[p.category]]);
    rows.push(["Fecha", cap(fmtDate(p.date, t, true))]);
    if (p.purchased_minutes)
      rows.push(["Clases compradas", hours(p.purchased_minutes)]);
    const deps = dependents(j, "payments", p.id);
    if (deps.length) rows.push(["Relacionado", deps.join(", ")]);
  } else if (item.kind === "lessons") {
    const l = j.lessons.find((x) => x.id === item.entry.id)!;
    rows.push(["Clases", String(l.count)]);
    rows.push([l.count > 1 ? "Desde" : "Fecha", cap(fmtDate(l.date, t, true))]);
    if (l.count > 1) rows.push(["Hasta", cap(fmtDate(l.end_date, t, true))]);
    rows.push([
      "Duración",
      l.minutes_per_lesson
        ? `${l.minutes_per_lesson} min${l.count > 1 ? " cada una" : ""}`
        : "No lo sé",
    ]);
    const p = l.payment_id
      ? j.payments.find((x) => x.id === l.payment_id)
      : null;
    rows.push([
      "Pago asociado",
      p
        ? `${categoryLabels[p.category]} de ${p.amount_cents !== null ? money(p.amount_cents) : "importe sin anotar"}`
        : "Ninguno",
    ]);
    if (l.estimated) rows.push(["Datos de la práctica", "Aproximados"]);
  } else if (item.kind === "exams") {
    const x = j.exams.find((y) => y.id === item.entry.id)!;
    rows.push(["Examen", x.kind === "theory" ? "Teórico" : "Práctico"]);
    rows.push([
      "Estado",
      x.status === "scheduled"
        ? "Con fecha"
        : x.status === "completed"
          ? "Ya te examinaste"
          : "Cancelado",
    ]);
    rows.push([
      x.status === "completed" ? "Fecha" : "Fecha prevista",
      cap(fmtDate(x.status === "completed" ? x.taken : x.scheduled, t, true)),
    ]);
    if (x.status === "completed")
      rows.push(["Resultado", resultLabels[x.result ?? "unknown"]]);
    const p = x.payment_id
      ? j.payments.find((y) => y.id === x.payment_id)
      : null;
    if (p)
      rows.push([
        "Pagado con",
        `${categoryLabels[p.category]} · ${p.amount_cents !== null ? money(p.amount_cents) : "sin importe"}`,
      ]);
  } else if (item.kind === "waits") {
    const w = j.waits.find((y) => y.id === item.entry.id)!;
    rows.push([
      "Esperando",
      w.kind === "first_practice"
        ? "La primera clase práctica"
        : "Fecha para el examen práctico",
    ]);
    rows.push(["Lo pediste", cap(fmtDate(w.requested, t, true))]);
    if (w.ready.value)
      rows.push(["Listo/a desde", cap(fmtDate(w.ready, t, true))]);
    if (w.quoted_from.value)
      rows.push([
        "Te dijeron",
        w.quoted_to.value
          ? `Entre ${fmtDate(w.quoted_from, t)} y ${fmtDate(w.quoted_to, t)}`
          : fmtDate(w.quoted_from, t),
      ]);
    const done = completedWaitDays(j, w);
    rows.push([
      "Estado",
      w.status === "active"
        ? `Sigues esperando${w.requested.value && w.requested.precision === "exact" ? ` · ${Math.round((Date.parse(t) - Date.parse(w.requested.value)) / 864e5)} días` : ""}`
        : w.status === "completed"
          ? `Terminada${done !== null ? ` en ${done} días` : ""}`
          : "Cancelada",
    ]);
    rows.push(["Confirmado por última vez", cap(fmtDate(w.as_of, t, true))]);
  } else if (item.kind === "periods") {
    const p = j.periods.find((y) => y.id === item.entry.id)!;
    rows.push(["Nombre", p.private_label ?? "Sin nombre"]);
    rows.push([
      "Lugar",
      [p.municipality, p.province].filter(Boolean).join(", ") || "Sin indicar",
    ]);
    rows.push(["Desde", cap(fmtDate(p.start, t, true))]);
    rows.push([
      "Hasta",
      p.end.value ? cap(fmtDate(p.end, t, true)) : "Sigues aquí",
    ]);
  } else if (item.kind === "milestones") {
    const m = j.milestones.find((y) => y.id === item.entry.id)!;
    rows.push(["Qué pasó", milestoneLabels[m.kind]]);
    rows.push(["Fecha", cap(fmtDate(m.date, t, true))]);
  } else if (item.kind === "summaries") {
    const s = j.summaries.find((y) => y.id === item.entry.id)!;
    rows.push(["Total", item.amount?.text ?? ""]);
    rows.push(["Abarca", school ?? "Todo el recorrido"]);
    if (s.dimension === "practice")
      rows.push([
        "Minutos",
        s.minutes === null ? "No lo sé" : hours(s.minutes),
      ]);
  }
  if (school && item.kind !== "periods" && item.kind !== "summaries")
    rows.push(["Autoescuela", school]);
  const scheduled =
    item.kind === "exams" &&
    j.exams.find((y) => y.id === item.entry.id)?.status === "scheduled";
  return (
    <div className="space-y-5">
      {item.amount && item.kind === "payments" && (
        <p className="stat-number text-4xl font-extrabold tracking-tight">
          {item.amount.text}
        </p>
      )}
      {item.pill && <Pill {...item.pill} />}
      <dl className="divide-y divide-border rounded-card border border-border">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="text-right font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {item.merged &&
        item.merged.kind === "milestones" &&
        (() => {
          const m = item.merged.entry as Journey["milestones"][number];
          return (
            <div className="rounded-control bg-muted px-4 py-3">
              <p className="font-semibold">
                También lo anotaste como paso del recorrido
              </p>
              <p className="text-sm text-muted-foreground">
                {milestoneLabels[m.kind]} · {cap(fmtDate(m.date, t, true))}. En
                tu historial sale una sola vez; aquí puedes corregir cada uno
                por separado.
              </p>
              <div className="mt-1 flex flex-wrap gap-x-5">
                <button
                  type="button"
                  className={`${linkBtn} text-sm`}
                  onClick={() => onEditMerged(item.merged!)}
                >
                  Editar el paso
                </button>
                <button
                  type="button"
                  className={`${linkBtn} text-sm`}
                  onClick={() => onDeleteMerged(item.merged!)}
                >
                  Eliminar el paso
                </button>
              </div>
            </div>
          );
        })()}
      {scheduled && j.status === "active" && (
        <button type="button" className={`${btn()} w-full`} onClick={onOutcome}>
          Ya me he examinado: anotar resultado
        </button>
      )}
    </div>
  );
}
