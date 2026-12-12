import assert from "node:assert/strict";
import test from "node:test";
import { unansweredCorrectionNote, unansweredResultLine } from "./resultCopy.ts";

test("omits the unanswered line when every question was answered", () => {
  assert.equal(unansweredResultLine(0), null);
  assert.equal(unansweredCorrectionNote(0), null);
});

test("uses the singular variant for one unanswered question", () => {
  assert.equal(
    unansweredResultLine(1),
    "Has dejado 1 pregunta sin responder, que cuenta como un fallo.",
  );
});

test("uses the plural variant for several unanswered questions", () => {
  assert.equal(
    unansweredResultLine(2),
    "Has dejado 2 preguntas sin responder. Cada una cuenta como un fallo.",
  );
  assert.equal(
    unansweredResultLine(30),
    "Has dejado 30 preguntas sin responder. Cada una cuenta como un fallo.",
  );
});

test("explains that unanswered questions are not added to the mistake review", () => {
  const expected =
    "Puedes revisar aquí las preguntas sin responder, pero no se añaden a tu repaso de fallos.";
  assert.equal(unansweredCorrectionNote(1), expected);
  assert.equal(unansweredCorrectionNote(6), expected);
});
