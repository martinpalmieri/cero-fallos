import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluateTrailerEligibility,
  formatKg,
  parseMassKg,
} from "./trailerEligibility.ts";

test("returns an incomplete result until both masses are valid", () => {
  assert.equal(
    evaluateTrailerEligibility({ carMma: null, trailerMma: 1_000 }).level,
    "INCOMPLETE",
  );
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_000, trailerMma: null }).level,
    "INCOMPLETE",
  );
  assert.equal(
    evaluateTrailerEligibility({ carMma: 0, trailerMma: 1_000 }).level,
    "INCOMPLETE",
  );
  assert.equal(
    evaluateTrailerEligibility({ carMma: -2_000, trailerMma: 1_000 }).level,
    "INCOMPLETE",
  );
  assert.equal(
    evaluateTrailerEligibility({ carMma: Number.NaN, trailerMma: 1_000 }).level,
    "INCOMPLETE",
  );
});

test("a trailer up to 750 kg always fits in B", () => {
  const result = evaluateTrailerEligibility({
    carMma: 3_500,
    trailerMma: 750,
  });
  assert.equal(result.level, "B");
  assert.equal(result.covered, true);
  assert.equal(result.combinationMma, 4_250);
});

test("a trailer over 750 kg fits in B while the combination stays within 3.500 kg", () => {
  const result = evaluateTrailerEligibility({
    carMma: 2_000,
    trailerMma: 1_500,
  });
  assert.equal(result.level, "B");
  assert.equal(result.covered, true);
  assert.equal(result.combinationMma, 3_500);

  // One kilogram more changes the answer.
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_000, trailerMma: 1_501 }).level,
    "CODE_96",
  );
});

test("3.500 to 4.250 kg combinations need code 96", () => {
  // Exactly 3.500 kg is still covered by B alone.
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_200, trailerMma: 1_300 }).level,
    "B",
  );

  const required = evaluateTrailerEligibility({
    carMma: 2_400,
    trailerMma: 1_300,
  });
  assert.equal(required.level, "CODE_96");
  assert.equal(required.covered, false);
  assert.equal(required.combinationMma, 3_700);

  const held = evaluateTrailerEligibility({
    carMma: 2_200,
    trailerMma: 1_700,
    hasCode96: true,
  });
  assert.equal(held.level, "CODE_96");
  assert.equal(held.covered, true);
  assert.equal(held.combinationMma, 3_900);

  // B+E also covers these combinations.
  assert.equal(
    evaluateTrailerEligibility({
      carMma: 2_200,
      trailerMma: 1_700,
      hasBe: true,
    }).covered,
    true,
  );
});

test("4.250 kg is the ceiling of B with code 96", () => {
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_500, trailerMma: 1_750 }).level,
    "CODE_96",
  );
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_500, trailerMma: 1_751 }).level,
    "BE",
  );
});

test("above 4.250 kg the answer is B+E while the trailer stays within 3.500 kg", () => {
  const result = evaluateTrailerEligibility({
    carMma: 2_500,
    trailerMma: 2_000,
  });
  assert.equal(result.level, "BE");
  assert.equal(result.covered, false);
  assert.equal(result.combinationMma, 4_500);

  // Code 96 alone is not enough.
  const withCode96 = evaluateTrailerEligibility({
    carMma: 2_500,
    trailerMma: 2_000,
    hasCode96: true,
  });
  assert.equal(withCode96.covered, false);

  const withBe = evaluateTrailerEligibility({
    carMma: 2_500,
    trailerMma: 2_000,
    hasBe: true,
  });
  assert.equal(withBe.covered, true);
});

test("a trailer over 3.500 kg needs C1+E while the combination stays within 12.000 kg", () => {
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_500, trailerMma: 3_500 }).level,
    "BE",
  );
  const result = evaluateTrailerEligibility({
    carMma: 2_500,
    trailerMma: 3_501,
    hasBe: true,
  });
  assert.equal(result.level, "C1E");
  assert.equal(result.covered, false);
  assert.equal(result.combinationMma, 6_001);
});

