import assert from "node:assert/strict";
import test from "node:test";

const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { SeoLandingPage } = await import("../components/SeoLandingPage.tsx");
const { buildSeoPageMetadata, getSeoPageConfig, POR_LIBRE_REVIEWED_AT, DGT_TASA_2_1_EUR } = await import(
  "../lib/seo/permisoBPages.ts"
);
const { getSeoRelatedLinks } = await import("../lib/seo/internalLinks.ts");
const { formatReviewDate } = await import("../lib/seo/reviewDate.ts");
const { default: sitemap } = await import("../app/sitemap.ts");

const SLUG = "examen-teorico-por-libre";
const config = getSeoPageConfig(SLUG);
const html = renderToStaticMarkup(createElement(SeoLandingPage, { config }));
const text = html.replace(/<[^>]+>/g, " ");

test("the guide is served at /examen-teorico-por-libre with one H1 and its own canonical", () => {
  assert.ok(config);
  assert.equal(buildSeoPageMetadata(config).alternates.canonical, `/${SLUG}`);
  const h1s = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
  assert.equal(h1s.length, 1);
  assert.equal(config.analyticsPageType, "guide");
});

test("the guide shows a review date, the confirmed tasa and official sources", () => {
  assert.ok(html.includes(`<time dateTime="${POR_LIBRE_REVIEWED_AT}">${formatReviewDate(POR_LIBRE_REVIEWED_AT)}</time>`));
  assert.equal(DGT_TASA_2_1_EUR, "94,05");
  assert.ok(text.includes(`${DGT_TASA_2_1_EUR} €`));
  const hrefs = config.officialSources.map((source) => source.href);
  const required = [
    "https://sede.dgt.gob.es/es/permisos-de-conducir/obtencion-y-gestion-de-permisos/solicitud-de-prueba-de-aptitud-de-examen/",
    "https://sede.dgt.gob.es/es/asistentes/asistente-tasas/",
    "https://www.boe.es/buscar/act.php?id=BOE-A-2009-9481",
  ];
  for (const url of required) {
    assert.ok(hrefs.some((href) => href === url), `${url} is cited`);
  }
  for (const href of hrefs) {
    assert.match(href, /^https:\/\/(www\.dgt\.es|sede\.dgt\.gob\.es|www\.boe\.es)\//);
    assert.ok(html.includes(`href="${href}"`), `${href} is linked`);
  }
});

test("the guide separates the theory exam from practical training and does not present videos as established", () => {
  assert.match(text, /teórico y el práctico no son lo mismo/);
  assert.match(text, /escuelas de conductores autorizadas/);
  const videoSentences = text.split(/(?<=\.)\s/).filter((sentence) => /vídeo/i.test(sentence));
  assert.ok(videoSentences.length > 0);
  for (const sentence of videoSentences) {
    assert.doesNotMatch(sentence, /\b(incluye|tiene|obligatori[oa]s?)\b/i, sentence);
  }
});

test("the guide leads into free practice and connects with related pages", () => {
  assert.equal(config.primaryCta.href, "/test");
  assert.equal(config.secondaryCta.href, "/temas");
  assert.equal(config.inContextCta.href, "/resumen-teorico-permiso-b");
  assert.ok(html.includes('href="/resumen-teorico-permiso-b"'));
  assert.ok(getSeoRelatedLinks("resumen-teorico-permiso-b").links.some((link) => link.href === `/${SLUG}`));
  assert.ok(getSeoRelatedLinks("examen-teorico-permiso-b").links.some((link) => link.href === `/${SLUG}`));
});

test("the steps render as an ordered list", () => {
  assert.match(html, /<ol>\s*<li>Pide el informe de aptitud psicofísica/);
});

test("the sitemap lists the guide with its review date", () => {
  const entry = sitemap().find((item) => item.url.endsWith(`/${SLUG}`));
  assert.equal(entry.lastModified.toISOString(), `${POR_LIBRE_REVIEWED_AT}T00:00:00.000Z`);
});
