import { expect, test, type Page } from "@playwright/test";
import seed from "../data/dgt/combined.seed.json";
import { encodeChallenge } from "../lib/challenges/token";

const progressKey = "cero-fallos:question-progress:v1";

function answers(page: Page, mode: string) {
  return page.locator(mode === "mini" ? "#mini-test button[id^=mini-]" : `button[id^="${mode}-answer-"]`);
}

async function displayedLabels(page: Page, mode: string) {
  return answers(page, mode).locator(":scope > span[aria-hidden]").allTextContents();
}

test("a challenge keeps option positions through navigation, scoring, review and replay", async ({ page }) => {
  const questions = seed.generatedQuestions.slice(0, 10);
  const token = encodeChallenge({ questionIds: questions.map(({ id }) => id), wrong: 2, seconds: 150 });
  expect(token).toBeTruthy();

  await page.goto(`/reto/${token}`);
  await page.getByRole("button", { name: "Hacer el reto" }).click();
  const options = answers(page, "exam");
  await expect(options).toHaveCount(3);
  expect(await displayedLabels(page, "exam")).toEqual(["A", "B", "C"]);

  const first = questions[0];
  const initialIds = await options.evaluateAll((buttons) => buttons.map((button) => button.id));
  const wrong = first.answers.find((answer) => answer.id !== first.correctAnswerId)!;
  await page.locator(`#exam-answer-${wrong.id}`).click();

  const back = page.getByRole("button", { name: "Anterior", exact: true });
  await expect(back).toBeEnabled();
  await back.click();
  expect(await options.evaluateAll((buttons) => buttons.map((button) => button.id))).toEqual(initialIds);
  await expect(page.locator(`#exam-answer-${wrong.id}`)).toHaveAttribute("aria-pressed", "true");

  await page.locator(`#exam-answer-${first.correctAnswerId}`).click();
  await expect(page.getByRole("heading", { name: questions[1].question, exact: true })).toBeVisible();
  const second = questions[1];
  const secondOptions = await options.evaluateAll((buttons) => buttons.map((button) => button.id));
  const correct = second.answers.find((answer) => answer.id === second.correctAnswerId)!;
  const secondWrong = second.answers.find((answer) => answer.id !== second.correctAnswerId)!;
  await page.locator(`#exam-answer-${secondWrong.id}`).click();
  await page.getByRole("button", { name: "Entregar simulacro", exact: true }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Entregar simulacro", exact: true }).click();

  const labels = ["A", "B", "C"];
  const position = secondOptions.indexOf(`exam-answer-${correct.id}`);
  const review = page.getByRole("listitem").filter({ hasText: second.question }).filter({ hasText: "Respuesta correcta:" });
  await expect(review).toContainText(`Respuesta correcta: ${labels[position]}. ${correct.text}`);
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), progressKey))
    .toMatchObject({
      [first.id]: { lastSelectedAnswerId: first.correctAnswerId, timesCorrect: 1 },
      [second.id]: { lastSelectedAnswerId: secondWrong.id, timesWrong: 1 },
    });

  await page.goto("/mistakes");
  await page.getByRole("button", { name: "Empezar repaso", exact: true }).click();
  await expect(answers(page, "mistake")).toHaveCount(3);
  expect(await displayedLabels(page, "mistake")).toEqual(labels);
  await page.locator(`#mistake-answer-${second.correctAnswerId}`).click();
  await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "{}"), progressKey))
    .toMatchObject({ [second.id]: { lastSelectedAnswerId: second.correctAnswerId, timesCorrectInReview: 1 } });

  await page.goto(`/reto/${token}`);
  await page.getByRole("button", { name: "Hacer el reto" }).click();
  expect(await options.evaluateAll((buttons) => buttons.map((button) => button.id))).toEqual(initialIds);
});

test("practice, topic practice and the mini-test label positions and retain them after feedback", async ({ page }) => {
  for (const [path, mode] of [["/practice", "practice"], ["/temas/senales", "topic-practice"], ["/test-senales", "mini"]]) {
    await page.goto(path);
    const options = answers(page, mode);
    await expect(options, path).toHaveCount(3);
    const text = await options.last().getAttribute("id");
    await options.last().click();
    expect(await displayedLabels(page, mode)).toEqual(["A", "B", "C"]);
    await expect(options.last()).toHaveAttribute("id", text!);
    await expect(options.last()).toHaveAttribute("aria-pressed", "true");
  }
});
