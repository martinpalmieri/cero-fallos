import { expect, test, type Page } from "@playwright/test";
import {
  forbiddenFindings,
  interceptAnalytics,
  waitForEvents,
  POSTHOG_HOST,
  type Transport,
} from "./helpers";

/*
 * Browser acceptance for analytics v2. The real posthog-js SDK runs in a
 * production build; its network transport is intercepted (see helpers.ts).
 * All values are synthetic.
 */


function attemptIds(t: Transport, mode: string): string[] {
  return [
    ...new Set(
      t
        .props("study_session_opened")
        .filter((p) => p.study_mode === mode)
        .map((p) => String(p.attempt_id)),
    ),
  ];
}

function countFor(t: Transport, name: string, attemptId: string): number {
  return t.props(name).filter((p) => p.attempt_id === attemptId).length;
}

async function answerExamQuestion(page: Page, answer: "A" | "B" | "C") {
  await page.locator(`#exam-answer-${answer}`).click();
  // The exam advances after a short transition.
  await page.waitForTimeout(650);
}

async function submitExam(page: Page) {
  await page.getByRole("button", { name: "Entregar simulacro" }).click();
  const confirm = page.getByRole("alertdialog").getByRole("button", { name: "Entregar simulacro" });
  if (await confirm.isVisible()) await confirm.click();
  await expect(page.getByRole("heading", { name: "Fallos para repasar" })).toBeVisible();
}

