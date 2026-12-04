import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyJourney, validateJourney, unknownDate } from "./schema.ts";
import {
  calculateJourney,
  dayDifference,
  completedWaitDays,
} from "./calculations.ts";
const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const date = (value: string) => ({ value, precision: "exact" as const });
const today = "2026-12-04";

test("unknown differs from explicit zero and incomplete completed spend is not final", () => {
  const journey = emptyJourney();
  assert.equal(calculateJourney(journey, today).spendCents, null);
  journey.status = "completed";
  journey.summaries.push({
    id: id(1),
    school_period_id: null,
    dimension: "cost",
    amount_cents: 0,
    amount_precision: "exact",
    count: null,
    count_precision: "unknown",
    minutes: null,
    minutes_precision: "unknown",
  });
  journey.expense_coverage.state = "partial";
  assert.equal(calculateJourney(journey, today).spendCents, 0);
  assert.equal(calculateJourney(journey, today).finalCostCents, null);
  journey.expense_coverage.state = "complete";
  assert.equal(calculateJourney(journey, today).finalCostCents, 0);
});
test("calendar differences handle leap years and DST without elapsed-time errors", () => {
  assert.equal(dayDifference(date("2024-02-28"), date("2024-03-01")), 2);
  assert.equal(dayDifference(date("2026-03-28"), date("2026-03-30")), 2);
  assert.equal(
    dayDifference({ value: "2026-03", precision: "month" }, date(today)),
    null,
  );
  assert.equal(dayDifference(unknownDate(), date(today)), null);
});
test("known lesson count survives unknown duration; packs never count twice", () => {
  const j = emptyJourney();
  j.lessons.push({
    id: id(2),
    school_period_id: null,
    date: unknownDate(),
    end_date: unknownDate(),
    count: 10,
    minutes_per_lesson: null,
    estimated: true,
    payment_id: id(3),
  });
  j.payments.push({
    id: id(3),
    school_period_id: null,
    date: date("2026-10-01"),
    kind: "paid",
    category: "lesson_pack",
    direction: "payment",
    amount_cents: 40000,
    precision: "exact",
    purchased_minutes: 450,
  });
  const totals = calculateJourney(j, today);
  assert.equal(totals.lessonCount, 10);
  assert.equal(totals.lessonMinutes, null);
  assert.equal(totals.spendCents, 40000);
  assert.equal(validateJourney(j, today).success, true);
  j.summaries.push({
    id: id(4),
    school_period_id: null,
    dimension: "cost",
    amount_cents: 50000,
    amount_precision: "estimated",
    count: null,
    count_precision: "unknown",
    minutes: null,
    minutes_precision: "unknown",
  });
  assert.equal(validateJourney(j, today).success, false);
});
test("refunds can exceed payments and quotes never enter actual spend", () => {
  const j = emptyJourney();
  j.payments.push({
    id: id(1),
    school_period_id: null,
    date: unknownDate(),
    kind: "paid",
    category: "other",
    direction: "refund",
    amount_cents: 2000,
    precision: "exact",
    purchased_minutes: null,
  });
  j.payments.push({
    ...j.payments[0],
    id: id(2),
    direction: "payment",
    kind: "quote",
    amount_cents: 5000,
    date: date("2027-01-01"),
  });
  assert.equal(calculateJourney(j, today).spendCents, -2000);
  assert.equal(validateJourney(j, today).success, true);
});
test("waits use actual request and explicit service linkage, never readiness or booking", () => {
  const j = emptyJourney();
  j.periods.push({
    id: id(1),
    private_label: "Escuela",
    province: null,
    municipality: null,
    start: unknownDate(),
    end: unknownDate(),
  });
  j.lessons.push({
    id: id(2),
    school_period_id: id(1),
    date: date("2026-11-20"),
    end_date: unknownDate(),
    count: 1,
    minutes_per_lesson: 45,
    estimated: false,
    payment_id: null,
  });
  const wait = {
    id: id(3),
    school_period_id: id(1),
    kind: "first_practice" as const,
    ready: date("2026-10-01"),
    requested: unknownDate(),
    quoted_from: unknownDate(),
    quoted_to: unknownDate(),
    status: "completed" as const,
    service_id: id(2),
    as_of: date(today),
  };
  j.waits.push(wait);
  assert.equal(completedWaitDays(j, wait), null);
  wait.requested = date("2026-11-01");
  assert.equal(completedWaitDays(j, wait), 19);
  j.waits.push({ ...wait, id: id(4) });
  assert.equal(validateJourney(j, today).success, false);
});
test("month precision, actual futures, cancellation and cross-period links are validated", () => {
  const j = emptyJourney();
  j.started = { precision: "month", value: "2026-02-01" };
  assert.equal(validateJourney(j, today).success, false);
  j.started = { precision: "month", value: "2026-02" };
  assert.equal(validateJourney(j, today).success, true);
  j.obtained = date("2027-01-01");
  assert.equal(validateJourney(j, today).success, false);
  j.obtained = unknownDate();
  j.waits.push({
    id: id(1),
    school_period_id: id(2),
    kind: "practical_exam",
    ready: unknownDate(),
    requested: unknownDate(),
    quoted_from: unknownDate(),
    quoted_to: unknownDate(),
    status: "cancelled",
    service_id: null,
    as_of: unknownDate(),
  });
  assert.equal(validateJourney(j, today).success, false);
});
