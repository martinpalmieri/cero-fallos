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
const { selectSummaryMiniTestQuestions } = await import("../lib/seo/selectStudyQuestions.ts");
const { formatReviewDate } = await import("../lib/seo/reviewDate.ts");
const { default: sitemap } = await import("../app/sitemap.ts");

const SLUG = "resumen-teorico-permiso-b";
const config = getSeoPageConfig(SLUG);
const questions = selectSummaryMiniTestQuestions(getPublishedQuestions(), config.summarySections);
const html = renderToStaticMarkup(createElement(SeoLandingPage, { config, miniTestQuestions: questions }));

test("resumen keeps its URL, H1 and canonical", () => {
  assert.equal(config.h1, "Resumen teórico permiso B");
  assert.equal(buildSeoPageMetadata(config).alternates.canonical, `/${SLUG}`);
  const h1s = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)].map(([, text]) => text);
  assert.deepEqual(h1s, ["Resumen teórico permiso B"]);
});

test("every block has a public editorial pick from its own topic, with a direct source URL and article", () => {
  const published = new Map(getPublishedQuestions().map((question) => [question.id, question]));
  for (const section of config.summarySections) {
    const pick = published.get(section.miniTestQuestionId);
    assert.ok(pick, `${section.title}: ${section.miniTestQuestionId} is public`);
    assert.equal(pick.topic, section.topicId, `${section.title}: pick is from its own topic`);
    assert.ok(pick.explanation.trim(), `${pick.id} has an explanation`);
    assert.match(pick.source?.url ?? "", /^https:\/\/(www\.)?(boe|dgt)\.es\//, `${pick.id} links an official source`);
    assert.ok(pick.source?.article?.trim(), `${pick.id} names the article or section`);
  }
  assert.deepEqual(
    questions.map((question) => question.id),
    config.summarySections.map((section) => section.miniTestQuestionId),
  );
});

test("copy does not hardcode the mini-test question count", () => {
  const copy = [config.heroSubcopy, config.miniTest.intro, config.miniTest.heading, ...config.practiceBullets].join(" ");
  assert.doesNotMatch(copy, /\b\d+\s+preguntas\b/);
});

test("the mini-test is server-rendered with its first question", () => {
  assert.match(html, /id="mini-test"/);
  assert.match(html, /Comprueba lo que has repasado/);
  assert.ok(html.includes(`Pregunta 1 de ${questions.length}`));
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
