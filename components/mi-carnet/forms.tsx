"use client";
// Entry forms. Each one edits ONE existing schema entry and only shows the
// fields relevant to the answers so far. Hidden values are reset on save only
// when the schema requires it, and the form says so before saving.
import { useState, type ReactNode } from "react";
import type {
  EvidenceDate,
  Journey,
  JourneyEntry,
  EntryKind,
} from "@/lib/mi-carnet/schema";
import {
  categoryLabels,
  categories,
  fmtDate,
  hours,
  money,
  openPeriod,
  plural,
  schoolName,
  type Category,
} from "@/lib/mi-carnet/format";
import {
  Check,
  Choice,
  DateInput,
  Field,
  LocationPicker,
  MoneyField,
  INVALID_AMOUNT,
  type MoneyValue,
  Notice,
  NumberField,
  btn,
  input,
  linkBtn,
} from "./ui";
import { packs } from "@/lib/mi-carnet/overview";

export type Built =
  | {
      ok: true;
      journey: Journey;
      saved: string;
      replace?: { dimension: "cost" | "practice"; count: number };
    }
  | { ok: false };
export type FormProps<E> = {
  journey: Journey;
  entry: E;
  isNew: boolean;
  today: string;
  bind: (build: () => Built) => void;
  dirty: () => void;
  preset?: string;
};

type P<K extends EntryKind> = Journey[K][number];
const upsert = <K extends EntryKind>(j: Journey, kind: K, e: P<K>): Journey => {
  const list = j[kind] as Array<P<K>>;
  const exists = list.some((x) => x.id === e.id);
  return {
    ...j,
    [kind]: exists ? list.map((x) => (x.id === e.id ? e : x)) : [...list, e],
  };
};

function Section({ children }: { children: ReactNode }) {
  return <div className="space-y-6">{children}</div>;
}
function More({
  children,
  label = "Más detalles",
}: {
  children: ReactNode;
  label?: string;
}) {
  return (
    <details className="group rounded-control border border-border px-4">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold">
        {label}
        <span
          aria-hidden="true"
          className="text-muted-foreground group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <div className="space-y-6 pb-5 pt-2">{children}</div>
    </details>
  );
}
function PeriodSelect({
  j,
  value,
  onChange,
  label = "¿De qué autoescuela?",
  none = "Ninguna en concreto",
}: {
  j: Journey;
  value: string | null;
  onChange: (v: string | null) => void;
  label?: string;
  none?: string | null;
}) {
  if (!j.periods.length) return null;
  return (
    <Choice
      legend={label}
      layout="cards"
      value={value ?? "none"}
      onChange={(v) => onChange(v === "none" ? null : v)}
      options={[
        ...j.periods.map((p) => ({
          value: p.id,
          label: p.private_label ?? "Autoescuela sin nombre",
          detail: p.end.value ? "Anterior" : "Actual",
        })),
        ...(none ? [{ value: "none", label: none }] : []),
      ]}
    />
  );
}

