// What the Mi carnet screens show, derived from the stored Journey document
// and calculateJourney(). Pure functions: no stored fields are added and no
// records are inferred. Everything shown is a recorded fact or a count of facts.
import type { EntryKind, EvidenceDate, Journey, JourneyEntry } from "./schema";
import { calculateJourney, pricePerHour } from "./calculations";
import {
  categoryLabels,
  daysBetween,
  dayMonth,
  fmtDate,
  hours,
  milestoneLabels,
  money,
  plural,
  resultLabels,
  schoolName,
  sortKey,
} from "./format";

export type Totals = ReturnType<typeof calculateJourney>;

export type Stage = {
  key: "theory" | "practice" | "exam" | "licence";
  label: string;
  state: "done" | "current" | "todo";
  detail: string;
  action?: { label: string; preset: "theory" | "practical" };
};

const cmp = (a: string | null, b: string | null) =>
  (a ?? "").localeCompare(b ?? "");

/**
 * Whether a recorded date is already over, at its own precision. A month-only
 * date is over only once that whole month has ended: no day is invented. An
 * unknown date is never over.
 */
export function isPast(d: EvidenceDate, today: string): boolean {
  if (!d.value || d.precision === "unknown") return false;
  if (d.precision === "month") return d.value.slice(0, 7) < today.slice(0, 7);
  return d.value < today;
}

/** Practical exam passed, but the journey is not yet marked as completed. */
export function practicalPassed(j: Journey): boolean {
  return (
    j.exams.some(
      (e) =>
        e.kind === "practical" &&
        e.status === "completed" &&
        e.result === "pass",
    ) || j.milestones.some((m) => m.kind === "practical_pass")
  );
}

export function stages(j: Journey, today: string): Stage[] {
  const theoryPass = j.milestones.find((m) => m.kind === "theory_pass") ?? null;
  const theoryExamPass = j.exams.find(
    (e) => e.kind === "theory" && e.result === "pass",
  );
  const theoryScheduled = j.exams.find(
    (e) => e.kind === "theory" && e.status === "scheduled",
  );
  const practicalPass =
    j.exams.find((e) => e.kind === "practical" && e.result === "pass") ??
    j.milestones.find((m) => m.kind === "practical_pass");
  const practicalScheduled = j.exams.find(
    (e) => e.kind === "practical" && e.status === "scheduled",
  );
  const practicalFails = j.exams.filter(
    (e) => e.kind === "practical" && e.result === "fail",
  ).length;
  const done = j.status === "completed";
  const totals = calculateJourney(j, today);
  const lessonsKnown =
    j.lessons.length > 0 || j.summaries.some((s) => s.dimension === "practice");
  const activeWait = j.waits.find(
    (w) => w.status === "active" && w.kind === "first_practice",
  );

  const theoryDone = done || !!theoryPass || !!theoryExamPass;
  const theoryDate =
    theoryPass?.date ?? (theoryExamPass ? theoryExamPass.taken : null);
  const practicalDone = done || !!practicalPass;
  const list: Stage[] = [
    {
      key: "theory",
      label: "Teórico",
      state: theoryDone ? "done" : "todo",
      detail: theoryDone
        ? theoryDate && theoryDate.value
          ? `Aprobado ${fmtDate(theoryDate, today).replace(/^(\d)/, "el $1")}`
          : "Aprobado · fecha sin anotar"
        : theoryScheduled
          ? `Examen ${fmtDate(theoryScheduled.scheduled, today).replace(/^(\d)/, "el $1")}`
          : "Sin aprobar todavía",
    },
    {
      key: "practice",
      label: "Clases prácticas",
      state: practicalDone
        ? "done"
        : lessonsKnown || activeWait
          ? "current"
          : "todo",
      detail: lessonsKnown
        ? totals.lessonCount !== null
          ? `${totals.estimatedPractice ? "≈ " : ""}${plural(totals.lessonCount, "clase", "clases")} anotadas`
          : "Clases sin contar"
        : activeWait
          ? "Esperando la primera clase"
          : "Ninguna anotada",
    },
    {
      key: "exam",
      label: "Examen práctico",
      state: practicalDone ? "done" : practicalScheduled ? "current" : "todo",
      detail: practicalDone
        ? practicalPass && "taken" in practicalPass && practicalPass.taken.value
          ? `Apto · ${fmtDate(practicalPass.taken, today)}${practicalFails ? ` · ${practicalFails} no apto antes` : ""}`
          : "Apto"
        : practicalScheduled
          ? `Tienes fecha · ${fmtDate(practicalScheduled.scheduled, today)}`
          : practicalFails
            ? `${plural(practicalFails, "intento", "intentos")} no apto`
            : "Sin fecha",
    },
    {
      key: "licence",
      label: "Carnet",
      state: done ? "done" : practicalDone ? "current" : "todo",
      detail: done
        ? j.obtained.value
          ? `Conseguido · ${fmtDate(j.obtained, today)}`
          : "Conseguido"
        : practicalDone
          ? "Falta marcarlo como conseguido"
          : "Pendiente",
    },
  ];
  if (!done && list[0].state === "todo" && !theoryScheduled)
    list[0].action = { label: "Anotar examen teórico", preset: "theory" };
  if (!done && list[0].state === "done" && list[2].state === "todo")
    list[2].action = {
      label: "Anotar fecha del práctico",
      preset: "practical",
    };
  // Only one "current": the first unfinished stage with evidence of activity.
  let seen = false;
  return list.map((s) => {
    if (s.state === "current") {
      if (seen) return { ...s, state: "todo" };
      seen = true;
    }
    return s;
  });
}

