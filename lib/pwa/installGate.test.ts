import assert from "node:assert/strict";
import test from "node:test";
import { canOfferPwaInstall } from "./installGate.ts";

test("hides the install prompt on a first visit with no progress", () => {
  assert.equal(
    canOfferPwaInstall({
      standalone: false,
      dismissed: false,
      visitCount: 1,
      examCompleted: false,
      pendingMistakes: 0,
    }),
    false,
  );
});

test("offers the prompt after a return visit, a simulacro, or saved mistakes", () => {
  assert.equal(
    canOfferPwaInstall({
      standalone: false,
      dismissed: false,
      visitCount: 2,
      examCompleted: false,
      pendingMistakes: 0,
    }),
    true,
  );
  assert.equal(
    canOfferPwaInstall({
      standalone: false,
      dismissed: false,
      visitCount: 1,
      examCompleted: true,
      pendingMistakes: 0,
    }),
    true,
  );
  assert.equal(
    canOfferPwaInstall({
      standalone: false,
      dismissed: false,
      visitCount: 1,
      examCompleted: false,
      pendingMistakes: 2,
    }),
    true,
  );
});

test("does not offer the prompt when already installed or dismissed", () => {
  assert.equal(
    canOfferPwaInstall({
      standalone: true,
      dismissed: false,
      visitCount: 4,
      examCompleted: true,
      pendingMistakes: 3,
    }),
    false,
  );
  assert.equal(
    canOfferPwaInstall({
      standalone: false,
      dismissed: true,
      visitCount: 4,
      examCompleted: true,
      pendingMistakes: 3,
    }),
    false,
  );
});