/* ───────────── Gasto ───────────── */
type Payment = P<"payments">;
export function ExpenseForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Payment>) {
  const [type, setType] = useState<"payment" | "refund" | "quote">(
    entry.kind === "quote" ? "quote" : entry.direction,
  );
  const [amount, setAmount] = useState<MoneyValue>({
    cents: entry.amount_cents,
    unknown: !isNew && entry.amount_cents === null,
    approx: entry.precision === "estimated",
    invalid: false,
  });
  const [category, setCategory] = useState<Category | null>(
    isNew ? null : entry.category,
  );
  const [date, setDate] = useState<EvidenceDate>(
    isNew ? { value: today, precision: "exact" } : entry.date,
  );
  const [period, setPeriod] = useState<string | null>(
    isNew ? (openPeriod(j)?.id ?? null) : entry.school_period_id,
  );
  const initialLessons = entry.purchased_minutes
    ? Math.round(entry.purchased_minutes / 45)
    : 10;
  const [packCount, setPackCount] = useState<number | null>(
    entry.purchased_minutes
      ? entry.purchased_minutes % 45 === 0
        ? initialLessons
        : null
      : null,
  );
  const [packMin, setPackMin] = useState<number | null>(
    entry.purchased_minutes && entry.purchased_minutes % 45 === 0 ? 45 : null,
  );
  const [rawMinutes] = useState(entry.purchased_minutes);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  const lessonish = category === "lesson" || category === "lesson_pack";
  const minutes =
    lessonish && type !== "refund"
      ? packCount && packMin
        ? packCount * packMin
        : packCount === null && packMin === null
          ? rawMinutes
          : null
      : null;
  const losesMinutes = !isNew && entry.purchased_minutes && !minutes;
  const links =
    j.lessons.filter((l) => l.payment_id === entry.id).length +
    j.exams.filter((e) => e.payment_id === entry.id).length;

  bind(() => {
    const e: Record<string, string> = {};
    if (!category) e.category = "Elige qué has pagado.";
    if (!amount.unknown && amount.cents === null)
      e.amount = "Escribe el importe o marca «No sé el importe».";
    if (!amount.unknown && amount.invalid)
      e.amount = INVALID_AMOUNT;
    if (!amount.unknown && amount.cents === 0)
      e.amount = "Si no pagaste nada, no hace falta anotarlo.";
    if (
      (date.precision === "exact" ||
        date.precision === "estimated" ||
        date.precision === "month") &&
      !date.value
    )
      e.date = "Elige la fecha o marca «No lo sé».";
    if (
      date.value &&
      type !== "quote" &&
      date.value.slice(0, date.precision === "month" ? 7 : 10) >
        (date.precision === "month" ? today.slice(0, 7) : today)
    )
      e.date =
        "Esa fecha aún no ha llegado. Si todavía no lo has pagado, anótalo como presupuesto.";
    if (links && type !== "payment")
      e.type = `Este pago está asociado a ${plural(links, "clase o examen", "clases o exámenes")}. Antes de cambiar el tipo de gasto, abre cada clase o examen y quita ese pago.`;
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    const next: Payment = {
      ...entry,
      kind: type === "quote" ? "quote" : "paid",
      direction: type === "refund" ? "refund" : "payment",
      category: category!,
      amount_cents: amount.unknown ? null : amount.cents,
      precision: amount.unknown
        ? "unknown"
        : amount.approx
          ? "estimated"
          : "exact",
      date,
      school_period_id: period,
      purchased_minutes: minutes ?? null,
    };
    return {
      ok: true,
      journey: upsert(j, "payments", next),
      saved:
        type === "quote"
          ? "Presupuesto guardado"
          : type === "refund"
            ? "Devolución guardada"
            : "Gasto guardado",
    };
  });

  const advanced = !isNew && (type !== "payment" || amount.approx);
  const typeChoice = (
    <Choice
      legend="¿Qué es?"
      legendHidden={!advanced}
      layout="segmented"
      value={type}
      onChange={set(setType)}
      error={errors.type}
      options={[
        { value: "payment", label: "Pago" },
        { value: "refund", label: "Devolución" },
        { value: "quote", label: "Presupuesto" },
      ]}
    />
  );
  const approxCheck = !amount.unknown && (
    <Check
      label="Es una cantidad aproximada"
      checked={amount.approx}
      onChange={(v) => set(setAmount)({ ...amount, approx: v })}
    />
  );
  return (
    <Section>
      {advanced && typeChoice}
      {type === "quote" && (
        <Notice>
          Un presupuesto es un precio que aún no has pagado. Lo guardamos aparte
          y <strong>no suma</strong> en lo que llevas gastado.
        </Notice>
      )}
      <MoneyField
        label={
          type === "refund"
            ? "¿Cuánto te devolvieron?"
            : type === "quote"
              ? "¿Cuánto te pidieron?"
              : "¿Cuánto pagaste?"
        }
        cents={amount.cents}
        unknown={amount.unknown}
        approx={amount.approx}
        onChange={set(setAmount)}
        error={errors.amount}
        allowUnknown={type !== "quote"}
        approxInline={advanced}
        autoFocus={isNew}
      />
      <Choice
        legend={type === "refund" ? "¿De qué era?" : "¿En qué?"}
        layout="chips"
        value={category}
        onChange={set(setCategory)}
        error={errors.category}
        options={categories.map((c) => ({
          value: c,
          label: categoryLabels[c],
        }))}
      />
      {lessonish && type !== "refund" && (
        <fieldset className="space-y-2">
          <legend className="font-semibold">
            ¿Cuántas clases incluye?{" "}
            <span className="font-normal text-muted-foreground">
              (opcional)
            </span>
          </legend>
          <div className="flex flex-wrap items-center gap-2">
            <NumberField
              id="pack-count"
              value={packCount}
              onChange={set(setPackCount)}
              suffix="clases de"
            />
            <NumberField
              id="pack-min"
              value={packMin}
              onChange={set(setPackMin)}
              max={480}
              suffix="min"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {minutes
              ? `${hours(minutes)} en total. Así podremos decirte cuántas te quedan y el precio por hora.`
              : "Si no lo sabes, déjalo vacío."}
          </p>
        </fieldset>
      )}
      {losesMinutes ? (
        <Notice tone="warn">
          Este gasto tenía {hours(entry.purchased_minutes!)} de clase compradas.
          Con este concepto ya no aplican y se quitarán al guardar.
        </Notice>
      ) : null}
      <DateInput
        legend={type === "quote" ? "¿De cuándo es el presupuesto?" : "¿Cuándo?"}
        value={date}
        onChange={set(setDate)}
        today={today}
        error={errors.date}
        allowFuture={type === "quote"}
      />
      <More label={advanced ? "Más detalles" : "Más opciones"}>
        {!advanced && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              ¿Te han devuelto dinero o solo te han dado un precio?
            </p>
            {typeChoice}
          </div>
        )}
        {!advanced && approxCheck}
        <PeriodSelect j={j} value={period} onChange={set(setPeriod)} />
      </More>
    </Section>
  );
}