test.describe("study attempts", () => {
  test("three consecutive exams: distinct attempts, one lifecycle each, reconciled totals, no fake pageviews", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/test");

    for (let run = 0; run < 3; run += 1) {
      await expect(page.getByRole("button", { name: "Entregar simulacro" })).toBeVisible();
      // Answer 1: A then change to B (selection telemetry x2, one final outcome).
      await answerExamQuestion(page, "A");
      await page.getByRole("button", { name: "Anterior" }).click();
      await answerExamQuestion(page, "B");
      await answerExamQuestion(page, "C");
      await submitExam(page);
      if (run < 2) {
        await page.getByRole("link", { name: "Hacer otro simulacro" }).click();
      }
    }
    await waitForEvents(page, t, (x) => x.named("study_session_completed").length >= 3);
    await waitForEvents(page, t, (x) => x.named("challenge_available").length >= 3);

    const ids = attemptIds(t, "exam");
    expect(ids).toHaveLength(3);
    for (const id of ids) {
      for (const name of ["study_session_opened", "study_session_activated", "study_session_completed", "exam_started", "exam_completed", "exam_summary_viewed"]) {
        expect(countFor(t, name, id), `${name} for ${id}`).toBe(1);
      }
      expect(countFor(t, "study_session_abandoned", id)).toBe(0);
      // Two selections on question 1 and one on question 2.
      const selections = t.props("exam_answered").filter((p) => p.attempt_id === id);
      expect(selections).toHaveLength(3);
      expect(selections.map((p) => p.is_answer_change)).toEqual([false, true, false]);
      expect(selections.every((p) => p.study_mode === "exam")).toBe(true);
      // Exactly one final outcome per answered question.
      const finals = t.props("study_answer_finalized").filter((p) => p.attempt_id === id);
      expect(finals).toHaveLength(2);
      expect(new Set(finals.map((p) => p.question_id)).size).toBe(2);
      const completed = t.props("study_session_completed").find((p) => p.attempt_id === id)!;
      expect(completed.finish_reason).toBe("submitted");
      expect(completed.total).toBe(30);
      expect(completed.answered_count).toBe(2);
      expect(Number(completed.correct_count) + Number(completed.incorrect_answer_count)).toBe(2);
      expect(Number(completed.answered_count) + Number(completed.unanswered_count)).toBe(30);
      expect(typeof completed.passed).toBe("boolean");
      const legacy = t.props("exam_completed").find((p) => p.attempt_id === id)!;
      // Legacy `wrong` still counts unanswered questions as failures.
      expect(legacy.wrong).toBe(30 - Number(legacy.correct));
      expect(legacy.unanswered).toBe(28);
      expect(legacy.unanswered_count).toBe(28);
      expect(legacy.finish_reason).toBe("submitted");
      expect(typeof legacy.duration_seconds).toBe("number");
    }
    // First attempt is a direct load; retries come from the summary CTA.
    const entries = t.props("study_session_opened").map((p) => p.entry_point);
    expect(entries).toEqual(["direct", "summary", "summary"]);
    expect(t.props("exam_summary_cta_clicked").map((p) => p.cta)).toEqual(["retry", "retry"]);
    // Same-route retries are not navigations.
    expect(t.named("$pageview")).toHaveLength(1);
    // No share happened.
    for (const name of ["share_clicked", "share_completed", "share_cancelled", "share_failed"]) {
      expect(t.named(name)).toHaveLength(0);
    }
    // v2 contract.
    for (const p of t.props("study_session_completed")) {
      expect(p.schema_version).toBe(2);
      expect(p.environment).toBe("test");
      expect(p.display_mode).toBe("browser");
      expect(typeof p.app_version).toBe("string");
    }
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("cancelling the submit dialog does not end the attempt; a zero-answer timeout completes as timeout", async ({ page }) => {
    await page.clock.install();
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await page.getByRole("button", { name: "Entregar simulacro" }).click();
    await page.getByRole("button", { name: "Volver al simulacro" }).click();
    await expect(page.getByRole("button", { name: "Entregar simulacro" })).toBeVisible();
    await page.clock.runFor(30 * 60 * 1000 + 2000);
    await expect(page.getByRole("heading", { name: "Fallos para repasar" })).toBeVisible();
    await waitForEvents(page, t, (x) => x.named("exam_completed").length === 1);

    const [completed] = t.props("study_session_completed");
    expect(completed.finish_reason).toBe("timeout");
    expect(completed.answered_count).toBe(0);
    expect(completed.unanswered_count).toBe(30);
    expect(completed.duration_seconds).toBe(1800);
    expect(t.named("study_session_activated")).toHaveLength(0);
    expect(t.named("study_answer_finalized")).toHaveLength(0);
    expect(t.named("study_session_abandoned")).toHaveLength(0);
    expect(t.props("exam_completed")[0].finish_reason).toBe("timeout");
  });

  test("practice: immediate final outcomes, same-route retry creates a new attempt without a pageview", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/practice");
    for (let i = 0; i < 10; i += 1) {
      await page.locator("#practice-answer-A").click();
      await page.getByRole("button", { name: /Siguiente pregunta|Ver resultado/ }).click();
    }
    await expect(page.getByRole("heading", { name: "Resultado de la práctica" })).toBeVisible();
    await page.getByRole("button", { name: "Practicar otra vez" }).click();
    await expect(page.locator("#practice-answer-A")).toBeVisible();
    await waitForEvents(page, t, (x) => attemptIds(x, "practice").length === 2);

    const [first, second] = attemptIds(t, "practice");
    expect(countFor(t, "study_answer_finalized", first)).toBe(10);
    expect(countFor(t, "study_session_completed", first)).toBe(1);
    expect(countFor(t, "study_session_completed", second)).toBe(0);
    expect(countFor(t, "study_session_activated", second)).toBe(0);
    const completed = t.props("study_session_completed")[0];
    expect(completed.answered_count).toBe(10);
    expect("passed" in completed).toBe(false);
    expect(t.props("study_session_opened").map((p) => p.entry_point)).toEqual(["direct", "summary"]);
    expect(t.named("$pageview")).toHaveLength(1);
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("SEO mini-test opens when visible, activates on first answer, completes once and attributes the next study step to seo", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/test-senales");
    await waitForEvents(page, t, (x) => x.named("seo_landing_viewed").length === 1);
    const section = page.locator("#mini-test");
    await section.scrollIntoViewIfNeeded();
    await waitForEvents(page, t, (x) => attemptIds(x, "mini_test").length === 1);
    expect(t.named("study_session_activated")).toHaveLength(0);
    expect(t.named("seo_mini_test_started")).toHaveLength(0);

    let guard = 0;
    while ((await page.getByRole("heading", { name: /de \d+ correctas/ }).count()) === 0 && guard < 30) {
      guard += 1;
      await section.locator("button[id^='mini-']").first().click();
      await section.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
    }
    await waitForEvents(page, t, (x) => x.named("seo_mini_test_completed").length === 1);
    const [id] = attemptIds(t, "mini_test");
    expect(countFor(t, "study_session_activated", id)).toBe(1);
    expect(countFor(t, "study_session_completed", id)).toBe(1);
    expect(t.named("seo_mini_test_started")).toHaveLength(1);
    expect(t.props("seo_mini_test_started")[0].attempt_id).toBe(id);
    expect(t.props("study_session_opened")[0].entry_point).toBe("seo");

    await page.getByRole("link", { name: "Hacer simulacro" }).last().click();
    await waitForEvents(page, t, (x) => attemptIds(x, "exam").length === 1);
    const exam = t.props("study_session_opened").find((p) => p.study_mode === "exam")!;
    expect(exam.entry_point).toBe("seo");
    expect(t.props("seo_to_full_test_clicked")).toHaveLength(1);
    const cta = t.props("seo_cta_clicked").at(-1)!;
    expect(cta.page).toBe("/test-senales");
    expect(cta.target).toBe("/test");
  });

  test("resumen mini-test reuses the SEO mini-test contract without a topic", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/resumen-teorico-permiso-b");
    await waitForEvents(page, t, (x) => x.named("seo_landing_viewed").length === 1);
    const landing = t.props("seo_landing_viewed")[0];
    expect(landing.page_type).toBe("guide");
    expect(landing.slug).toBe("resumen-teorico-permiso-b");
    expect("topic" in landing && landing.topic !== undefined).toBe(false);

    const section = page.locator("#mini-test");
    await section.scrollIntoViewIfNeeded();
    await waitForEvents(page, t, (x) => attemptIds(x, "mini_test").length === 1);
    expect(t.named("study_session_activated")).toHaveLength(0);

    await section.locator("button[id^='mini-']").first().click();
    await waitForEvents(page, t, (x) => x.named("seo_mini_test_started").length === 1);
    const [id] = attemptIds(t, "mini_test");
    expect(countFor(t, "study_session_activated", id)).toBe(1);
    expect(t.props("study_session_opened")[0].entry_point).toBe("seo");
    const started = t.props("seo_mini_test_started")[0];
    expect(started.page_type).toBe("guide");
    expect(started.slug).toBe("resumen-teorico-permiso-b");
    expect(started.attempt_id).toBe(id);
    expect(t.props("study_answer_finalized")[0].topic).toBeTruthy();

    let guard = 0;
    while ((await page.getByRole("heading", { name: /de \d+ correctas/ }).count()) === 0 && guard < 30) {
      guard += 1;
      if ((await section.getByRole("button", { name: /Siguiente|Ver resultado/ }).count()) === 0) {
        await section.locator("button[id^='mini-']").first().click();
      }
      await section.getByRole("button", { name: /Siguiente|Ver resultado/ }).click();
    }
    await waitForEvents(page, t, (x) => x.named("seo_mini_test_completed").length === 1);
    expect(t.props("seo_mini_test_completed")[0].total).toBe(t.props("study_session_opened")[0].total);
    expect(countFor(t, "study_session_completed", id)).toBe(1);
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("por libre guide reports its landing as a guide and attributes the practice CTA to seo", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/examen-teorico-por-libre");
    await waitForEvents(page, t, (x) => x.named("seo_landing_viewed").length === 1);
    const landing = t.props("seo_landing_viewed")[0];
    expect(landing.page_type).toBe("guide");
    expect(landing.slug).toBe("examen-teorico-por-libre");
    expect(landing.topic).toBeUndefined();

    await page.getByRole("link", { name: "Hacer un simulacro gratis" }).first().click();
    await waitForEvents(page, t, (x) => attemptIds(x, "exam").length === 1);
    const exam = t.props("study_session_opened").find((p) => p.study_mode === "exam")!;
    expect(exam.entry_point).toBe("seo");
    const cta = t.props("seo_cta_clicked").at(-1)!;
    expect(cta.page).toBe("/examen-teorico-por-libre");
    expect(cta.target).toBe("/test");
    expect(forbiddenFindings(t)).toEqual([]);
  });
});

test.describe("sharing and referrals", () => {
  async function finishExamQuickly(page: Page) {
    await answerExamQuestion(page, "A");
    await submitExam(page);
  }

  test("clipboard success, cancellation and failure each produce one terminal event", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __shareMode: string; __copied: string[] };
      w.__shareMode = "abort";
      w.__copied = [];
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async () => {
          if (w.__shareMode === "abort") throw new DOMException("cancel", "AbortError");
          if (w.__shareMode === "fail") throw new DOMException("nope", "NotAllowedError");
        },
      });
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            if (w.__shareMode === "fail") throw new Error("denied");
            w.__copied.push(text);
          },
        },
      });
    });
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await finishExamQuickly(page);
    const share = page.getByRole("button", { name: "Compartir resultado" });

    await share.click(); // native share cancelled
    await page.evaluate(() => ((window as unknown as { __shareMode: string }).__shareMode = "fail"));
    await share.click(); // native share fails, clipboard fallback fails
    await page.evaluate(() => ((window as unknown as { __shareMode: string }).__shareMode = "ok"));
    await page.waitForTimeout(2600);
    await share.click(); // native share resolves
    await waitForEvents(page, t, (x) => x.named("share_completed").length === 1);

    const clicks = t.props("share_clicked");
    expect(clicks).toHaveLength(3);
    expect(new Set(clicks.map((p) => p.share_attempt_id)).size).toBe(3);
    const terminal = ["share_completed", "share_cancelled", "share_failed"].flatMap((name) =>
      t.props(name).map((p) => ({ name, id: p.share_attempt_id, p })),
    );
    expect(terminal).toHaveLength(3);
    expect(new Set(terminal.map((x) => x.id)).size).toBe(3);
    expect(t.props("share_cancelled")[0].method).toBe("native_share");
    expect(t.props("share_failed")[0].failure_category).toBe("native_share_failed");
    expect(t.props("share_completed")[0].method).toBe("native_share");
    expect(t.props("share_completed")[0].attempt_id).toBe(attemptIds(t, "exam")[0]);
    expect(t.props("exam_summary_cta_clicked").filter((p) => p.cta === "share")).toHaveLength(3);
    expect(t.named("share_copied")).toHaveLength(0);
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("challenge links stay compatible and correlate origin and recipient by referral id without the token", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __copied: string[] };
      w.__copied = [];
      Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (text: string) => void w.__copied.push(text) },
      });
    });
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await finishExamQuickly(page);
    await waitForEvents(page, t, (x) => x.named("challenge_available").length === 1);
    await page.getByRole("button", { name: "Compartir resultado" }).click();
    await waitForEvents(page, t, (x) => x.named("share_completed").length === 1);

    const copied = await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied[0]);
    const link = copied.match(/https?:\/\/\S+\/reto\/(\S+)/);
    expect(link, "share text contains a challenge link").not.toBeNull();
    const token = link![1];
    const origin = t.props("challenge_available")[0];
    expect(origin.referral_id).toMatch(/^[0-9a-f]{32}$/);
    expect(t.props("share_completed")[0].method).toBe("copy");
    expect(t.props("share_completed")[0].referral_id).toBe(origin.referral_id);

    await page.goto(`/reto/${token}`);
    await waitForEvents(page, t, (x) => x.named("challenge_landing_viewed").length === 1);
    expect(t.props("challenge_landing_viewed")[0].referral_id).toBe(origin.referral_id);
    await page.getByRole("button", { name: "Hacer el reto" }).click();
    await waitForEvents(page, t, (x) => attemptIds(x, "challenge").length === 1 && x.named("challenge_test_started").length === 1);
    const [challengeAttempt] = attemptIds(t, "challenge");
    const opened = t.props("study_session_opened").find((p) => p.attempt_id === challengeAttempt)!;
    expect(opened.referral_id).toBe(origin.referral_id);
    expect(opened.entry_point).toBe("referral");
    expect(t.props("challenge_test_started")[0].referral_id).toBe(origin.referral_id);

    await answerExamQuestion(page, "B");
    await submitExam(page);
    await waitForEvents(page, t, (x) => x.named("challenge_test_completed").length === 1);
    const completed = t.props("challenge_test_completed")[0];
    expect(completed.referral_id).toBe(origin.referral_id);
    expect(completed.attempt_id).toBe(challengeAttempt);
    expect(completed.answered_count).toBe(1);
    expect(completed.finish_reason).toBe("submitted");
    // Challenge selections are distinguishable from ordinary exams.
    const challengeSelections = t.props("exam_answered").filter((p) => p.attempt_id === challengeAttempt);
    expect(challengeSelections.every((p) => p.study_mode === "challenge")).toBe(true);
    // A completed challenge does not count as an ordinary exam completion.
    expect(t.props("exam_completed").filter((p) => p.attempt_id === challengeAttempt)).toHaveLength(0);

    const pathnames = t.events.filter((e) => String(e.properties.$pathname).startsWith("/reto")).map((e) => e.properties.$pathname);
    expect(new Set(pathnames)).toEqual(new Set(["/reto/:id"]));
    expect(forbiddenFindings(t, [token, token.slice(0, 24)])).toEqual([]);
  });
});

