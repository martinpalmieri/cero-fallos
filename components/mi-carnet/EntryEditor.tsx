"use client";
import { useState } from "react";
import {
  accountButton,
  accountInput,
} from "@/components/accounts/AccountShell";
import { DateField, readDate } from "./DateField";
import { fields, entryLabels, type FieldSpec } from "./fields";
import {
  evidenceDateSchema,
  type Journey,
  type JourneyEntry,
  type EntryKind,
  validateJourney,
} from "@/lib/mi-carnet/schema";
import { displayDate, euros } from "@/lib/mi-carnet/calculations";

type Props = {
  kind: EntryKind;
  entry: JourneyEntry;
  journey: Journey;
  busy: boolean;
  onDirty: () => void;
  onCancel: () => void;
  onSave: (next: Journey) => Promise<boolean>;
};
export function EntryEditor({
  kind,
  entry,
  journey,
  busy,
  onDirty,
  onCancel,
  onSave,
}: Props) {
  const [error, setError] = useState("");
  function value(key: string): unknown {
    return Object.entries(entry).find(([name]) => name === key)?.[1];
  }
  function options(field: FieldSpec): Array<[string, string]> {
    if (field.type === "period")
      return [
        ["", kind === "summaries" ? "Todo el recorrido" : "Sin atribuir"],
        ...journey.periods.map(
          (p) =>
            [p.id, p.private_label ?? "Autoescuela sin nombre"] as [
              string,
              string,
            ],
        ),
      ];
    if (field.type === "payment")
      return [
        ["", "Ninguno"],
        ...journey.payments
          .filter((p) => p.kind === "paid" && p.direction === "payment")
          .map(
            (p) =>
              [p.id, `${euros(p.amount_cents)} · ${displayDate(p.date)}`] as [
                string,
                string,
              ],
          ),
      ];
    if (field.type === "service")
      return [
        ["", "Ninguno"],
        ...journey.lessons
          .filter((l) => l.count === 1)
          .map(
            (l) =>
              [l.id, `Práctica · ${displayDate(l.date)}`] as [string, string],
          ),
        ...journey.exams
          .filter(
            (e) =>
              e.kind === "practical" &&
              e.status === "completed" &&
              e.result !== "no_show",
          )
          .map(
            (e) =>
              [e.id, `Examen · ${displayDate(e.taken)}`] as [string, string],
          ),
      ];
    return field.options ?? [];
  }
  return (
    <section className="rounded-card border border-border bg-surface p-4 sm:p-6">
      <h2 className="mb-5 text-xl font-bold">{entryLabels[kind]}</h2>
      <form
        className="space-y-5"
        onChange={onDirty}
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const record: Record<string, unknown> = { id: entry.id };
          for (const field of fields[kind]) {
            const raw = data.get(field.key);
            if (field.type === "date")
              record[field.key] = readDate(data, field.key);
            else if (field.type === "checkbox")
              record[field.key] = raw === "on";
            else if (field.type === "number")
              record[field.key] =
                raw === "" || raw === null
                  ? null
                  : field.key === "amount_cents"
                    ? Math.round(Number(raw) * 100)
                    : Number(raw);
            else record[field.key] = raw === "" ? null : raw;
          }
          let next: unknown = {
            ...journey,
            [kind]: [...journey[kind].filter((e) => e.id !== entry.id), record],
          };
          if (kind === "summaries" && data.get("replace") === "on") {
            if (
              !window.confirm(
                "Se sustituirá el detalle de esta dimensión y periodo por el resumen. No se puede deshacer. ¿Continuar?",
              )
            )
              return;
            const scope = record.school_period_id;
            const match = (e: { school_period_id: string | null }) =>
              scope === null || e.school_period_id === scope;
            const summaries = journey.summaries.filter(
              (s) =>
                s.id !== entry.id &&
                !(
                  s.dimension === record.dimension &&
                  (scope === null ||
                    s.school_period_id === null ||
                    s.school_period_id === scope)
                ),
            );
            if (record.dimension === "cost") {
              const removed = new Set(
                journey.payments
                  .filter((p) => p.kind === "paid" && match(p))
                  .map((p) => p.id),
              );
              next = {
                ...journey,
                summaries: [...summaries, record],
                payments: journey.payments.filter((p) => !removed.has(p.id)),
                lessons: journey.lessons.map((l) => ({
                  ...l,
                  payment_id:
                    l.payment_id && removed.has(l.payment_id)
                      ? null
                      : l.payment_id,
                })),
                exams: journey.exams.map((e) => ({
                  ...e,
                  payment_id:
                    e.payment_id && removed.has(e.payment_id)
                      ? null
                      : e.payment_id,
                })),
              };
            } else
              next = {
                ...journey,
                summaries: [...summaries, record],
                lessons: journey.lessons.filter((l) => !match(l)),
              };
          }
          const parsed = validateJourney(next);
          if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Revisa los datos.");
            return;
          }
          if (await onSave(parsed.data)) setError("");
        }}
      >
        <fieldset disabled={busy} className="space-y-5 min-w-0">
          {fields[kind].map((field) => {
            if (field.type === "date")
              return (
                <DateField
                  key={field.key}
                  name={field.key}
                  label={field.label}
                  initial={evidenceDateSchema.parse(value(field.key))}
                />
              );
            if (field.type === "checkbox")
              return (
                <label key={field.key} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    name={field.key}
                    defaultChecked={value(field.key) === true}
                    className="mt-1 h-5 w-5 shrink-0"
                  />
                  {field.label}
                </label>
              );
            const raw = value(field.key);
            const initial =
              raw === null || raw === undefined
                ? ""
                : String(
                    field.key === "amount_cents" && typeof raw === "number"
                      ? raw / 100
                      : raw,
                  );
            return (
              <label key={field.key} className="block space-y-2">
                <span className="font-semibold">{field.label}</span>
                {["select", "period", "payment", "service"].includes(
                  field.type,
                ) ? (
                  <select
                    className={accountInput}
                    name={field.key}
                    defaultValue={initial}
                  >
                    {options(field).map(([v, label]) => (
                      <option key={v} value={v}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    className={accountInput}
                    type={field.type}
                    name={field.key}
                    defaultValue={initial}
                    step={field.step ?? "1"}
                    min={field.min}
                    max={field.max}
                    maxLength={field.type === "text" ? 120 : undefined}
                    inputMode={field.type === "number" ? "decimal" : undefined}
                  />
                )}
                {field.hint && (
                  <span className="block text-sm text-muted-foreground">
                    {field.hint}
                  </span>
                )}
              </label>
            );
          })}
          {kind === "summaries" && (
            <>
              <p className="text-sm">
                Sin periodo, el resumen cubre todo el recorrido. Usa cero solo
                si confirmas que no hubo gastos o clases. La precisión y la
                cobertura se revisan por separado.
              </p>
              <label className="flex items-start gap-3">
                <input
                  name="replace"
                  type="checkbox"
                  className="mt-1 h-5 w-5 shrink-0"
                />
                <span>
                  Sustituir el detalle y otros resúmenes que se solapen. Si una
                  práctica está vinculada a una espera, conserva ese historial y
                  resuelve el vínculo antes de sustituirla.
                </span>
              </label>
            </>
          )}
          <p role="alert" className="text-sm">
            {error}
          </p>
          <div className="flex flex-wrap gap-3">
            <button className={accountButton} disabled={busy} type="submit">
              {busy ? "Guardando…" : "Guardar"}
            </button>
            <button
              type="button"
              className="min-h-12 px-4 underline"
              disabled={busy}
              onClick={onCancel}
            >
              Cancelar
            </button>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
