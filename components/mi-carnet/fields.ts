import {
  unknownDate,
  type EntryKind,
  type JourneyEntry,
} from "@/lib/mi-carnet/schema";

/** A blank entry with a fresh stable id; forms fill in what the person answers. */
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