/* ───────────── Clase práctica ───────────── */
type Lesson = P<"lessons">;
const durations = [30, 45, 60, 90];
export function LessonForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Lesson>) {
  const lastMinutes =
    [...j.lessons].reverse().find((l) => l.minutes_per_lesson)
      ?.minutes_per_lesson ?? null;
  const [many, setMany] = useState(entry.count > 1);
  const [date, setDate] = useState<EvidenceDate>(
    isNew ? { value: today, precision: "exact" } : entry.date,
  );
  const [end, setEnd] = useState<EvidenceDate>(entry.end_date);
  const [count, setCount] = useState<number | null>(
    entry.count > 1 ? entry.count : 5,
  );
  const [minutes, setMinutes] = useState<number | null | "other">(
    isNew ? lastMinutes : entry.minutes_per_lesson,
  );
  const [other, setOther] = useState<number | null>(
    entry.minutes_per_lesson && !durations.includes(entry.minutes_per_lesson)
      ? entry.minutes_per_lesson
      : null,
  );
  const [approx, setApprox] = useState(entry.count === 1 && entry.estimated);
  const [period, setPeriod] = useState<string | null>(
    isNew ? (openPeriod(j)?.id ?? null) : entry.school_period_id,
  );
  const available = packs(j).filter(
    (p) => p.payment.school_period_id === period,
  );
  // Never link silently: a new lesson starts unlinked and we only *suggest* the open pack.
  const suggestion = isNew
    ? (available.find((p) => p.remaining && p.remaining > 0) ?? null)
    : null;
  const [payment, setPayment] = useState<string | null>(
    isNew ? null : entry.payment_id,
  );
  const [answered, setAnswered] = useState<"yes" | "no" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  const usedByWait = j.waits.some((w) => w.service_id === entry.id);

  bind(() => {
    const e: Record<string, string> = {};
    if (many && (!count || count < 2))
      e.count =
        "Indica cuántas clases (2 o más). Para una sola, elige «Una clase».";
    if (date.precision !== "unknown" && !date.value)
      e.date = "Elige la fecha o marca «No lo sé».";
    if (many && usedByWait)
      e.count =
        "Esta clase cerró una espera, así que tiene que seguir siendo una sola.";
    if (minutes === "other" && !other)
      e.minutes = "Escribe los minutos o elige «No lo sé».";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    const next: Lesson = {
      ...entry,
      date,
      end_date: many ? end : { value: null, precision: "unknown" },
      count: many ? count! : 1,
      minutes_per_lesson: minutes === "other" ? other : minutes,
      estimated: many ? true : approx,
      payment_id:
        payment && available.some((p) => p.payment.id === payment)
          ? payment
          : null,
      school_period_id: period,
    };
    return {
      ok: true,
      journey: upsert(j, "lessons", next),
      saved: many ? `${count} clases guardadas` : "Clase guardada",
    };
  });

  const packName = (p: (typeof available)[number]) =>
    `${p.payment.category === "lesson_pack" ? "bono" : "pago"} de ${p.payment.amount_cents !== null ? money(p.payment.amount_cents) : "importe sin anotar"} (${fmtDate(p.payment.date, today)})`;
  const leftText = (p: (typeof available)[number]) => {
    if (p.remaining === null) return null;
    const per = j.lessons.find(
      (l) => l.payment_id === p.payment.id,
    )?.minutes_per_lesson;
    const n = per ? Math.floor(p.remaining / per) : 0;
    return n
      ? `Te quedan ${plural(n, "clase", "clases")}.`
      : `Te quedan ${hours(p.remaining)}.`;
  };
  const minuteChoice = (
    <Choice
      legend={many ? "¿Cuánto duraba cada una?" : "¿Cuánto duró?"}
      value={
        minutes === null
          ? "unknown"
          : minutes === "other"
            ? "other"
            : String(minutes)
      }
      error={errors.minutes}
      onChange={set((v: string) =>
        setMinutes(
          v === "unknown" ? null : v === "other" ? "other" : Number(v),
        ),
      )}
      options={[
        ...durations.map((d) => ({ value: String(d), label: `${d} min` })),
        { value: "other", label: "Otra" },
        { value: "unknown", label: "No lo sé" },
      ]}
    />
  );
  return (
    <Section>
      {many ? (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">Varias clases a la vez</p>
            {!usedByWait && (
              <button
                type="button"
                className={linkBtn}
                onClick={() => {
                  setMany(false);
                  dirty();
                  setErrors({});
                }}
              >
                Solo una
              </button>
            )}
          </div>
          <Field
            label="¿Cuántas clases?"
            id="count"
            error={errors.count}
            hint="Útil si las anotas tarde o no recuerdas cada día. Las guardamos como aproximadas."
          >
            <NumberField
              id="count"
              value={count}
              onChange={set(setCount)}
              suffix="clases"
              error={errors.count}
            />
          </Field>
          <DateInput
            legend="¿Desde cuándo?"
            value={date}
            onChange={set(setDate)}
            today={today}
            quick={false}
            error={errors.date}
          />
          <DateInput
            legend="¿Hasta cuándo?"
            value={end}
            onChange={set(setEnd)}
            today={today}
            quick={false}
          />
        </>
      ) : (
        <DateInput
          legend="¿Cuándo fue?"
          value={date}
          onChange={set(setDate)}
          today={today}
          error={errors.date}
        />
      )}
      {minuteChoice}
      {minutes === "other" && (
        <NumberField
          id="other-min"
          value={other}
          onChange={set(setOther)}
          max={480}
          suffix="minutos"
        />
      )}
      {suggestion && answered === null && (
        <div
          className="rounded-control bg-muted px-4 py-3"
          role="group"
          aria-label={
            many ? "¿Están incluidas en este pago?" : "¿Está incluida en este pago?"
          }
        >
          <p className="font-semibold">
            {many ? "¿Están incluidas" : "¿Está incluida"} en el{" "}
            {packName(suggestion)}?
          </p>
          {leftText(suggestion) && (
            <p className="text-sm text-muted-foreground">
              {leftText(suggestion)} Si eliges este pago, el tiempo de práctica
              se descontará del saldo y el coste no se sumará de nuevo.
            </p>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              className={btn({ variant: "secondary" })}
              onClick={() => {
                setPayment(suggestion.payment.id);
                setAnswered("yes");
                dirty();
              }}
            >
              Sí, usar este pago
            </button>
            <button
              type="button"
              className={btn({ variant: "ghost" })}
              onClick={() => {
                setPayment(null);
                setAnswered("no");
                dirty();
              }}
            >
              No
            </button>
          </div>
        </div>
      )}
      {suggestion && answered !== null && (
        <p className="flex flex-wrap items-center gap-x-3 text-sm">
          <span>
            {answered === "yes"
              ? `Has elegido el ${packName(suggestion)}.`
              : "Sin pago asociado."}
          </span>
          <button
            type="button"
            className={`${linkBtn} text-sm`}
            onClick={() => {
              setAnswered(null);
              setPayment(null);
            }}
          >
            Cambiar
          </button>
        </p>
      )}
      {!isNew && available.length > 0 && (
        <Choice
          legend={many ? "¿Qué pago cubre estas clases?" : "¿Qué pago cubre esta clase?"}
          layout="cards"
          value={payment ?? "none"}
          onChange={set((v: string) => setPayment(v === "none" ? null : v))}
          hint="Si eliges un pago ya anotado, el coste no se sumará de nuevo a tus gastos."
          options={[
            ...available.map((p) => ({
              value: p.payment.id,
              label: `${categoryLabels[p.payment.category]} de ${p.payment.amount_cents !== null ? money(p.payment.amount_cents) : "importe sin anotar"}`,
              detail: `${fmtDate(p.payment.date, today)}${p.remaining !== null ? ` · quedan ${hours(p.remaining)}` : ""}`,
            })),
            {
              value: "none",
              label: "No, la pagué aparte o aún no la he pagado",
            },
          ]}
        />
      )}
      {!many && isNew && (
        <button
          type="button"
          className={`${linkBtn} -mt-2 text-sm`}
          onClick={() => {
            setMany(true);
            dirty();
            setErrors({});
          }}
        >
          ¿Varias clases a la vez? Anótalas juntas
        </button>
      )}
      <More>
        {!many && !isNew && !usedByWait && (
          <Check
            label="Fueron varias clases a la vez"
            checked={false}
            onChange={() => {
              setMany(true);
              dirty();
            }}
          />
        )}
        {!many && (
          <Check
            label="No recuerdo bien los detalles: guárdala como aproximada"
            checked={approx}
            onChange={set(setApprox)}
          />
        )}
        <PeriodSelect
          j={j}
          value={period}
          onChange={set((v: string | null) => {
            setPeriod(v);
            setPayment(null);
            setAnswered(null);
          })}
        />
      </More>
    </Section>
  );
}

/* ───────────── Examen ───────────── */
type Exam = P<"exams">;
export function ExamForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
  preset,
}: FormProps<Exam>) {
  const outcomeFlow = preset === "outcome";
  const [kind, setKind] = useState(
    isNew
      ? preset === "theory"
        ? "theory"
        : preset === "practical" ||
            j.milestones.some((m) => m.kind === "theory_pass")
          ? "practical"
          : "theory"
      : entry.kind,
  );
  const [status, setStatus] = useState<Exam["status"]>(
    outcomeFlow ? "completed" : entry.status,
  );
  const [taken, setTaken] = useState<EvidenceDate>(
    entry.status === "completed"
      ? entry.taken
      : entry.scheduled.value && entry.scheduled.value.slice(0, 10) <= today
        ? entry.scheduled
        : { value: today, precision: "exact" },
  );
  const [scheduled, setScheduled] = useState<EvidenceDate>(entry.scheduled);
  const [result, setResult] = useState<Exam["result"]>(
    outcomeFlow ? null : entry.result,
  );
  const [period, setPeriod] = useState<string | null>(
    isNew ? (openPeriod(j)?.id ?? null) : entry.school_period_id,
  );
  const fees = j.payments.filter(
    (p) =>
      p.kind === "paid" &&
      p.direction === "payment" &&
      (p.category === "dgt" || p.category === "exam") &&
      p.school_period_id === period,
  );
  const [payment, setPayment] = useState<string | null>(entry.payment_id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  const losesResult =
    !isNew && entry.status === "completed" && status !== "completed";
  const inWait = j.waits.some((w) => w.service_id === entry.id);

  bind(() => {
    const e: Record<string, string> = {};
    if (status === "completed" && !result)
      e.result = "Elige el resultado o «No lo recuerdo».";
    if (status === "completed" && taken.precision !== "unknown" && !taken.value)
      e.taken = "Elige la fecha o marca «No lo sé».";
    if (
      status === "completed" &&
      taken.value &&
      taken.value.slice(0, 10) > today
    )
      e.taken =
        "Esa fecha aún no ha llegado. Si aún no te has examinado, elige «Tengo fecha».";
    if (
      status === "scheduled" &&
      scheduled.precision !== "unknown" &&
      !scheduled.value
    )
      e.scheduled = "Elige la fecha o marca «No lo sé».";
    if (inWait && (status !== "completed" || result === "no_show"))
      e.status =
        "Este examen cerró una espera. Para cambiarlo, edita antes esa espera.";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    const next: Exam = {
      ...entry,
      kind,
      status,
      scheduled: status === "completed" && isNew ? taken : scheduled,
      taken:
        status === "completed" ? taken : { value: null, precision: "unknown" },
      result: status === "completed" ? result : null,
      payment_id:
        payment && fees.some((f) => f.id === payment) ? payment : null,
      school_period_id: period,
    };
    return {
      ok: true,
      journey: upsert(j, "exams", next),
      saved:
        status === "completed"
          ? result === "pass"
            ? "¡Enhorabuena! Examen guardado"
            : "Examen guardado"
          : status === "scheduled"
            ? "Fecha de examen guardada"
            : "Examen guardado",
    };
  });

  return (
    <Section>
      {!outcomeFlow && (
        <Choice
          legend="¿Qué examen?"
          legendHidden
          layout="segmented"
          value={kind}
          onChange={set(setKind)}
          options={[
            { value: "theory", label: "Teórico" },
            { value: "practical", label: "Práctico" },
          ]}
        />
      )}
      {!outcomeFlow && (
        <Choice
          legend="¿Qué ha pasado?"
          layout="cards"
          value={status}
          onChange={set(setStatus)}
          error={errors.status}
          options={[
            {
              value: "completed",
              label: "Ya me he examinado",
              detail: "Anota el resultado",
            },
            {
              value: "scheduled",
              label: "Tengo fecha",
              detail: "Te lo recordaremos en el resumen",
            },
            {
              value: "cancelled",
              label: "Se canceló",
              detail: "No cuenta como intento",
            },
          ]}
        />
      )}
      {losesResult && (
        <Notice tone="warn">
          Al guardar se quitará el resultado anotado (
          {entry.result === "pass"
            ? "Apto"
            : entry.result === "fail"
              ? "No apto"
              : "sin resultado"}
          ), porque el examen deja de constar como realizado.
        </Notice>
      )}
      {status === "completed" && (
        <>
          <Choice
            legend={outcomeFlow ? "¿Cómo te fue?" : "Resultado"}
            layout="grid"
            value={result}
            onChange={set(setResult)}
            error={errors.result}
            options={[
              { value: "pass", label: "Apto", icon: "check" },
              { value: "fail", label: "No apto", icon: "x" },
              { value: "no_show", label: "No me presenté", icon: "other" },
              { value: "unknown", label: "No lo recuerdo", icon: "info" },
            ]}
          />
          <DateInput
            legend="¿Cuándo te examinaste?"
            value={taken}
            onChange={set(setTaken)}
            today={today}
            error={errors.taken}
          />
        </>
      )}
      {status !== "completed" && (
        <DateInput
          legend={
            status === "cancelled"
              ? "¿Para cuándo era?"
              : "¿Qué día es el examen?"
          }
          value={scheduled}
          onChange={set(setScheduled)}
          today={today}
          allowFuture
          quick={false}
          error={errors.scheduled}
        />
      )}
      {(j.periods.length > 0 || fees.length > 0) && (
        <More>
          <PeriodSelect
            j={j}
            value={period}
            onChange={set((v: string | null) => {
              setPeriod(v);
              setPayment(null);
            })}
            label="¿Con qué autoescuela?"
          />
          {fees.length > 0 && (
            <Choice
              legend="¿Lo pagaste con unas tasas que ya anotaste?"
              layout="cards"
              value={payment ?? "none"}
              onChange={set((v: string) => setPayment(v === "none" ? null : v))}
              hint="Así no se suma dos veces. Unas tasas de la DGT pueden servir para varios intentos."
              options={[
                ...fees.map((f) => ({
                  value: f.id,
                  label: `${categoryLabels[f.category]} · ${f.amount_cents !== null ? money(f.amount_cents) : "sin importe"}`,
                  detail: fmtDate(f.date, today),
                })),
                { value: "none", label: "No, o no lo sé" },
              ]}
            />
          )}
        </More>
      )}
    </Section>
  );
}

/* ───────────── Espera ───────────── */
type Wait = P<"waits">;
export function WaitForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Wait>) {
  const [kind, setKind] = useState(entry.kind);
  const [period, setPeriod] = useState<string | null>(
    entry.school_period_id || openPeriod(j)?.id || j.periods[0]?.id || null,
  );
  const [requested, setRequested] = useState<EvidenceDate>(
    isNew ? { value: today, precision: "exact" } : entry.requested,
  );
  const [ready, setReady] = useState<EvidenceDate>(entry.ready);
  const [from, setFrom] = useState<EvidenceDate>(entry.quoted_from);
  const [to, setTo] = useState<EvidenceDate>(entry.quoted_to);
  const [status, setStatus] = useState(entry.status);
  const [service, setService] = useState<string | null>(entry.service_id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  const services =
    kind === "first_practice"
      ? j.lessons
          .filter((l) => l.count === 1 && l.school_period_id === period)
          .map((l) => ({
            value: l.id,
            label: `Clase del ${fmtDate(l.date, today)}`,
          }))
      : j.exams
          .filter(
            (e) =>
              e.kind === "practical" &&
              e.status === "completed" &&
              e.result !== "no_show" &&
              e.school_period_id === period,
          )
          .map((e) => ({
            value: e.id,
            label: `Examen del ${fmtDate(e.taken, today)}`,
          }));
  const taken = new Set(
    j.waits.filter((w) => w.id !== entry.id).map((w) => w.service_id),
  );

  if (!j.periods.length)
    return (
      <Notice icon="school">
        Las esperas se anotan por autoescuela, para no mezclar tiempos de sitios
        distintos. Añade primero tu autoescuela desde{" "}
        <strong>Añadir › Autoescuela</strong>.
      </Notice>
    );

  bind(() => {
    const e: Record<string, string> = {};
    if (status === "completed" && !service)
      e.service = services.length
        ? "Elige la clase o el examen con el que terminó la espera."
        : "Anota primero esa clase o examen; después podrás cerrar la espera.";
    if (requested.precision !== "unknown" && !requested.value)
      e.requested = "Elige la fecha o marca «No lo sé».";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    const next: Wait = {
      ...entry,
      kind,
      school_period_id: period!,
      requested,
      ready,
      quoted_from: from,
      quoted_to: to,
      status,
      service_id: status === "completed" ? service : null,
      as_of:
        status === "active"
          ? { value: today, precision: "exact" }
          : entry.as_of,
    };
    return {
      ok: true,
      journey: upsert(j, "waits", next),
      saved: "Espera guardada",
    };
  });

  return (
    <Section>
      <Choice
        legend="¿Qué estás esperando?"
        layout="cards"
        value={kind}
        onChange={set(setKind)}
        options={[
          { value: "first_practice", label: "Mi primera clase práctica" },
          { value: "practical_exam", label: "Fecha para el examen práctico" },
        ]}
      />
      <PeriodSelect
        j={j}
        value={period}
        onChange={set(setPeriod)}
        label="¿En qué autoescuela?"
        none={null}
      />
      <DateInput
        legend="¿Cuándo lo pediste?"
        value={requested}
        onChange={set(setRequested)}
        today={today}
        hint="Contamos los días desde aquí."
        error={errors.requested}
      />
      <Choice
        legend="¿Cómo va?"
        layout="cards"
        value={status}
        onChange={set(setStatus)}
        options={[
          {
            value: "active",
            label: "Sigo esperando",
            detail: "Lo marcamos como confirmado hoy",
          },
          { value: "completed", label: "Ya llegó" },
          {
            value: "cancelled",
            label: "Se canceló o cambié de autoescuela",
            detail: "No cuenta como espera terminada",
          },
        ]}
      />
      {status === "completed" &&
        (services.length ? (
          <Choice
            legend={
              kind === "first_practice"
                ? "¿Cuál fue esa primera clase?"
                : "¿Qué examen fue?"
            }
            layout="cards"
            value={service}
            onChange={set(setService)}
            error={errors.service}
            options={services.map((s) => ({
              ...s,
              detail: taken.has(s.value) ? "Ya cierra otra espera" : undefined,
            }))}
          />
        ) : (
          <Notice tone="warn">
            {errors.service ??
              "Aún no hay ninguna clase suelta o examen de esa autoescuela para cerrar la espera. Anótalo primero."}
          </Notice>
        ))}
      <More>
        <DateInput
          legend="¿Desde cuándo estabas listo/a?"
          value={ready}
          onChange={set(setReady)}
          today={today}
          quick={false}
          hint="Es otro tiempo distinto: no lo mezclamos con la espera."
        />
        <DateInput
          legend="¿Qué fecha te dio la autoescuela?"
          value={from}
          onChange={set(setFrom)}
          today={today}
          allowFuture
          quick={false}
        />
        <DateInput
          legend="¿O hasta qué fecha, si te dio un margen?"
          value={to}
          onChange={set(setTo)}
          today={today}
          allowFuture
          quick={false}
        />
      </More>
    </Section>
  );
}

/* ───────────── Autoescuela ───────────── */
type Period = P<"periods">;
export function SchoolForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Period>) {
  const current = isNew ? openPeriod(j) : null;
  const [label, setLabel] = useState(entry.private_label ?? "");
  const [loc, setLoc] = useState({
    province: entry.province ?? (isNew ? j.province : null),
    municipality: entry.municipality ?? (isNew ? j.municipality : null),
  });
  const [start, setStart] = useState<EvidenceDate>(
    isNew ? { value: today, precision: "exact" } : entry.start,
  );
  const [end, setEnd] = useState<EvidenceDate>(entry.end);
  const [closeOld, setCloseOld] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };

  bind(() => {
    const e: Record<string, string> = {};
    if (label.length > 120) e.label = "Máximo 120 caracteres.";
    if (current && !closeOld)
      e.close =
        "Para cambiar de autoescuela, indica que dejaste la anterior. Si vas a las dos a la vez, escríbenos: hoy no lo contemplamos.";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    let next = upsert(j, "periods", {
      ...entry,
      private_label: label.trim() || null,
      province: loc.province,
      municipality: loc.municipality,
      start,
      end,
    });
    if (current && closeOld)
      next = upsert(next, "periods", {
        ...current,
        end: start.value ? start : { value: today, precision: "exact" },
      });
    return {
      ok: true,
      journey: next,
      saved: current
        ? "Cambio de autoescuela guardado"
        : "Autoescuela guardada",
    };
  });

  return (
    <Section>
      {current && (
        <Notice icon="transfer">
          Lo que ya anotaste en{" "}
          <strong>{current.private_label ?? "tu autoescuela"}</strong> se queda
          allí. Lo nuevo irá a la autoescuela que añadas ahora.
        </Notice>
      )}
      <Field
        label="Nombre de la autoescuela"
        id="school"
        optional
        hint="Solo lo ves tú. No lo compartimos ni lo comparamos con nadie."
        error={errors.label}
      >
        <input
          id="school"
          className={input}
          value={label}
          maxLength={120}
          onChange={(e) => {
            setLabel(e.target.value);
            dirty();
          }}
          placeholder="Ej.: Autoescuela del barrio"
        />
      </Field>
      <LocationPicker
        province={loc.province}
        municipality={loc.municipality}
        onChange={set(setLoc)}
      />
      <DateInput
        legend="¿Cuándo empezaste allí?"
        value={start}
        onChange={set(setStart)}
        today={today}
      />
      {current && (
        <Check
          label={`Dejé ${current.private_label ?? "la autoescuela anterior"} ese día`}
          checked={closeOld}
          onChange={set(setCloseOld)}
          detail="Cerramos esa etapa en la fecha de inicio de la nueva."
        />
      )}
      {errors.close && <Notice tone="error">{errors.close}</Notice>}
      {!isNew && (
        <DateInput
          legend="¿Cuándo terminaste? (vacío si sigues)"
          value={end}
          onChange={set(setEnd)}
          today={today}
          quick={false}
        />
      )}
    </Section>
  );
}

