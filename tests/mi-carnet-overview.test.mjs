import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyJourney, validateJourney } from "../lib/mi-carnet/schema.ts";
import {
  dependents,
  headline,
  isPast,
  items,
  nextStep,
  packs,
  sameEventDate,
  stages,
} from "../lib/mi-carnet/overview.ts";
import { fmtDate, money, hours } from "../lib/mi-carnet/format.ts";

const today = "2026-12-11";
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const exact = (value) => ({ value, precision: "exact" });
const month = (value) => ({ value, precision: "month" });
const unknown = () => ({ value: null, precision: "unknown" });
const passedTheory = (taken, extra = {}) => ({
  id: id(10),
  school_period_id: null,
  kind: "theory",
  status: "completed",
  scheduled: taken,
  taken,
  result: "pass",
  payment_id: null,
  ...extra,
});
const theoryMilestone = (date, extra = {}) => ({
  id: id(20),
  school_period_id: null,
  kind: "theory_pass",
  date,
  ...extra,
});
const valid = (j) => {
  const parsed = validateJourney(j, today);
  assert.equal(parsed.success, true, JSON.stringify(parsed.error?.issues));
  return j;
};

test("sameEventDate never treats unknown dates as evidence", () => {
  assert.equal(sameEventDate(unknown(), unknown()), false);
  assert.equal(sameEventDate(unknown(), exact("2026-11-04")), false);
  assert.equal(sameEventDate(exact("2026-11-04"), unknown()), false);
  assert.equal(sameEventDate(exact("2026-11-04"), exact("2026-11-04")), true);
  assert.equal(sameEventDate(exact("2026-11-04"), exact("2026-11-05")), false);
  assert.equal(
    sameEventDate(
      { value: "2026-11-04", precision: "estimated" },
      exact("2026-11-04"),
    ),
    true,
  );
  assert.equal(sameEventDate(month("2026-11"), exact("2026-11-20")), true);
  assert.equal(sameEventDate(month("2026-11"), exact("2026-12-01")), false);
});

test("a passed exam and its milestone on the same day show once, keeping both records", () => {
  const j = emptyJourney();
  j.exams.push(passedTheory(exact("2026-11-04")));
  j.milestones.push(theoryMilestone(exact("2026-11-04")));
  valid(j);
  const list = items(j, today);
  assert.equal(list.length, 1);
  assert.equal(list[0].title, "Aprobaste el teórico");
  assert.equal(list[0].merged.entry.id, id(20));
  assert.equal(j.milestones.length, 1);
  assert.equal(j.exams.length, 1);
});

test("unknown or different dates keep both timeline entries", () => {
  for (const [taken, date] of [
    [unknown(), unknown()],
    [unknown(), exact("2026-11-04")],
    [exact("2026-11-04"), unknown()],
    [exact("2026-11-04"), exact("2026-10-04")],
  ]) {
    const j = emptyJourney();
    j.exams.push(passedTheory(taken));
    j.milestones.push(theoryMilestone(date));
    const list = items(j, today);
    assert.equal(list.length, 2, JSON.stringify({ taken, date }));
    assert.equal(
      list.some((i) => i.merged),
      false,
    );
  }
});

test("records from different schools are not merged", () => {
  const j = emptyJourney();
  j.periods.push(
    {
      id: id(1),
      private_label: "A",
      province: null,
      municipality: null,
      start: unknown(),
      end: exact("2026-10-01"),
    },
    {
      id: id(2),
      private_label: "B",
      province: null,
      municipality: null,
      start: exact("2026-10-02"),
      end: unknown(),
    },
  );
  j.exams.push(passedTheory(exact("2026-11-04"), { school_period_id: id(1) }));
  j.milestones.push(
    theoryMilestone(exact("2026-11-04"), { school_period_id: id(2) }),
  );
  assert.equal(items(j, today).filter((i) => i.kind !== "periods").length, 2);
});

