import type {
  Reporter,
  TestCase,
  TestResult,
  TestStep,
} from "@playwright/test/reporter";
import { mkdirSync, writeFileSync } from "node:fs";
// Allowlisted metadata only: no error messages, DOM, trace, console, headers,
// request bodies, storage state, email addresses or OTP locator arguments.
export default class SafeReporter implements Reporter {
  private steps: unknown[] = [];
  onStepEnd(test: TestCase, result: TestResult, step: TestStep) {
    if (step.category !== "test.step") return;
    const row = {
      scenario: test.title,
      step: step.title,
      durationMs: step.duration,
      failed: !!step.error,
    };
    this.steps.push(row);
    console.log(JSON.stringify(row));
  }
  onTestEnd(test: TestCase, result: TestResult) {
    const row = {
      scenario: test.title,
      status: result.status,
      durationMs: result.duration,
      failures: result.errors.map((e) => ({ location: e.location ?? null })),
      annotations: result.annotations.filter(
        (a) => a.type === "cleanup" || a.type === "safe-diagnostic",
      ),
    };
    this.steps.push(row);
    console.log(JSON.stringify(row));
  }
  onEnd() {
    mkdirSync("acceptance-artifacts", { recursive: true });
    writeFileSync(
      `acceptance-artifacts/browser-${process.env.ACCEPTANCE_PROJECT ?? "local"}.json`,
      JSON.stringify(this.steps, null, 2),
    );
  }
}