export type Headline = { title: string; detail: string };

export function headline(j: Journey, today: string): Headline {
  const school = schoolName(j, j.periods.find((p) => !p.end.value)?.id ?? null);
  const where =
    j.mode === "independent"
      ? "Por libre"
      : (school ?? (j.mode === "school" ? "Con autoescuela" : null));
  const place = j.municipality ?? j.province;
  const context = [where, place].filter(Boolean).join(" · ");
  if (j.status === "completed")
    return {
      title: "Ya tienes el carnet",
      detail: j.obtained.value
        ? `Lo conseguiste en ${fmtDate(j.obtained, today, true)}`
        : "Fecha sin anotar",
    };
  if (j.status === "abandoned")
    return {
      title: "Recorrido archivado",
      detail:
        "Lo conservamos como historial. No cuenta como recorrido en curso.",
    };
  const pending = j.exams
    .filter((e) => e.status === "scheduled")
    .sort((a, b) => cmp(sortKey(a.scheduled), sortKey(b.scheduled)))[0];
  if (pending) {
    const kind = pending.kind === "practical" ? "práctico" : "teórico";
    if (isPast(pending.scheduled, today))
      return {
        title: `¿Cómo te fue en el ${kind}?`,
        detail: `Tenías el examen ${fmtDate(pending.scheduled, today, true).replace(/^(\d)/, "el $1")}`,
      };
    if (pending.scheduled.precision === "exact" && pending.scheduled.value) {
      const days = daysBetween(today, pending.scheduled.value);
      const near =
        days > 1 && days < 300
          ? dayMonth(pending.scheduled.value)
          : fmtDate(pending.scheduled, today, true);
      return {
        title: `Tienes el ${kind} ${near.replace(/^(\d)/, "el $1")}`,
        detail:
          days === 0
            ? "Es hoy. ¡Mucha suerte!"
            : `Quedan ${plural(days, "día", "días")}${context ? ` · ${context}` : ""}`,
      };
    }
    return { title: `Tienes el examen ${kind} pendiente`, detail: context };
  }
  if (practicalPassed(j))
    return {
      title: "Has aprobado el práctico",
      detail: context || "Te falta marcar que ya tienes el carnet",
    };
  const wait = j.waits.find((w) => w.status === "active");
  if (wait) {
    const what =
      wait.kind === "first_practice"
        ? "tu primera clase"
        : "fecha para el práctico";
    const since =
      wait.requested.precision === "exact" && wait.requested.value
        ? daysBetween(wait.requested.value, today)
        : null;
    return {
      title: `Esperando ${what}`,
      detail: `${schoolName(j, wait.school_period_id) ?? "Autoescuela"}${since !== null ? ` · lo pediste hace ${plural(since, "día", "días")}` : ""}`,
    };
  }
  const st = stages(j, today);
  if (st[1].state === "current")
    return { title: "Estás haciendo prácticas", detail: context };
  if (st[0].state === "done")
    return { title: "Has aprobado el teórico", detail: context };
  const anything =
    j.payments.length +
    j.lessons.length +
    j.exams.length +
    j.milestones.length +
    j.periods.length;
  if (!anything)
    return {
      title: "Tu recorrido ya está creado",
      detail: context || "Permiso B",
    };
  return { title: "Estás preparando el teórico", detail: context };
}

