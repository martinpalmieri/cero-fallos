/**
 * Trailers and category B: which authorisation covers a given combination.
 *
 * Legal basis: Reglamento General de Conductores (RD 818/2009), art. 4.2
 * (vehicles the class B permit authorises, including C1+E for a B tractor with
 * a trailer over 750 kg) and art. 5.5 (specific test or training needed when
 * the combination exceeds 3,500 kg).
 *
 * Pure function, no React, no I/O: the UI and the tests share it.
 */

export const PERMISO_B_LIMITS = {
  /** Maximum authorised mass (MMA) of a category B car. */
  maxCarMmaKg: 3_500,
  /** A trailer up to this MMA needs nothing extra. */
  maxTrailerMmaWithBKg: 750,
  /** Combination ceiling covered by B + annotated code 96. */
  maxCombinationMmaWithCode96Kg: 4_250,
  /** Largest trailer covered by the B+E permit. */
  maxTrailerMmaWithBeKg: 3_500,
  /**
   * Largest combination C1+E covers when the tractor is a category B vehicle
   * (art. 4.2 RD 818/2009, C1+E, second case). A B tractor above this ceiling
   * is outside what this page can answer: C+E presumes a C tractor.
   */
  maxCombinationMmaWithC1eKg: 12_000,
} as const;

/** Inputs beyond this are a typo, not a vehicle: the heaviest road trains
 * authorised in Spain stay far below it. */
export const MAX_INPUT_KG = 60_000;

export type TrailerEligibilityLevel =
  | "B"
  | "CODE_96"
  | "BE"
  | "C1E"
  | "OUT_OF_SCOPE"
  | "NOT_B"
  | "INCOMPLETE";

export type TrailerEligibilityInput = {
  /** MMA of the towing car, in kg. `null` while the field is empty. */
  carMma: number | null;
  /** MMA of the trailer or caravan, in kg. `null` while the field is empty. */
  trailerMma: number | null;
  /** Whether the driver already holds the annotated code 96. */
  hasCode96?: boolean;
  /** Whether the driver already holds the B+E permit. */
  hasBe?: boolean;
};

export type TrailerEligibilityResult = {
  level: TrailerEligibilityLevel;
  /** MMA of the combination: the sum of both maximum authorised masses. */
  combinationMma: number | null;
  /** True when the driver already holds what the combination requires. */
  covered: boolean;
};

function isValidMass(value: number | null): value is number {
  // Whole kilograms only, and a plausible vehicle weight: the same rules the
  // UI parser applies, enforced here too so no caller can bypass them.
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value > 0 &&
    value <= MAX_INPUT_KG
  );
}

export function evaluateTrailerEligibility(
  input: TrailerEligibilityInput,
): TrailerEligibilityResult {
  const { carMma, trailerMma, hasCode96 = false, hasBe = false } = input;

  if (!isValidMass(carMma) || !isValidMass(trailerMma)) {
    return { level: "INCOMPLETE", combinationMma: null, covered: false };
  }

  const combinationMma = carMma + trailerMma;

  if (carMma > PERMISO_B_LIMITS.maxCarMmaKg) {
    return { level: "NOT_B", combinationMma, covered: false };
  }

  if (trailerMma <= PERMISO_B_LIMITS.maxTrailerMmaWithBKg) {
    return { level: "B", combinationMma, covered: true };
  }

  if (combinationMma <= PERMISO_B_LIMITS.maxCarMmaKg) {
    // Trailer over 750 kg, but the combination stays within 3,500 kg.
    return { level: "B", combinationMma, covered: true };
  }

  if (combinationMma <= PERMISO_B_LIMITS.maxCombinationMmaWithCode96Kg) {
    return {
      level: "CODE_96",
      combinationMma,
      covered: hasCode96 || hasBe,
    };
  }

  if (trailerMma <= PERMISO_B_LIMITS.maxTrailerMmaWithBeKg) {
    return { level: "BE", combinationMma, covered: hasBe };
  }

  // Trailer over 3.500 kg with a category B tractor: C1+E covers the
  // combination up to 12.000 kg (art. 4.2 RD 818/2009). Above that ceiling
  // C+E presumes a C tractor, so a B vehicle cannot be driven under it: the
  // answer is outside this guide and needs specialist verification.
  if (combinationMma <= PERMISO_B_LIMITS.maxCombinationMmaWithC1eKg) {
    return { level: "C1E", combinationMma, covered: false };
  }

  return { level: "OUT_OF_SCOPE", combinationMma, covered: false };
}

export type MassInput =
  | { status: "empty" }
  | { status: "invalid"; message: string }
  | { status: "ok"; kg: number };

/**
 * Parses a mass written by the user. Only whole kilograms are accepted: a
 * value such as "1300.5" would be shown rounded as 1.301 kg, which would make
 * the answer look wrong. Thousands separators are rejected for the same
 * reason: "1.300" is ambiguous next to "1300".
 */
export function parseMassKg(raw: string): MassInput {
  const trimmed = raw.trim();
  if (trimmed === "") return { status: "empty" };

  if (!/^\d{1,7}$/.test(trimmed)) {
    return {
      status: "invalid",
      message: "Escribe la masa en kilos enteros, sin decimales ni separadores.",
    };
  }

  const kg = Number(trimmed);
  if (kg <= 0) {
    return { status: "invalid", message: "La masa tiene que ser mayor que cero." };
  }
  if (kg > MAX_INPUT_KG) {
    return {
      status: "invalid",
      message: `La masa no puede superar ${formatKg(MAX_INPUT_KG)} kg.`,
    };
  }

  return { status: "ok", kg };
}

/** Formats a mass in kilograms the Spanish legal texts do: 3.500 kg. */
export function formatKg(value: number): string {
  // Intl es-ES leaves four-digit numbers ungrouped (3500); the BOE and the DGT
  // write 3.500, so group every three digits by hand.
  return Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