/* ───────────── Hito ───────────── */
type Milestone = P<"milestones">;
export function MilestoneForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Milestone>) {
  const [kind, setKind] = useState<Milestone["kind"] | null>(
    isNew ? null : entry.kind,
  );
  const [date, setDate] = useState<EvidenceDate>(entry.date);
  const [period, setPeriod] = useState<string | null>(entry.school_period_id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  bind(() => {
    const e: Record<string, string> = {};
    if (!kind) e.kind = "Elige qué ha pasado.";
    if (date.precision !== "unknown" && !date.value)
      e.date = "Elige la fecha o marca «No lo sé».";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    return {
      ok: true,
      journey: upsert(j, "milestones", {
        ...entry,
        kind: kind!,
        date,
        school_period_id: period,
      }),
      saved: "Momento guardado",
    };
  });
  return (
    <Section>
      <Notice>
        Anota solo lo que ya ha pasado. Si no recuerdas la fecha, no pasa nada.
      </Notice>
      <Choice
        legend="¿Qué ha pasado?"
        layout="cards"
        value={kind}
        onChange={set(setKind)}
        error={errors.kind}
        options={[
          { value: "registration", label: "Me matriculé" },
          { value: "theory_pass", label: "Aprobé el teórico" },
          { value: "first_practice", label: "Di mi primera clase práctica" },
          { value: "practical_pass", label: "Aprobé el práctico" },
          { value: "obtained", label: "Recibí el carnet" },
        ]}
      />
      <DateInput
        legend="¿Cuándo?"
        value={date}
        onChange={set(setDate)}
        today={today}
        error={errors.date}
      />
      <PeriodSelect j={j} value={period} onChange={set(setPeriod)} />
    </Section>
  );
}

/* ───────────── Totales aproximados (resumen histórico) ───────────── */
type Summary = P<"summaries">;
export function SummaryForm({
  journey: j,
  entry,
  isNew,
  today,
  bind,
  dirty,
}: FormProps<Summary>) {
  void today;
  const [dimension, setDimension] = useState(entry.dimension);
  const [period, setPeriod] = useState<string | null>(entry.school_period_id);
  const [amount, setAmount] = useState<MoneyValue>({
    cents: entry.amount_cents,
    unknown: !isNew && entry.amount_cents === null,
    approx: entry.amount_precision === "estimated",
    invalid: false,
  });
  const [count, setCount] = useState<number | null>(entry.count);
  const [countApprox, setCountApprox] = useState(
    entry.count_precision === "estimated",
  );
  const [countUnknown, setCountUnknown] = useState(
    !isNew && entry.count === null,
  );
  const [min, setMin] = useState<number | null>(
    entry.minutes ? entry.minutes : null,
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
      setErrors({});
    };
  const inScope = (x: { school_period_id: string | null }) =>
    period === null || x.school_period_id === period;
  const overlapDetails =
    dimension === "cost"
      ? j.payments.filter((p) => p.kind === "paid" && inScope(p)).length
      : j.lessons.filter(inScope).length;
  const overlapSummaries = j.summaries.filter(
    (s) =>
      s.id !== entry.id &&
      s.dimension === dimension &&
      (period === null ||
        s.school_period_id === null ||
        s.school_period_id === period),
  ).length;
  const overlap = overlapDetails + overlapSummaries;

  bind(() => {
    const e: Record<string, string> = {};
    if (dimension === "cost" && !amount.unknown && amount.cents === null)
      e.amount =
        "Escribe el total, 0 si no gastaste nada, o marca «No sé el importe».";
    if (dimension === "cost" && !amount.unknown && amount.invalid)
      e.amount = INVALID_AMOUNT;
    if (dimension === "practice" && !countUnknown && count === null)
      e.count =
        "Escribe el número de clases, 0 si no diste ninguna, o marca «No lo sé».";
    setErrors(e);
    if (Object.keys(e).length) return { ok: false };
    const next: Summary = {
      ...entry,
      dimension,
      school_period_id: period,
      amount_cents:
        dimension === "cost" ? (amount.unknown ? null : amount.cents) : null,
      amount_precision:
        dimension === "cost"
          ? amount.unknown
            ? "unknown"
            : amount.approx
              ? "estimated"
              : "exact"
          : "unknown",
      count: dimension === "practice" ? (countUnknown ? null : count) : null,
      count_precision:
        dimension === "practice"
          ? countUnknown
            ? "unknown"
            : countApprox
              ? "estimated"
              : "exact"
          : "unknown",
      minutes: dimension === "practice" ? min : null,
      minutes_precision:
        dimension === "practice" && min !== null
          ? countApprox
            ? "estimated"
            : "exact"
          : "unknown",
    };
    return {
      ok: true,
      journey: upsert(j, "summaries", next),
      saved: "Total guardado",
      replace: overlap ? { dimension, count: overlap } : undefined,
    };
  });

  return (
    <Section>
      <Notice>
        Para cuando no tienes el detalle: por ejemplo, si ya tienes el carnet y
        solo recuerdas cuánto te costó en total. Los gastos y las clases se
        anotan por separado.
      </Notice>
      <Choice
        legend="¿Qué total quieres anotar?"
        legendHidden
        layout="segmented"
        value={dimension}
        onChange={set(setDimension)}
        options={[
          { value: "cost", label: "Gasto total" },
          { value: "practice", label: "Clases totales" },
        ]}
      />
      {dimension === "cost" ? (
        <MoneyField
          label="¿Cuánto gastaste en total?"
          cents={amount.cents}
          unknown={amount.unknown}
          approx={amount.approx}
          onChange={set(setAmount)}
          error={errors.amount}
        />
      ) : (
        <>
          <Field
            label="¿Cuántas clases prácticas diste?"
            id="sum-count"
            error={errors.count}
          >
            <NumberField
              id="sum-count"
              value={countUnknown ? null : count}
              min={0}
              max={10000}
              onChange={set(setCount)}
              suffix="clases"
              error={errors.count}
            />
          </Field>
          <div className="flex flex-wrap gap-x-6">
            {!countUnknown && (
              <Check
                label="Es un número aproximado"
                checked={countApprox}
                onChange={set(setCountApprox)}
              />
            )}
            <Check
              label="No lo sé"
              checked={countUnknown}
              onChange={set(setCountUnknown)}
            />
          </div>
          <Field
            label="¿Y cuántos minutos en total?"
            id="sum-min"
            optional
            hint="Si no lo sabes, déjalo vacío: el número de clases sigue sirviendo."
          >
            <NumberField
              id="sum-min"
              value={min}
              min={0}
              max={4800000}
              onChange={set(setMin)}
              suffix="min"
            />
          </Field>
        </>
      )}
      <PeriodSelect
        j={j}
        value={period}
        onChange={set(setPeriod)}
        label="¿Qué abarca?"
        none="Todo el recorrido"
      />
      {overlap > 0 && (
        <Notice tone="warn">
          <p>
            <strong>
              Ya tienes{" "}
              {dimension === "cost"
                ? plural(overlapDetails, "gasto", "gastos")
                : plural(overlapDetails, "clase anotada", "clases anotadas")}
              {overlapSummaries ? " y otro total" : ""}{" "}
              {period ? `en ${schoolName(j, period)}` : "en este recorrido"}.
            </strong>
          </p>
          <p>
            Para no contar nada dos veces, al guardar te preguntaremos si
            quieres sustituirlos por este total.
          </p>
        </Notice>
      )}
    </Section>
  );
}

/* ───────────── Recorrido ───────────── */
export function JourneyForm({
  journey: j,
  today,
  bind,
  dirty,
}: Omit<FormProps<Journey>, "entry" | "isNew">) {
  const [mode, setMode] = useState(j.mode);
  const [loc, setLoc] = useState({
    province: j.province,
    municipality: j.municipality,
  });
  const [started, setStarted] = useState<EvidenceDate>(j.started);
  const [obtained, setObtained] = useState<EvidenceDate>(j.obtained);
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
    };
  bind(() => ({
    ok: true,
    journey: {
      ...j,
      mode,
      province: loc.province,
      municipality: loc.municipality,
      started,
      obtained: j.status === "completed" ? obtained : j.obtained,
    },
    saved: "Recorrido actualizado",
  }));
  return (
    <Section>
      <Choice
        legend={
          j.status === "completed"
            ? "¿Cómo te lo sacaste?"
            : "¿Cómo te lo estás sacando?"
        }
        layout="cards"
        value={mode}
        onChange={set(setMode)}
        options={[
          { value: "school", label: "Con autoescuela" },
          { value: "independent", label: "Por libre" },
          { value: "mixed", label: "Un poco de cada" },
          { value: "unknown", label: "Aún no lo sé" },
        ]}
      />
      <LocationPicker
        province={loc.province}
        municipality={loc.municipality}
        onChange={set(setLoc)}
      />
      <DateInput
        legend="¿Cuándo empezaste?"
        value={started}
        onChange={set(setStarted)}
        today={today}
        quick={false}
        hint="La primera fecha que recuerdes: matrícula, primer test, primera clase…"
      />
      {j.status === "completed" && (
        <DateInput
          legend="¿Cuándo conseguiste el carnet?"
          value={obtained}
          onChange={set(setObtained)}
          today={today}
          quick={false}
        />
      )}
    </Section>
  );
}