/** Remaining purchased minutes per lesson pack, from links that already exist. */
export function packs(j: Journey) {
  return j.payments
    .filter(
      (p) =>
        p.kind === "paid" &&
        p.direction === "payment" &&
        (p.category === "lesson_pack" || p.category === "lesson"),
    )
    .map((p) => {
      const linked = j.lessons.filter((l) => l.payment_id === p.id);
      const usedKnown = linked.every((l) => l.minutes_per_lesson !== null);
      const used = linked.reduce(
        (s, l) => s + l.count * (l.minutes_per_lesson ?? 0),
        0,
      );
      return {
        payment: p,
        lessons: linked.reduce((s, l) => s + l.count, 0),
        used: usedKnown ? used : null,
        remaining:
          p.purchased_minutes !== null && usedKnown
            ? Math.max(0, p.purchased_minutes - used)
            : null,
        perHour: pricePerHour(p.amount_cents, p.purchased_minutes),
      };
    });
}

export type Next = {
  title: string;
  body: string;
  action: string;
  target:
    | { kind: EntryKind; preset?: string; entryId?: string }
    | { review: true }
    | { journey: true }
    | { complete: true };
};

/** ONE suggestion, from records that exist. Never asks to invent a record. */
export function nextStep(j: Journey, today: string): Next | null {
  const totals = calculateJourney(j, today);
  if (j.status === "abandoned") return null;
  if (j.status === "completed") {
    if (
      j.expense_coverage.state !== "complete" ||
      j.practice_coverage.state !== "complete"
    )
      return {
        title: "¿Está todo anotado?",
        body:
          j.expense_coverage.state === "complete"
            ? "Has confirmado tus gastos. Si también tienes todas las clases, márcalo para cerrar el recuento."
            : "Confirma si tus gastos están completos para ver tu coste final.",
        action: "Revisar",
        target: { review: true },
      };
    return null;
  }
  const overdue = j.exams.find(
    (e) => e.status === "scheduled" && isPast(e.scheduled, today),
  );
  if (overdue)
    return {
      title: "Anota el resultado",
      body: "Tu examen ya ha pasado. Si aún no tienes la nota, puedes volver luego.",
      action: "Anotar resultado",
      target: { kind: "exams", entryId: overdue.id },
    };
  const theoryDone =
    j.milestones.some((m) => m.kind === "theory_pass") ||
    j.exams.some((e) => e.kind === "theory" && e.result === "pass");
  const theoryBooked = j.exams.some(
    (e) => e.kind === "theory" && e.status === "scheduled",
  );
  if (!theoryDone && !theoryBooked)
    return {
      title: "¿Tienes fecha para el teórico?",
      body: "Anótala y verás aquí cuántos días quedan. Si ya te has examinado, apunta cómo te fue.",
      action: "Anotar examen teórico",
      target: { kind: "exams", preset: "theory" },
    };
  if (practicalPassed(j))
    return {
      title: "¿Ya tienes el carnet?",
      body: "Has aprobado el práctico. Cuando lo tengas, márcalo y cerraremos tu recorrido.",
      action: "Ya tengo el carnet",
      target: { complete: true },
    };
  const wait = j.waits.find((w) => w.status === "active");
  if (wait) {
    // A wait only ends with the service itself: the first single lesson, or
    // the practical exam actually taken. Booking a date does not end it.
    if (wait.kind === "first_practice")
      return {
        title: "Cuando llegue, anótalo",
        body: "Cuando hagas tu primera clase, anótala y cierra con ella la espera para ver cuánto tardó.",
        action: "Añadir clase",
        target: { kind: "lessons" },
      };
    const booked = j.exams.some(
      (e) => e.kind === "practical" && e.status === "scheduled",
    );
    return booked
      ? {
          title: "La espera sigue abierta",
          body: "Ya tienes fecha, pero la espera termina el día del examen. Cuando lo hagas, anota el resultado y cierra la espera con él.",
          action: "Ver la espera",
          target: { kind: "waits", entryId: wait.id },
        }
      : {
          title: "Cuando te den fecha, anótala",
          body: "La espera termina el día que hagas el examen. Entonces anota el resultado y cierra la espera con él.",
          action: "Añadir examen",
          target: { kind: "exams", preset: "practical" },
        };
  }
  const pack = packs(j).find((p) => p.remaining && p.remaining > 0);
  if (pack) {
    const per =
      j.lessons.find((l) => l.payment_id === pack.payment.id)
        ?.minutes_per_lesson ?? null;
    const left = per ? Math.floor(pack.remaining! / per) : null;
    return {
      title: left
        ? `Te quedan ${plural(left, "clase", "clases")} de este pago`
        : `Te quedan ${hours(pack.remaining!)} de este pago`,
      body: `${categoryLabels[pack.payment.category]} de ${fmtDate(pack.payment.date, today)}. Anota cada clase al terminarla y descontaremos su duración.`,
      action: "Añadir clase",
      target: { kind: "lessons" },
    };
  }
  const missing = j.payments.filter(
    (p) => p.kind === "paid" && p.amount_cents === null,
  ).length;
  if (missing)
    return {
      title: `Falta el importe de ${plural(missing, "gasto", "gastos")}`,
      body: "Si lo encuentras en un recibo o en tu banco, añádelo. Mientras tanto no lo sumamos.",
      action: "Completar",
      target: {
        kind: "payments",
        entryId: j.payments.find((p) => p.amount_cents === null)!.id,
      },
    };
  if (
    j.lessons.length &&
    totals.lessonMinutes === null &&
    j.lessons.some((l) => l.minutes_per_lesson === null)
  )
    return {
      title: "¿Cuánto duran tus clases?",
      body: "Si lo indicas, verás cuántas horas llevas de práctica.",
      action: "Indicar duración",
      target: {
        kind: "lessons",
        entryId: j.lessons.find((l) => l.minutes_per_lesson === null)!.id,
      },
    };
  if (!j.payments.length && !j.lessons.length && !j.summaries.length)
    return {
      title: "Empieza por lo que tengas a mano",
      body: "La matrícula, las tasas o el reconocimiento médico. No hace falta anotarlo todo hoy.",
      action: "Añadir gasto",
      target: { kind: "payments" },
    };
  return null;
}