test("12.000 kg is the ceiling of C1+E and 12.001 kg is out of scope for a B tractor", () => {
  const atCeiling = evaluateTrailerEligibility({
    carMma: 3_500,
    trailerMma: 8_500,
  });
  assert.equal(atCeiling.level, "C1E");
  assert.equal(atCeiling.combinationMma, 12_000);
  assert.equal(atCeiling.covered, false);

  const aboveCeiling = evaluateTrailerEligibility({
    carMma: 3_500,
    trailerMma: 8_501,
    hasBe: true,
  });
  assert.equal(aboveCeiling.level, "OUT_OF_SCOPE");
  assert.equal(aboveCeiling.combinationMma, 12_001);
  assert.equal(aboveCeiling.covered, false);
});

test("never recommends C+E for a category B towing vehicle", () => {
  const levels = new Set<string>();
  for (const carMma of [1_000, 2_500, 3_500]) {
    for (const trailerMma of [800, 3_501, 6_000, 9_000, 20_000]) {
      levels.add(evaluateTrailerEligibility({ carMma, trailerMma }).level);
    }
  }
  assert.equal(levels.has("CE"), false);
});

test("the 12.000 kg ceiling only applies to trailers over 3.500 kg", () => {
  // A heavy trailer under 3.500 kg never reaches the C1+E ceiling through B.
  assert.equal(
    evaluateTrailerEligibility({ carMma: 3_500, trailerMma: 3_500 }).level,
    "BE",
  );
  // And a light trailer cannot be pushed into C1+E by mass alone.
  assert.equal(
    evaluateTrailerEligibility({ carMma: 3_500, trailerMma: 750 }).level,
    "B",
  );
});

test("a tractor over 3.500 kg is outside B, code 96 and B+E", () => {
  const result = evaluateTrailerEligibility({
    carMma: 3_501,
    trailerMma: 500,
    hasBe: true,
  });
  assert.equal(result.level, "NOT_B");
  assert.equal(result.covered, false);
});

test("formats masses with Spanish thousands separators", () => {
  assert.equal(formatKg(3_500), "3.500");
  assert.equal(formatKg(4_250), "4.250");
  assert.equal(formatKg(750), "750");
});

test("accepts only whole kilograms", () => {
  assert.deepEqual(parseMassKg("2200"), { status: "ok", kg: 2_200 });
  assert.deepEqual(parseMassKg("  1300  "), { status: "ok", kg: 1_300 });
  assert.deepEqual(parseMassKg(""), { status: "empty" });
  assert.deepEqual(parseMassKg("   "), { status: "empty" });

  // Rounded display would contradict the number typed: reject instead.
  for (const raw of ["1300.5", "1300,5", "0.5", "1.300", "1,5", "-500", "1e3", "abc", "1 300"]) {
    const parsed = parseMassKg(raw);
    assert.equal(parsed.status, "invalid", `${raw} should be rejected`);
  }

  assert.equal(parseMassKg("0").status, "invalid");
  assert.equal(parseMassKg("000").status, "invalid");
  assert.equal(parseMassKg("60000").status, "ok");
  assert.equal(parseMassKg("60001").status, "invalid");
});

test("the pure function rejects fractional, non-finite and out-of-range masses", () => {
  const rejected = [
    { carMma: 2_200.5, trailerMma: 1_300 },
    { carMma: 2_200, trailerMma: 1_300.25 },
    { carMma: Number.NaN, trailerMma: 1_300 },
    { carMma: Number.POSITIVE_INFINITY, trailerMma: 1_300 },
    { carMma: 2_200, trailerMma: Number.NEGATIVE_INFINITY },
    { carMma: 0, trailerMma: 1_300 },
    { carMma: 2_200, trailerMma: -1 },
    { carMma: 60_001, trailerMma: 1_300 },
    { carMma: 2_200, trailerMma: 1e9 },
  ];

  for (const input of rejected) {
    const result = evaluateTrailerEligibility(input);
    assert.equal(result.level, "INCOMPLETE", JSON.stringify(input));
    assert.equal(result.combinationMma, null);
    assert.equal(result.covered, false);
  }

  // Integer values inside the accepted range still evaluate.
  assert.equal(
    evaluateTrailerEligibility({ carMma: 2_200, trailerMma: 1_300 }).level,
    "B",
  );
});