test("failed or practical exams never absorb a theory milestone", () => {
  const j = emptyJourney();
  j.exams.push(passedTheory(exact("2026-11-04"), { result: "fail" }));
  j.exams.push(
    passedTheory(exact("2026-11-04"), { id: id(11), kind: "practical" }),
  );
  j.milestones.push(theoryMilestone(exact("2026-11-04")));
  assert.equal(items(j, today).length, 3);
});

test("the theory exam is the first suggestion until it is booked or passed", () => {
  const j = emptyJourney();
  assert.equal(nextStep(j, today).target.preset, "theory");
  assert.equal(stages(j, today)[0].action.preset, "theory");
  j.exams.push({
    ...passedTheory(exact("2027-01-10")),
    status: "scheduled",
    taken: unknown(),
    result: null,
  });
  valid(j);
  assert.notEqual(nextStep(j, today)?.target.preset, "theory");
  assert.equal(stages(j, today)[0].action, undefined);
  assert.match(headline(j, today).title, /teórico/);
});

test("always four stages, in order", () => {
  const j = emptyJourney();
  assert.deepEqual(
    stages(j, today).map((s) => s.key),
    ["theory", "practice", "exam", "licence"],
  );
  j.status = "completed";
  assert.equal(
    stages(j, today).every((s) => s.state === "done"),
    true,
  );
});

test("packs report remaining minutes only from explicit lesson links", () => {
  const j = emptyJourney();
  j.payments.push({
    id: id(30),
    school_period_id: null,
    kind: "paid",
    category: "lesson_pack",
    direction: "payment",
    amount_cents: 28000,
    precision: "exact",
    date: exact("2026-11-07"),
    purchased_minutes: 450,
  });
  j.lessons.push(
    {
      id: id(31),
      school_period_id: null,
      date: exact("2026-11-10"),
      end_date: unknown(),
      count: 1,
      minutes_per_lesson: 45,
      estimated: false,
      payment_id: id(30),
    },
    {
      id: id(32),
      school_period_id: null,
      date: exact("2026-11-11"),
      end_date: unknown(),
      count: 1,
      minutes_per_lesson: 45,
      estimated: false,
      payment_id: null,
    },
  );
  valid(j);
  const [pack] = packs(j);
  assert.equal(pack.lessons, 1);
  assert.equal(pack.remaining, 405);
  assert.equal(pack.perHour, 3733);
  assert.deepEqual(dependents(j, "payments", id(30)), [
    "1 clase pagada con este pago",
  ]);
});

test("Spanish formatting never invents a day for month-only dates", () => {
  assert.equal(fmtDate(month("2026-11"), today), "nov 2026");
  assert.equal(fmtDate(month("2026-11"), today, true), "noviembre de 2026");
  assert.equal(fmtDate(exact(today), today), "hoy");
  assert.equal(fmtDate(exact("2026-12-10"), today), "ayer");
  assert.equal(
    fmtDate({ value: "2026-11-04", precision: "estimated" }, today),
    "hacia el 4 nov",
  );
  assert.equal(fmtDate(unknown(), today), "Sin fecha");
  const plain = (text) => text.replace(/\s/g, " ");
  assert.equal(plain(money(54000)), "540 €");
  assert.equal(plain(money(9405)), "94,05 €");
  assert.equal(plain(money(123456)), "1.234,56 €");
  assert.equal(hours(450), "7 h 30 min");
});

const period = (n = 1) => ({
  id: id(30 + n),
  private_label: "Autoescuela",
  province: null,
  municipality: null,
  start: unknown(),
  end: unknown(),
});
const scheduledExam = (kind, scheduled, extra = {}) => ({
  id: id(40),
  school_period_id: null,
  kind,
  status: "scheduled",
  scheduled,
  taken: unknown(),
  result: null,
  payment_id: null,
  ...extra,
});