export type SpendView = {
  label: string;
  value: string | null; // null = nothing recorded
  approx: boolean;
  notes: string[];
  tone: "neutral" | "warn";
};

export function spendView(j: Journey, totals: Totals): SpendView {
  const notes: string[] = [];
  const unknownCount =
    j.payments.filter((p) => p.kind === "paid" && p.amount_cents === null)
      .length +
    j.summaries.filter((s) => s.dimension === "cost" && s.amount_cents === null)
      .length;
  if (unknownCount)
    notes.push(`${plural(unknownCount, "gasto", "gastos")} sin importe`);
  const cov = j.expense_coverage.state;
  if (j.status === "completed" && totals.finalCostCents !== null)
    return {
      label: "Coste final",
      value: money(totals.finalCostCents),
      approx: totals.estimatedSpend,
      notes: [
        "Has confirmado que están todos los gastos",
        ...(totals.estimatedSpend ? ["Algunos importes son aproximados"] : []),
      ],
      tone: "neutral",
    };
  notes.push(
    cov === "complete"
      ? "Están todos, según tu revisión"
      : cov === "partial"
        ? "Has indicado que faltan gastos"
        : "Sin revisar si están todos",
  );
  if (totals.estimatedSpend) notes.push("Incluye importes aproximados");
  const quotes = j.payments.filter((p) => p.kind === "quote").length;
  if (quotes)
    notes.push(`${plural(quotes, "presupuesto", "presupuestos")} sin sumar`);
  if (totals.spendCents !== null && totals.spendCents < 0)
    notes.unshift("Las devoluciones superan a los pagos: revisa el detalle");
  return {
    label: j.status === "completed" ? "Gasto anotado" : "Llevas gastado",
    value: totals.spendCents === null ? null : money(totals.spendCents),
    approx: totals.estimatedSpend,
    notes,
    tone: unknownCount || cov !== "complete" ? "warn" : "neutral",
  };
}