export function CompleteForm({
  journey: j,
  today,
  bind,
  dirty,
}: Omit<FormProps<Journey>, "entry" | "isNew">) {
  const [obtained, setObtained] = useState<EvidenceDate>({
    value: today,
    precision: "exact",
  });
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
    };
  bind(() => ({
    ok: true,
    journey: { ...j, status: "completed", obtained },
    saved: "¡Enhorabuena por tu carnet!",
  }));
  return (
    <Section>
      <DateInput
        legend="¿Cuándo conseguiste el carnet?"
        value={obtained}
        onChange={set(setObtained)}
        today={today}
      />
      <Notice>
        Conservamos todo lo que has anotado. Tener el carnet no significa que
        estén todos los gastos: después podrás confirmarlo por separado.
      </Notice>
    </Section>
  );
}

export function CoverageForm({
  journey: j,
  bind,
  dirty,
}: Omit<FormProps<Journey>, "entry" | "isNew" | "today">) {
  const [exp, setExp] = useState(j.expense_coverage.state);
  const [pra, setPra] = useState(j.practice_coverage.state);
  const set =
    <T,>(f: (v: T) => void) =>
    (v: T) => {
      f(v);
      dirty();
    };
  bind(() => {
    const at = new Date().toISOString();
    return {
      ok: true,
      journey: {
        ...j,
        expense_coverage: { state: exp, reviewed_at: at },
        practice_coverage: { state: pra, reviewed_at: at },
      },
      saved: "Revisión guardada",
    };
  });
  const opts = (all: string) => [
    { value: "complete" as const, label: `Sí, ${all}` },
    { value: "partial" as const, label: "Faltan algunos" },
    { value: "unknown" as const, label: "No lo sé" },
  ];
  return (
    <Section>
      <p className="leading-relaxed">
        Esto no cambia ningún importe. Solo nos dice si podemos presentar tus
        totales como completos. Si después añades o cambias algo, te lo
        volveremos a preguntar.
      </p>
      <Choice
        legend="¿Has anotado todos tus pagos y devoluciones?"
        layout="cards"
        value={exp}
        onChange={set(setExp)}
        options={opts("están todos")}
      />
      <Choice
        legend="¿Has anotado todas tus clases prácticas?"
        layout="cards"
        value={pra}
        onChange={set(setPra)}
        options={opts("están todas").map((o) =>
          o.value === "partial" ? { ...o, label: "Faltan algunas" } : o,
        )}
      />
    </Section>
  );
}

export const formFor: Record<
  EntryKind,
  {
    title: (isNew: boolean, preset?: string) => string;
    C: (p: FormProps<never>) => ReactNode;
  }
> = {
  payments: {
    title: (n) => (n ? "Añadir gasto" : "Editar gasto"),
    C: ExpenseForm as never,
  },
  lessons: {
    title: (n) => (n ? "Añadir clase práctica" : "Editar clase"),
    C: LessonForm as never,
  },
  exams: {
    title: (n, p) =>
      p === "outcome"
        ? "Anotar resultado"
        : n
          ? "Añadir examen"
          : "Editar examen",
    C: ExamForm as never,
  },
  waits: {
    title: (n) => (n ? "Anotar una espera" : "Editar espera"),
    C: WaitForm as never,
  },
  periods: {
    title: (n) => (n ? "Autoescuela" : "Editar autoescuela"),
    C: SchoolForm as never,
  },
  milestones: {
    title: (n) => (n ? "Anotar un momento" : "Editar momento"),
    C: MilestoneForm as never,
  },
  summaries: {
    title: (n) => (n ? "Totales aproximados" : "Editar total"),
    C: SummaryForm as never,
  },
};
export type { JourneyEntry };
