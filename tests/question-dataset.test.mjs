import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));

function fixture(t) {
  const directory = mkdtempSync(join(tmpdir(), "cero-fallos-dataset-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  for (const path of ["scripts", "lib/questions/schema.ts", "lib/game/types.ts", "data/dgt"]) {
    cpSync(join(root, path), join(directory, path), { recursive: true });
  }
  symlinkSync(join(root, "node_modules"), join(directory, "node_modules"), "dir");
  const read = (file) => JSON.parse(readFileSync(join(directory, "data/dgt", file), "utf8"));
  const write = (file, value) => writeFileSync(join(directory, "data/dgt", file), JSON.stringify(value));
  const run = (script) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(directory, "scripts", script)], {
      cwd: directory,
      encoding: "utf8",
    });
    return { status, output: stdout + stderr };
  };
  return { directory, read, write, run };
}

function expectSuccess(result, pattern) {
  assert.equal(result.status, 0, result.output);
  if (pattern) assert.match(result.output, pattern);
}

function expectFailure(result, pattern) {
  assert.equal(result.status, 1, result.output);
  assert.match(result.output, pattern);
}

const batch = "questions.generated.batch-005.json";
const combined = "combined.seed.json";
const validate = "validate-questions.mjs";
const audit = "audit-dgt-dataset.mjs";
const rebuild = "rebuild-combined-seed.mjs";

test("future runtime batches are discovered, while staged and similarly named files are skipped", (t) => {
  const { directory, read, write, run } = fixture(t);
  const questions = read(batch);
  const futureQuestion = questions.shift();
  write(batch, questions);
  write("questions.generated.batch-010.json", [futureQuestion]);
  write("questions.generated.batch-006.candidates.json", [futureQuestion]);
  cpSync(join(directory, "data/dgt", batch), join(directory, "docs/sources/private/question-candidates/questions.generated.batch-006.json"));
  expectSuccess(run("audit-question-coverage.mjs"), /batch-010: 1/);
  expectFailure(run(validate), /generatedQuestions: differs from source/);
  expectSuccess(run(rebuild), /596 generated/);
  assert.deepEqual(read(combined).generatedQuestions.at(-1), futureQuestion);
  expectSuccess(run(validate));
  expectSuccess(run(audit), /batch-010: 1/);
});

test("a missing batch leaves detectable drift and reference records cannot enter a generated batch", (t) => {
  const { directory, read, write, run } = fixture(t);
  rmSync(join(directory, "data/dgt", batch));
  expectFailure(run(validate), /generatedQuestions: expected 551 records, found 596/);

  const seed = read(combined);
  const reference = { ...seed.referenceQuestions[0], id: seed.generatedQuestions.at(-1).id };
  write(batch, [reference]);
  expectFailure(run(rebuild), /invalid status reference_only/);
  assert.deepEqual(read(combined), seed);
});

test("matching IDs cannot hide changed answers or drift in other combined seed sections", (t) => {
  const { read, write, run } = fixture(t);
  const seed = read(combined);
  seed.generatedQuestions[0].answers[0].text += " Modificado.";
  write(combined, seed);
  expectFailure(run(validate), /generatedQuestions.*own-doc-001/);
  expectFailure(run(audit), /generatedQuestions.*own-doc-001/);
  const original = read("questions.reference.seed.json");
  seed.generatedQuestions[0].answers[0] = read("questions.generated.batch-001.json")[0].answers[0];
  seed.referenceQuestions[0].explanation = original[0].explanation + " Modificado.";
  seed.examConfig = {};
  seed.topics.pop();
  write(combined, seed);
  const result = run(validate);
  expectFailure(result, /referenceQuestions/);
  assert.match(result.output, /examConfig/);
  assert.match(result.output, /topics/);
});

test("duplicate IDs and broken answer keys are rejected before rebuild writes the seed", (t) => {
  const { read, write, run } = fixture(t);
  const seed = read(combined);
  const questions = read(batch);
  const first = questions[0];
  first.id = seed.referenceQuestions[0].id;
  first.answers[1].id = first.answers[2].id;
  first.correctAnswerId = "B";
  write(batch, questions);
  for (const script of [validate, audit, rebuild]) {
    const result = run(script);
    expectFailure(result, /Duplicate question ID/);
    assert.match(result.output, /Duplicate answer ID/);
    assert.match(result.output, /exactly one matching correct answer/);
  }
  assert.deepEqual(read(combined), seed);
});

test("malformed future batches fail loudly and coverage reports the filename", (t) => {
  const { directory, run } = fixture(t);
  const file = "questions.generated.batch-006.json";
  writeFileSync(join(directory, "data/dgt", file), "{");
  for (const script of [validate, audit, rebuild, "audit-question-coverage.mjs"]) {
    expectFailure(run(script), new RegExp(file.replaceAll(".", "\\.")));
  }
});
