// Synthetic fixtures for the Mi carnet design prototype (feedback #005).
// Every name, place, date and amount here is invented. Nothing is read from or
// written to a real account, database, localStorage or sessionStorage.
import {
  emptyJourney,
  type Journey,
  type JourneyRow,
  type EvidenceDate,
} from "../../../lib/mi-carnet/schema";

export const TODAY = "2026-12-11";

const exact = (value: string): EvidenceDate => ({ value, precision: "exact" });
const month = (value: string): EvidenceDate => ({ value, precision: "month" });
const unknown = (): EvidenceDate => ({ value: null, precision: "unknown" });
const euros = (n: number) => Math.round(n * 100);

// Stable synthetic UUIDs (v4 shape) so the prototype is deterministic.
let seq = 0;
const id = () =>
  `00000000-0000-4000-8000-${(++seq).toString(16).padStart(12, "0")}`;

function row(document: Journey, revision = 3): JourneyRow {
  return {
    id: id(),
    user_id: "00000000-0000-4000-8000-0000000000aa",
    revision,
    last_mutation_id: id(),
    created_at: "2026-09-15T10:00:00+00:00",
    updated_at: "2026-12-10T18:00:00+00:00",
    document,
  };
}

/** Active learner: autoescuela, theory passed at the second attempt, 8 lessons
 *  from a 10-lesson pack, practical exam booked, 540 € paid plus one quote. */
function activeLearner(): JourneyRow {
  const school = id();
  const pack = id();
  const dgt = id();
  const j: Journey = {
    ...emptyJourney(),
    mode: "school",
    province: "Sevilla",
    municipality: "Dos Hermanas",
    started: exact("2026-09-15"),
    expense_coverage: { state: "partial", reviewed_at: "2026-11-20T09:00:00+00:00" },
    practice_coverage: { state: "unknown", reviewed_at: null },
    periods: [
      {
        id: school,
        private_label: "Autoescuela Giralda",
        province: "Sevilla",
        municipality: "Dos Hermanas",
        start: exact("2026-09-15"),
        end: unknown(),
      },
    ],
    milestones: [
      { id: id(), school_period_id: school, kind: "registration", date: exact("2026-09-15") },
      { id: id(), school_period_id: school, kind: "theory_pass", date: exact("2026-11-04") },
    ],
    payments: [
      { id: id(), school_period_id: school, date: exact("2026-09-15"), kind: "paid", category: "registration", direction: "payment", amount_cents: euros(120), precision: "exact", purchased_minutes: null },
      { id: dgt, school_period_id: school, date: exact("2026-09-16"), kind: "paid", category: "dgt", direction: "payment", amount_cents: euros(94.05), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: school, date: exact("2026-09-18"), kind: "paid", category: "medical", direction: "payment", amount_cents: euros(45.95), precision: "exact", purchased_minutes: null },
      { id: pack, school_period_id: school, date: exact("2026-11-07"), kind: "paid", category: "lesson_pack", direction: "payment", amount_cents: euros(280), precision: "exact", purchased_minutes: 450 },
      { id: id(), school_period_id: school, date: exact("2026-12-10"), kind: "quote", category: "lesson_pack", direction: "payment", amount_cents: euros(150), precision: "exact", purchased_minutes: 225 },
    ],
    lessons: [
      "2026-11-10", "2026-11-14", "2026-11-19", "2026-11-24",
      "2026-11-28", "2026-12-02", "2026-12-05", "2026-12-10",
    ].map((d) => ({
      id: id(),
      school_period_id: school,
      date: exact(d),
      end_date: unknown(),
      count: 1,
      minutes_per_lesson: 45,
      estimated: false,
      payment_id: pack,
    })),
    exams: [
      { id: id(), school_period_id: school, kind: "theory", status: "completed", scheduled: exact("2026-10-21"), taken: exact("2026-10-21"), result: "fail", payment_id: dgt },
      { id: id(), school_period_id: school, kind: "theory", status: "completed", scheduled: exact("2026-11-04"), taken: exact("2026-11-04"), result: "pass", payment_id: dgt },
      { id: id(), school_period_id: school, kind: "practical", status: "scheduled", scheduled: exact("2027-01-14"), taken: unknown(), result: null, payment_id: null },
    ],
  };
  return row(j, 14);
}

/** Just created through onboarding: nothing recorded yet. */
function newJourney(): JourneyRow {
  return row({ ...emptyJourney(), mode: "school", province: "Madrid", municipality: "Getafe" }, 1);
}

/** Por libre: no school periods, one unknown amount, lessons of unknown length. */
function independent(): JourneyRow {
  const j: Journey = {
    ...emptyJourney(),
    mode: "independent",
    province: "Málaga",
    municipality: "Vélez-Málaga",
    started: month("2026-08"),
    payments: [
      { id: id(), school_period_id: null, date: exact("2026-08-15"), kind: "paid", category: "dgt", direction: "payment", amount_cents: euros(94.05), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: null, date: exact("2026-08-20"), kind: "paid", category: "medical", direction: "payment", amount_cents: euros(42.5), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: null, date: month("2026-08"), kind: "paid", category: "materials", direction: "payment", amount_cents: euros(24.9), precision: "estimated", purchased_minutes: null },
      { id: id(), school_period_id: null, date: unknown(), kind: "paid", category: "materials", direction: "payment", amount_cents: null, precision: "unknown", purchased_minutes: null },
      { id: id(), school_period_id: null, date: exact("2026-11-20"), kind: "paid", category: "other", direction: "payment", amount_cents: euros(60), precision: "exact", purchased_minutes: null },
    ],
    milestones: [
      { id: id(), school_period_id: null, kind: "theory_pass", date: exact("2026-10-08") },
    ],
    exams: [
      { id: id(), school_period_id: null, kind: "theory", status: "completed", scheduled: exact("2026-10-08"), taken: exact("2026-10-08"), result: "pass", payment_id: null },
    ],
    lessons: ["2026-11-08", "2026-11-15", "2026-11-22", "2026-11-29", "2026-12-06"].map((d) => ({
      id: id(),
      school_period_id: null,
      date: exact(d),
      end_date: unknown(),
      count: 1,
      minutes_per_lesson: null,
      estimated: false,
      payment_id: null,
    })),
  };
  return row(j, 9);
}