export function practiceView(j: Journey, totals: Totals) {
  const notes: string[] = [];
  if (totals.lessonMinutes !== null && totals.lessonMinutes > 0)
    notes.push(`${hours(totals.lessonMinutes)} de práctica`);
  else if (totals.lessonCount) notes.push("Duración desconocida");
  if (totals.partialCount) notes.push("Algunas sin contar");
  const cov = j.practice_coverage.state;
  notes.push(
    cov === "complete"
      ? "Están todas, según tu revisión"
      : cov === "partial"
        ? "Has indicado que faltan clases"
        : "Sin revisar si están todas",
  );
  return {
    value: totals.lessonCount === null ? null : String(totals.lessonCount),
    approx: totals.estimatedPractice,
    notes,
  };
}

export type Item = {
  kind: EntryKind;
  entry: JourneyEntry;
  key: string | null; // sort date (null = undated)
  future: boolean;
  title: string;
  sub: string;
  amount?: { text: string; tone: "ink" | "muted" | "green" };
  pill?: { text: string; tone: "green" | "red" | "yellow" | "grey" };
  icon: string;
  group: "payments" | "lessons" | "exams" | "other";
  merged?: { kind: EntryKind; entry: JourneyEntry };
};

/**
 * Whether two dates are evidence of the same day. Both must be known: an
 * unknown date alone never merges records. Exact and estimated dates must be
 * the same day; a month-only date matches any day in that month.
 */
export function sameEventDate(a: EvidenceDate, b: EvidenceDate): boolean {
  if (
    !a.value ||
    !b.value ||
    a.precision === "unknown" ||
    b.precision === "unknown"
  )
    return false;
  if (a.precision === "month" || b.precision === "month")
    return a.value.slice(0, 7) === b.value.slice(0, 7);
  return a.value === b.value;
}
const sameSchool = (a: string | null, b: string | null) => !a || !b || a === b;