/** Simulates Chromium's `beforeinstallprompt` once the app has hydrated. */
async function dispatchInstallPrompt(page: Page, outcome: "accepted" | "dismissed") {
  await page.evaluate((choice) => {
    const event = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: string }>;
    };
    event.prompt = async () => {};
    event.userChoice = Promise.resolve({ outcome: choice });
    window.dispatchEvent(event);
  }, outcome);
}

test.describe("pwa", () => {
  test("prompt acceptance is not an install; appinstalled confirms once", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cero-fallos:exam-completed", "1");
    });
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await submitExam(page);
    await dispatchInstallPrompt(page, "accepted");
    await page.getByRole("button", { name: "Instalar" }).click();
    await waitForEvents(page, t, (x) => x.named("pwa_install_prompt_accepted").length === 1);
    await page.waitForTimeout(3500);
    expect(t.named("pwa_install_confirmed")).toHaveLength(0);
    expect(t.named("pwa_install_prompt_shown")).toHaveLength(1);
    expect(t.named("pwa_install_cta_clicked")).toHaveLength(1);
    for (const legacy of ["pwa_installed", "pwa_install_completed", "pwa_install_prompt_available", "pwa_install_prompt_clicked"]) {
      expect(t.named(legacy)).toHaveLength(0);
    }

    await page.evaluate(() => {
      window.dispatchEvent(new Event("appinstalled"));
      window.dispatchEvent(new Event("appinstalled"));
    });
    await waitForEvents(page, t, (x) => x.named("pwa_install_confirmed").length === 1);
    await page.waitForTimeout(3500);
    expect(t.named("pwa_install_confirmed")).toHaveLength(1);
  });

  test("browser dismissal and in-app dismissal are distinguished", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("cero-fallos:exam-completed", "1");
    });
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await submitExam(page);
    await dispatchInstallPrompt(page, "dismissed");
    await page.getByRole("button", { name: "Instalar" }).click();
    await waitForEvents(page, t, (x) => x.named("pwa_install_prompt_dismissed").length === 1);
    expect(t.props("pwa_install_prompt_dismissed")[0].dismissal_type).toBe("browser");
    expect(t.named("pwa_install_prompt_accepted")).toHaveLength(0);
  });

  test("iOS instructions are separate from installs and dismissals; unsupported browsers show nothing", async ({ browser }) => {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
    });
    const page = await context.newPage();
    await page.addInitScript(() => localStorage.setItem("cero-fallos:exam-completed", "1"));
    const t = await interceptAnalytics(page);
    await page.goto("/test");
    await submitExam(page);
    await page.getByRole("button", { name: "Entendido" }).click();
    await waitForEvents(page, t, (x) => x.named("pwa_install_cta_clicked").length === 1);
    expect(t.props("pwa_install_instructions_viewed")).toHaveLength(1);
    expect(t.props("pwa_install_instructions_viewed")[0].platform).toBe("ios");
    expect(t.named("pwa_install_prompt_dismissed")).toHaveLength(0);
    expect(t.named("pwa_install_confirmed")).toHaveLength(0);
    expect(t.named("pwa_install_prompt_accepted")).toHaveLength(0);
    await context.close();

    // Desktop Chromium without beforeinstallprompt: no prompt, no events.
    const plain = await browser.newPage();
    const t2 = await interceptAnalytics(plain);
    await plain.addInitScript(() => localStorage.setItem("cero-fallos:exam-completed", "1"));
    await plain.goto("/test");
    await submitExam(plain);
    await plain.waitForTimeout(3500);
    expect(t2.named("pwa_install_prompt_shown")).toHaveLength(0);
    await plain.close();
  });
});