test("a month-only exam date is not overdue until that whole month has ended", () => {
  assert.equal(isPast(month("2026-12"), "2026-12-11"), false);
  assert.equal(isPast(month("2026-12"), "2026-12-31"), false);
  assert.equal(isPast(month("2026-12"), "2027-01-01"), true);
  assert.equal(isPast(month("2026-11"), "2026-12-01"), true);
  assert.equal(isPast(unknown(), "2030-01-01"), false);
  assert.equal(isPast(exact("2026-12-10"), "2026-12-11"), true);
  assert.equal(isPast(exact("2026-12-11"), "2026-12-11"), false);

  const j = emptyJourney();
  j.exams.push(passedTheory(exact("2026-10-01")));
  // Late in the month, past the 15th: still no reminder for a month-only date.
  j.exams.push(scheduledExam("practical", month("2026-12")));
  valid(j);
  const late = "2026-12-28";
  assert.notEqual(nextStep(j, late)?.title, "Anota el resultado");
  assert.doesNotMatch(headline(j, late).title, /¿Cómo te fue/);
  assert.equal(items(j, late).find((i) => i.entry.id === id(40)).future, true);
  // Once the month is over, ask for the result.
  const after = "2027-01-02";
  assert.equal(nextStep(j, after)?.title, "Anota el resultado");
  assert.match(headline(j, after).title, /¿Cómo te fue en el práctico/);
});

test("practical passed but licence not marked: suggest completing, never more exams", () => {
  const j = emptyJourney();
  j.exams.push(passedTheory(exact("2026-09-01")));
  j.exams.push({
    ...passedTheory(exact("2026-12-01")),
    id: id(11),
    kind: "practical",
  });
  valid(j);
  assert.equal(j.status, "active");
  const st = stages(j, today);
  assert.deepEqual(
    st.map((s) => s.state),
    ["done", "done", "done", "current"],
  );
  assert.equal(st[3].detail, "Falta marcarlo como conseguido");
  assert.equal(st[2].action, undefined);
  assert.equal(headline(j, today).title, "Has aprobado el práctico");
  const next = nextStep(j, today);
  assert.equal(next.title, "¿Ya tienes el carnet?");
  assert.deepEqual(next.target, { complete: true });

  // A practical_pass milestone alone is the same state.
  const m = emptyJourney();
  m.milestones.push({ ...theoryMilestone(exact("2026-09-01")) });
  m.milestones.push({
    ...theoryMilestone(exact("2026-12-01")),
    id: id(21),
    kind: "practical_pass",
  });
  valid(m);
  assert.deepEqual(nextStep(m, today).target, { complete: true });
});

test("booking the practical exam does not end the wait", () => {
  const j = emptyJourney();
  j.mode = "school";
  j.periods.push(period());
  j.exams.push(passedTheory(exact("2026-09-01")));
  j.waits.push({
    id: id(50),
    school_period_id: id(31),
    kind: "practical_exam",
    ready: unknown(),
    requested: exact("2026-11-01"),
    quoted_from: unknown(),
    quoted_to: unknown(),
    status: "active",
    service_id: null,
    as_of: exact("2026-11-01"),
  });
  valid(j);
  const before = nextStep(j, today);
  assert.deepEqual(before.target, { kind: "exams", preset: "practical" });
  assert.match(before.body, /termina el día que hagas el examen/);
  assert.doesNotMatch(before.body, /cerraremos/);

  j.exams.push(
    scheduledExam("practical", exact("2027-01-20"), {
      school_period_id: id(31),
    }),
  );
  valid(j);
  const booked = nextStep(j, today);
  assert.equal(booked.title, "La espera sigue abierta");
  assert.deepEqual(booked.target, { kind: "waits", entryId: id(50) });
  assert.equal(j.waits[0].status, "active");

  // The first-lesson wait ends with a lesson, not with a booking either.
  j.waits[0].kind = "first_practice";
  j.exams.pop();
  valid(j);
  assert.deepEqual(nextStep(j, today).target, { kind: "lessons" });
});
