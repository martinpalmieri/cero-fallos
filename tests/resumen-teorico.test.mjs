import assert from "node:assert/strict";
import test from "node:test";

const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { SeoLandingPage } = await import("../components/SeoLandingPage.tsx");
const { buildSeoPageMetadata, getSeoPageConfig, getAllSeoPageConfigs, RESUMEN_REVIEWED_AT } = await import(
  "../lib/seo/permisoBPages.ts"
);
const { getStudyPageSlugs } = await import("../lib/seo/studyPages.ts");
const { getPublishedQuestions } = await import("../lib/questions/loadQuestions.ts");
const { selectQuestionsByIds } = await import("../lib/seo/selectStudyQuestions.ts");
const { formatReviewDate } = await import("../lib/seo/reviewDate.ts");
const { default: sitemap } = await import("../app/sitemap.ts");

const SLUG = "resumen-teorico-permiso-b";
const config = getSeoPageConfig(SLUG);
const questions = selectQuestionsByIds(getPublishedQuestions(), config.miniTest.questionIds);
const html = renderToStaticMarkup(createElement(SeoLandingPage, { config, miniTestQuestions: questions }));

test("resumen keeps its URL, H1 and canonical", () => {
  assert.equal(config.h1, "Resumen teórico permiso B");
  assert.equal(buildSeoPageMetadata(config).alternates.canonical, `/${SLUG}`);
  const h1s = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(([, text]) => text);
  assert.deepEqual(h1s, ["Resumen teórico permiso B"]);
});

test("every editorial mini-test pick is public, one per summary block", () => {
  assert.equal(questions.length, config.miniTest.questionIds.length);
  assert.deepEqual(
    questions.map((question) => question.topic),
    config.summarySections.map((section) => section.topicId),
  );
  for (const question of questions) {
    assert.ok(question.explanation.trim(), `${question.id} has an explanation`);
    assert.ok(question.source?.title, `${question.id} names its source`);
  }
});

test("the mini-test is server-rendered with its first question", () => {
  assert.match(html, /id="mini-test"/);
  assert.match(html, /Comprueba lo que has repasado/);
  assert.match(html, /Pregunta 1 de 8/);
  assert.ok(html.includes(questions[0].question), "first question text is in the HTML");
  assert.match(html, /Sin registro/);
});

test("the page shows a real review date and links its official sources", () => {
  assert.match(RESUMEN_REVIEWED_AT, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(html.includes(`<time dateTime="${RESUMEN_REVIEWED_AT}">${formatReviewDate(RESUMEN_REVIEWED_AT)}</time>`));
  const faq = config.faqs.find((item) => item.question.includes("actualizado"));
  assert.ok(faq.answer.includes(formatReviewDate(RESUMEN_REVIEWED_AT)));
  assert.ok(config.officialSources.length >= 3);
  for (const source of config.officialSources) {
    assert.match(source.href, /^https:\/\/www\.(boe|dgt)\.es\//);
    assert.ok(html.includes(`href="${source.href}"`), `${source.href} is linked`);
  }
});

test("summary blocks link to study pages that exist", () => {
  const studySlugs = new Set(getStudyPageSlugs());
  const links = config.summarySections.flatMap((section) => section.studyLinks ?? []);
  assert.ok(links.length >= 6);
  for (const link of links) {
    assert.ok(studySlugs.has(link.href.slice(1)), `${link.href} is a study page`);
    assert.ok(html.includes(`href="${link.href}"`), `${link.href} is rendered`);
  }
});

test("pages without a mini-test render no mini-test", () => {
  for (const other of getAllSeoPageConfigs()) {
    if (other.miniTest) continue;
    const markup = renderToStaticMarkup(createElement(SeoLandingPage, { config: other }));
    assert.doesNotMatch(markup, /id="mini-test"/, other.slug);
  }
});

test("the sitemap reports the resumen review date as its lastmod", () => {
  const entry = sitemap().find((item) => item.url.endsWith(`/${SLUG}`));
  assert.equal(entry.lastModified.toISOString(), `${RESUMEN_REVIEWED_AT}T00:00:00.000Z`);
});