test.describe("acquisition and tools", () => {
  test("home CTA, study mode and topic choices carry the entry point into the attempt", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/");
    await page.getByRole("link", { name: "Empezar simulacro" }).first().click();
    await waitForEvents(page, t, (x) => attemptIds(x, "exam").length === 1);
    expect(t.props("home_cta_clicked")[0]).toMatchObject({ section: "hero", target: "/test" });
    expect(t.props("study_session_opened")[0].entry_point).toBe("home");

    await page.goto("/");
    await page.getByRole("link", { name: /Práctica rápida/ }).first().click();
    await waitForEvents(page, t, (x) => attemptIds(x, "practice").length === 1);
    expect(t.props("study_mode_selected")[0]).toMatchObject({ study_mode: "practice", entry_point: "home" });
    expect(t.props("study_session_opened").find((p) => p.study_mode === "practice")!.entry_point).toBe("home");

    await page.goto("/temas");
    await page.locator("a[href^='/temas/']").first().click();
    await waitForEvents(page, t, (x) => attemptIds(x, "topic").length === 1);
    expect(t.props("topic_selected")[0].entry_point).toBe("navigation");
    const topicOpen = t.props("study_session_opened").find((p) => p.study_mode === "topic")!;
    expect(topicOpen.entry_point).toBe("navigation");
    expect(topicOpen.topic).toBe(t.props("topic_selected")[0].topic);
  });

  test("navigation clicks record public destinations only", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/");
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Mi carnet" }).click();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await waitForEvents(page, t, (x) => x.named("navigation_clicked").length >= 1, 15_000);
    // Longer than the SDK's 3 s batch interval, so a wrongly tracked click would have arrived.
    await page.waitForTimeout(4000);
    await t.sync();
    expect(t.props("navigation_clicked")).toEqual([
      expect.objectContaining({ source: "header", placement: "primary", target: "/temas" }),
    ]);
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("trailer calculator: no completion for invalid input, one per attempt for a settled valid result, no input values sent", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/que-se-puede-conducir-con-el-permiso-b");
    const car = page.locator("#mma-coche");
    const trailer = page.locator("#mma-remolque");
    await car.fill("abc");
    await waitForEvents(page, t, (x) => x.named("tool_started").length === 1, 15_000);
    // Settle time (1.5 s) plus the batch interval (3 s).
    await page.waitForTimeout(5000);
    await t.sync();
    expect(t.named("tool_started")).toHaveLength(1);
    expect(t.named("tool_completed")).toHaveLength(0);
    await car.fill("1987");
    await trailer.pressSequentially("743", { delay: 50 });
    await waitForEvents(page, t, (x) => x.named("tool_completed").length === 1, 15_000);
    await trailer.fill("741");
    await page.waitForTimeout(5000);
    await t.sync();
    expect(t.named("tool_completed")).toHaveLength(1);
    const started = t.props("tool_started")[0];
    const completed = t.props("tool_completed")[0];
    expect(started.tool_id).toBe("trailer_eligibility");
    expect(completed.tool_attempt_id).toBe(started.tool_attempt_id);
    expect(typeof completed.duration_seconds).toBe("number");
    for (const p of [...t.props("tool_started"), ...t.props("tool_completed")]) {
      const custom = Object.entries(p).filter(([k]) => !k.startsWith("$") && !["token", "distinct_id"].includes(k));
      expect(custom.some(([, v]) => ["1987", "743", "741", 1987, 743, 741].includes(v as never))).toBe(false);
      expect(Object.keys(p).filter((k) => /mma|kg|weight|peso/i.test(k))).toEqual([]);
    }
  });
});