/** Changed school in October; waiting for the first lesson at the new one. */
function transfer(): JourneyRow {
  const first = id();
  const second = id();
  const j: Journey = {
    ...emptyJourney(),
    mode: "school",
    province: "Valencia/València",
    municipality: "Torrent",
    started: exact("2026-07-01"),
    periods: [
      { id: first, private_label: "Autoescuela Mestalla", province: "Valencia/València", municipality: "València", start: exact("2026-07-01"), end: exact("2026-10-15") },
      { id: second, private_label: "Autoescuela L'Horta", province: "Valencia/València", municipality: "Torrent", start: exact("2026-10-20"), end: unknown() },
    ],
    milestones: [
      { id: id(), school_period_id: first, kind: "theory_pass", date: month("2026-09") },
    ],
    payments: [
      { id: id(), school_period_id: first, date: exact("2026-07-01"), kind: "paid", category: "registration", direction: "payment", amount_cents: euros(150), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: first, date: exact("2026-07-03"), kind: "paid", category: "dgt", direction: "payment", amount_cents: euros(94.05), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: first, date: exact("2026-10-15"), kind: "paid", category: "registration", direction: "refund", amount_cents: euros(40), precision: "exact", purchased_minutes: null },
      { id: id(), school_period_id: second, date: exact("2026-10-20"), kind: "paid", category: "transfer", direction: "payment", amount_cents: euros(60), precision: "exact", purchased_minutes: null },
    ],
    lessons: [
      { id: id(), school_period_id: first, date: exact("2026-08-01"), end_date: exact("2026-10-10"), count: 6, minutes_per_lesson: 45, estimated: true, payment_id: null },
    ],
    waits: [
      { id: id(), school_period_id: second, kind: "first_practice", ready: exact("2026-10-20"), requested: exact("2026-10-22"), quoted_from: exact("2026-12-15"), quoted_to: exact("2027-01-10"), status: "active", service_id: null, as_of: exact("2026-12-08") },
    ],
  };
  return row(j, 11);
}

/** Retrospective completed journey with approximate totals only. */
function completed(): JourneyRow {
  const j: Journey = {
    ...emptyJourney(),
    status: "completed",
    mode: "school",
    province: "A Coruña",
    municipality: "Santiago de Compostela",
    started: month("2024-10"),
    obtained: month("2025-06"),
    expense_coverage: { state: "complete", reviewed_at: "2026-11-02T19:00:00+00:00" },
    practice_coverage: { state: "partial", reviewed_at: "2026-11-02T19:00:00+00:00" },
    milestones: [
      { id: id(), school_period_id: null, kind: "theory_pass", date: month("2025-01") },
      { id: id(), school_period_id: null, kind: "obtained", date: month("2025-06") },
    ],
    exams: [
      { id: id(), school_period_id: null, kind: "practical", status: "completed", scheduled: month("2025-05"), taken: month("2025-05"), result: "fail", payment_id: null },
      { id: id(), school_period_id: null, kind: "practical", status: "completed", scheduled: month("2025-06"), taken: month("2025-06"), result: "pass", payment_id: null },
    ],
    summaries: [
      { id: id(), school_period_id: null, dimension: "cost", amount_cents: euros(1180), amount_precision: "estimated", count: null, count_precision: "unknown", minutes: null, minutes_precision: "unknown" },
      { id: id(), school_period_id: null, dimension: "practice", amount_cents: null, amount_precision: "unknown", count: 24, count_precision: "estimated", minutes: null, minutes_precision: "unknown" },
    ],
  };
  return row(j, 4);
}

/** Archived (abandoned) older journey, shown under "Recorridos anteriores". */
function archived(): JourneyRow {
  const school = id();
  const j: Journey = {
    ...emptyJourney(),
    status: "abandoned",
    mode: "school",
    province: "Lugo",
    municipality: "Lugo",
    started: month("2023-03"),
    periods: [
      { id: school, private_label: "Autoescuela Muralla", province: "Lugo", municipality: "Lugo", start: month("2023-03"), end: month("2023-06") },
    ],
    payments: [
      { id: id(), school_period_id: school, date: month("2023-03"), kind: "paid", category: "registration", direction: "payment", amount_cents: euros(200), precision: "estimated", purchased_minutes: null },
    ],
  };
  return row(j, 2);
}

export type PersonaId =
  | "first-run"
  | "new"
  | "active"
  | "independent"
  | "transfer"
  | "completed";

export const personas: Array<{
  id: PersonaId;
  label: string;
  rows: () => JourneyRow[];
}> = [
  { id: "active", label: "En prácticas (540 €, 8 clases)", rows: () => [activeLearner()] },
  { id: "first-run", label: "Sin recorrido: primera visita", rows: () => [] },
  { id: "new", label: "Recorrido recién creado", rows: () => [newJourney()] },
  { id: "independent", label: "Por libre, datos incompletos", rows: () => [independent()] },
  { id: "transfer", label: "Cambio de autoescuela y espera", rows: () => [transfer()] },
  { id: "completed", label: "Ya tiene el carnet + recorrido archivado", rows: () => [completed(), archived()] },
];

export const newId = () => crypto.randomUUID();