export function items(j: Journey, today: string): Item[] {
  const out: Item[] = [];
  const school = (id: string | null) => schoolName(j, id);
  const subJoin = (...parts: Array<string | null | false>) =>
    parts.filter(Boolean).join(" · ");
  for (const p of j.payments) {
    const key = sortKey(p.date);
    const refund = p.direction === "refund";
    out.push({
      kind: "payments",
      entry: p,
      key,
      future: false,
      group: "payments",
      icon: p.category,
      title:
        p.kind === "quote"
          ? `Presupuesto: ${categoryLabels[p.category].toLowerCase()}`
          : refund
            ? `Devolución: ${categoryLabels[p.category].toLowerCase()}`
            : categoryLabels[p.category],
      sub: subJoin(
        fmtDate(p.date, today),
        p.purchased_minutes ? `${hours(p.purchased_minutes)} de clase` : null,
        school(p.school_period_id),
      ),
      amount:
        p.amount_cents === null
          ? { text: "Sin importe", tone: "muted" }
          : {
              text:
                (p.precision === "estimated" ? "≈ " : "") +
                money(refund ? -p.amount_cents : p.amount_cents).replace(
                  "−",
                  refund ? "+" : "−",
                ),
              tone: p.kind === "quote" ? "muted" : refund ? "green" : "ink",
            },
      pill: p.kind === "quote" ? { text: "No suma", tone: "grey" } : undefined,
    });
  }
  for (const l of j.lessons) {
    const batch = l.count > 1;
    const linked = l.payment_id
      ? j.payments.find((p) => p.id === l.payment_id)
      : null;
    out.push({
      kind: "lessons",
      entry: l,
      key: sortKey(l.date),
      future: false,
      group: "lessons",
      icon: "lesson",
      title: batch ? `${l.count} clases prácticas` : "Clase práctica",
      sub: subJoin(
        batch && l.end_date.value
          ? `${fmtDate(l.date, today)} – ${fmtDate(l.end_date, today)}`
          : fmtDate(l.date, today),
        l.minutes_per_lesson
          ? `${l.minutes_per_lesson} min${batch ? " cada una" : ""}`
          : "duración sin anotar",
        linked
          ? linked.category === "lesson_pack"
            ? "del bono"
            : "pagada"
          : null,
        l.estimated ? "aprox." : null,
      ),
    });
  }
  for (const e of j.exams) {
    const date = e.status === "completed" ? e.taken : e.scheduled;
    const key = sortKey(date);
    out.push({
      kind: "exams",
      entry: e,
      key,
      future: e.status === "scheduled" && key !== null && !isPast(date, today),
      group: "exams",
      icon: e.kind === "theory" ? "theory" : "exam",
      title: `Examen ${e.kind === "theory" ? "teórico" : "práctico"}`,
      sub: subJoin(fmtDate(date, today), school(e.school_period_id)),
      pill:
        e.status === "scheduled"
          ? { text: "Con fecha", tone: "grey" }
          : e.status === "cancelled"
            ? { text: "Cancelado", tone: "grey" }
            : e.result === "pass"
              ? { text: "Apto", tone: "green" }
              : e.result === "fail"
                ? { text: "No apto", tone: "red" }
                : { text: resultLabels[e.result ?? "unknown"], tone: "grey" },
    });
  }
  for (const m of j.milestones)
    out.push({
      kind: "milestones",
      entry: m,
      key: sortKey(m.date),
      future: false,
      group: "other",
      icon: "flag",
      title: milestoneLabels[m.kind],
      sub: subJoin(fmtDate(m.date, today), school(m.school_period_id)),
    });
  for (const p of j.periods)
    out.push({
      kind: "periods",
      entry: p,
      key: sortKey(p.start),
      future: false,
      group: "other",
      icon: "school",
      title: p.private_label ?? "Autoescuela sin nombre",
      sub: subJoin(
        p.end.value
          ? `${fmtDate(p.start, today)} – ${fmtDate(p.end, today)}`
          : `Desde ${fmtDate(p.start, today)}`,
        p.municipality,
      ),
      pill: p.end.value
        ? { text: "Anterior", tone: "grey" }
        : { text: "Actual", tone: "grey" },
    });
  for (const w of j.waits) {
    const since =
      w.status === "active" &&
      w.requested.precision === "exact" &&
      w.requested.value
        ? daysBetween(w.requested.value, today)
        : null;
    out.push({
      kind: "waits",
      entry: w,
      key: sortKey(w.requested),
      future: false,
      group: "other",
      icon: "clock",
      title:
        w.kind === "first_practice"
          ? "Espera para la primera clase"
          : "Espera para el examen práctico",
      sub: subJoin(
        `Pedido ${fmtDate(w.requested, today)}`,
        since !== null ? `${since} días` : null,
        school(w.school_period_id),
      ),
      pill:
        w.status === "active"
          ? { text: "Esperando", tone: "grey" }
          : w.status === "completed"
            ? { text: "Terminada", tone: "green" }
            : { text: "Cancelada", tone: "grey" },
    });
  }
  for (const s of j.summaries)
    out.push({
      kind: "summaries",
      entry: s,
      key: null,
      future: false,
      group: s.dimension === "cost" ? "payments" : "lessons",
      icon: "sum",
      title: s.dimension === "cost" ? "Total de gastos" : "Total de clases",
      sub: subJoin(
        school(s.school_period_id) ?? "Todo el recorrido",
        s.dimension === "practice" && s.minutes === null
          ? "duración sin anotar"
          : null,
      ),
      amount:
        s.dimension === "cost"
          ? s.amount_cents === null
            ? { text: "No lo sé", tone: "muted" }
            : {
                text:
                  (s.amount_precision === "estimated" ? "≈ " : "") +
                  money(s.amount_cents),
                tone: "ink",
              }
          : {
              text:
                s.count === null
                  ? "No lo sé"
                  : `${s.count_precision === "estimated" ? "≈ " : ""}${plural(s.count, "clase", "clases")}`,
              tone: "ink",
            },
    });
  // One entry per real event: a passed exam and the matching milestone
  // ("Teórico aprobado") are shown once, but only when their dates show they
  // are the same event. Both records stay stored and editable.
  for (const m of j.milestones) {
    const kind =
      m.kind === "theory_pass"
        ? "theory"
        : m.kind === "practical_pass"
          ? "practical"
          : null;
    if (!kind) continue;
    const exam = j.exams.find(
      (e) =>
        e.kind === kind &&
        e.status === "completed" &&
        e.result === "pass" &&
        !out.some((i) => i.merged && i.entry.id === e.id) &&
        sameSchool(e.school_period_id, m.school_period_id) &&
        sameEventDate(e.taken, m.date),
    );
    if (!exam) continue;
    const ei = out.find((i) => i.entry.id === exam.id);
    const mi = out.findIndex((i) => i.entry.id === m.id);
    if (ei && mi >= 0) {
      ei.title =
        kind === "theory" ? "Aprobaste el teórico" : "Aprobaste el práctico";
      ei.merged = { kind: "milestones", entry: m };
      out.splice(mi, 1);
    }
  }
  return out.sort((a, b) => {
    if (a.key === null && b.key === null) return 0;
    if (a.key === null) return 1;
    if (b.key === null) return -1;
    return b.key.localeCompare(a.key);
  });
}

/** Records that block deletion of an entry (existing link rules). */
export function dependents(
  j: Journey,
  kind: EntryKind,
  entryId: string,
): string[] {
  const out: string[] = [];
  if (kind === "payments") {
    const l = j.lessons
      .filter((x) => x.payment_id === entryId)
      .reduce((s, x) => s + x.count, 0);
    const e = j.exams.filter((x) => x.payment_id === entryId).length;
    if (l)
      out.push(`${plural(l, "clase pagada", "clases pagadas")} con este pago`);
    if (e)
      out.push(
        `${plural(e, "examen pagado", "exámenes pagados")} con este pago`,
      );
  }
  if (kind === "lessons" || kind === "exams")
    if (j.waits.some((w) => w.service_id === entryId))
      out.push("una espera que terminó con esto");
  if (kind === "periods") {
    const n = (
      [
        "milestones",
        "lessons",
        "payments",
        "exams",
        "waits",
        "summaries",
      ] as const
    ).reduce(
      (s, k) => s + j[k].filter((x) => x.school_period_id === entryId).length,
      0,
    );
    if (n)
      out.push(
        `${plural(n, "cosa anotada", "cosas anotadas")} en esta autoescuela`,
      );
  }
  return out;
}