test.describe("privacy boundary", () => {
  test("direct private loads send nothing; public/private SPA transitions never carry private context", async ({ page }) => {
    const t = await interceptAnalytics(page);
    for (const path of ["/acceder", "/mi-carnet", "/cuenta"]) {
      await page.goto(path);
      await page.waitForTimeout(800);
    }
    await t.sync();
    expect(t.analyticsRequests).toEqual([]);

    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    await answerExamQuestion(page, "A");
    // Client-side navigation to a private route and back to public ones.
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Mi carnet" }).click();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await page.waitForTimeout(1500);
    const beforeReturn = t.events.length;
    await page.goBack();
    await expect(page).toHaveURL(/\/test$/);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await waitForEvents(page, t, (x) => x.named("$pageview").length >= 3);
    expect(t.events.length).toBeGreaterThan(beforeReturn);

    for (const event of t.events) {
      const props = event.properties;
      expect(String(props.$pathname ?? "")).not.toMatch(/acceder|cuenta|mi-carnet/);
      expect(Object.keys(props).some((k) => k.startsWith("$prev_pageview"))).toBe(false);
      expect("title" in props).toBe(false);
      expect(event.event.startsWith("$") ? event.event : "$pageview").toBe("$pageview");
    }
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("query strings, fragments and referrers are sanitised in real payloads", async ({ page }) => {
    const t = await interceptAnalytics(page);
    await page.goto("/practice?session=12345&email=fake%40example.test&utm_source=newsletter&utm_term=free%20text&gclid=synthetic-click#frag", {
      referer: "https://www.google.com/search?q=fake+private+query",
    });
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    const pv = t.props("$pageview")[0];
    expect(pv.$current_url).toBe("http://127.0.0.1:3311/practice");
    expect(pv.schema_version).toBe(2);
    expect(pv.environment).toBe("test");
    expect(pv.title).toBeUndefined();
    expect(pv.$title).toBeUndefined();
    expect(pv.$referrer).toBe("https://www.google.com/");
    expect(pv.$referring_domain).toBe("www.google.com");
    expect(pv.utm_source).toBe("newsletter");
    expect(pv.utm_term).toBeUndefined();
    expect(pv.gclid).toBe("redacted");
    expect(forbiddenFindings(t, ["fake@example.test", "fake%40example.test", "synthetic-click", "private query", "private+query"])).toEqual([]);
  });

  test("Global Privacy Control disables capture; blocked or offline transport does not break study", async ({ browser }) => {
    const gpc = await browser.newPage();
    await gpc.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
    const t = await interceptAnalytics(gpc);
    await gpc.goto("/test");
    await answerExamQuestion(gpc, "A");
    await gpc.waitForTimeout(3500);
    expect(t.events).toHaveLength(0);
    await gpc.close();

    const blocked = await browser.newPage();
    await blocked.route(`${POSTHOG_HOST}/**`, (route) => route.abort("failed"));
    const errors: string[] = [];
    blocked.on("pageerror", (error) => errors.push(error.name));
    await blocked.goto("/test");
    await answerExamQuestion(blocked, "A");
    await submitExam(blocked);
    await expect(blocked.getByRole("link", { name: "Hacer otro simulacro" })).toBeVisible();
    expect(errors).toEqual([]);
    await blocked.close();
  });
});


test.describe("production transport", () => {
  // The SDK runs with the production configuration: request batching
  // (3 s flush), bot filtering on, retries on. Responses are delayed to
  // emulate a slow network while the user moves between public and private
  // routes.
  test("batched delivery keeps every event once, in order, with the URL it was captured on", async ({ page }) => {
    const t = await interceptAnalytics(page, { delayMs: 1500 });
    await page.goto("/practice");
    for (let i = 0; i < 3; i += 1) {
      await page.locator("#practice-answer-A").click();
      const next = page.getByRole("button", { name: /Siguiente pregunta|Ver resultado/ });
      await next.click();
    }
    await waitForEvents(page, t, (x) => x.named("practice_answered").length === 3, 20_000);
    expect(Math.max(...t.requestSizes), "events are sent in batches").toBeGreaterThan(1);
    const insertIds = t.events.map((e) => String(e.properties.$insert_id));
    expect(new Set(insertIds).size, "no duplicates").toBe(insertIds.length);
    const indexes = t.props("practice_answered").map((p) => p.index);
    expect(indexes).toEqual([...indexes].sort((a, b) => Number(a) - Number(b)));
    for (const e of t.events) expect(e.properties.$pathname).toBe("/practice");
  });

  test("events still in flight when the user opens a private route keep their public URL; nothing is captured there", async ({ page }) => {
    const t = await interceptAnalytics(page, { delayMs: 2000 });
    await page.goto("/test");
    await answerExamQuestion(page, "A");
    // Leave before the 3 s batch flush, by client-side navigation.
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Mi carnet" }).click();
    await expect(page).toHaveURL(/\/mi-carnet$/);
    await page.waitForTimeout(6000);
    // Captured on /test before the transition: delivered, with /test context.
    expect(t.named("exam_answered").length).toBe(1);
    expect(t.named("study_session_activated").length).toBe(1);
    for (const e of t.events) {
      expect(e.properties.$pathname).toBe("/test");
      expect(String(e.properties.$current_url)).toMatch(/\/test$/);
    }
    expect(t.events.some((e) => e.event === "$pageview" && e.properties.$pathname !== "/test")).toBe(false);
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("a full page load of a private route while a batch is pending sends only public context", async ({ page }) => {
    const t = await interceptAnalytics(page, { delayMs: 2000 });
    await page.goto("/test");
    await answerExamQuestion(page, "A");
    // posthog-js flushes its pending batch with sendBeacon on pagehide. Fire
    // the SDK's unload path first so delivery is observed deterministically
    // (real unload beacons are best-effort in every browser), then load the
    // private route.
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await waitForEvents(page, t, (x) => x.named("exam_answered").length === 1, 10_000);
    await page.goto("/acceder");
    await page.waitForTimeout(5000);
    await t.sync();
    expect(t.named("$pageview")).toHaveLength(1);
    for (const e of t.events) expect(e.properties.$pathname).toBe("/test");
    expect(forbiddenFindings(t)).toEqual([]);
  });

  test("starting on a private route and moving to public ones never leaks the private entry", async ({ page }) => {
    const t = await interceptAnalytics(page, { delayMs: 1000 });
    await page.goto("/acceder");
    await page.waitForTimeout(1500);
    expect(t.events).toEqual([]);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Simulacro", exact: true }).click();
    await expect(page).toHaveURL(/\/test$/);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await waitForEvents(page, t, (x) => x.named("$pageview").length >= 2, 20_000);
    expect(t.props("$pageview").map((p) => p.$pathname)).toEqual(["/test", "/temas"]);
    for (const e of t.events) {
      for (const [key, value] of Object.entries(e.properties)) {
        expect(`${key}=${String(value)}`).not.toMatch(/acceder|cuenta|mi-carnet/);
      }
    }
    expect(forbiddenFindings(t)).toEqual([]);
  });
});

test.describe("server-side opt-ins", () => {
  // The PostHog project had web vitals, performance, recording, console logs,
  // heatmaps and autocapture opted in server-side. The local collector answers
  // any config/flags request with all of them switched on. The client must not
  // fetch that config, load extension scripts, or emit any of those events.
  test("remote opt-ins cannot switch on web vitals, performance, recording, heatmaps or autocapture", async ({ page }) => {
    const t = await interceptAnalytics(page);
    const pageRequests: string[] = [];
    page.on("request", (request) => pageRequests.push(request.url()));
    await page.goto("/test");
    await waitForEvents(page, t, (x) => x.named("$pageview").length === 1);
    await answerExamQuestion(page, "A");
    await page.mouse.click(5, 5);
    await page.mouse.click(5, 5);
    await page.mouse.click(5, 5);
    await page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Temas" }).click();
    await expect(page).toHaveURL(/\/temas$/);
    // web-vitals reports LCP/CLS/INP when the page is hidden.
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(new Event("pagehide"));
    });
    await page.waitForTimeout(4000);
    await t.sync();

    const collectorPaths = t.raw.map((r) => new URL(r.url, POSTHOG_HOST).pathname);
    expect(collectorPaths.length).toBeGreaterThan(0);
    for (const path of collectorPaths) {
      expect(path, "only event ingestion reaches the collector").toMatch(/^\/(?:e|i\/v0\/e|batch)\/?$/);
    }
    // No SDK extension script (recorder, web-vitals, surveys, toolbar) is
    // fetched from anywhere, and nothing but the app and the collector is contacted.
    expect(pageRequests.filter((u) => /posthog-recorder|recorder\.js|web-vitals|surveys|toolbar|\/array\//.test(u))).toEqual([]);
    expect(pageRequests.filter((u) => !u.startsWith("http://127.0.0.1:3311/") && !u.startsWith(`${POSTHOG_HOST}/`) && !u.startsWith("data:"))).toEqual([]);
    const forbidden = new Set([
      "$web_vitals",
      "$performance_event",
      "$snapshot",
      "$autocapture",
      "$rageclick",
      "$dead_click",
      "$heatmap",
      "$exception",
      "$pageleave",
    ]);
    expect(t.events.filter((e) => forbidden.has(e.event)).map((e) => e.event)).toEqual([]);
    for (const e of t.events) {
      expect(Object.keys(e.properties).filter((k) => /web_vitals|\$heatmap|\$session_recording|\$console/.test(k))).toEqual([]);
    }
  });
});
