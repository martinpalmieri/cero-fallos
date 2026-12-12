import assert from "node:assert/strict";
import test from "node:test";

const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { SeoLandingPage } = await import("../components/SeoLandingPage.tsx");
const { buildSeoPageMetadata, getSeoPageConfig, POR_LIBRE_REVIEWED_AT, DGT_TASA_2_1_EUR, DGT_TASA_4_1_EUR } = await import(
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
  const videoParagraphs = config.bodySections
    .flatMap((section) => section.paragraphs ?? [])
    .filter((paragraph) => /vídeo/i.test(paragraph));
  assert.equal(videoParagraphs.length, 1);
  const [video] = videoParagraphs;
  assert.match(video, /permite/);
  assert.match(video, /anunció/);
  assert.match(video, /No hemos encontrado confirmación oficial/);
  assert.doesNotMatch(video, /\b(es obligatori[oa]|ya incluye|en todos los centros se)\b/i);
});

test("the guide leads into free practice and connects with related pages", () => {
  assert.equal(config.primaryCta.href, "/test");
  assert.equal(config.secondaryCta.href, "/temas");
  assert.equal(config.inContextCta.href, "/resumen-teorico-permiso-b");
  assert.ok(html.includes('href="/resumen-teorico-permiso-b"'));
  assert.ok(getSeoRelatedLinks("resumen-teorico-permiso-b").links.some((link) => link.href === `/${SLUG}`));
  assert.ok(getSeoRelatedLinks("examen-teorico-permiso-b").links.some((link) => link.href === `/${SLUG}`));
});

test("residency follows RGCond art. 7: normal residence, six months only for study stays", () => {
  const residency = config.bodySections
    .flatMap((section) => section.bullets ?? [])
    .find((bullet) => /residencia/i.test(bullet));
  assert.match(residency, /residencia normal en España/);
  assert.match(residency, /por estudios[^.]*seis meses/);
  assert.doesNotMatch(text, /fuera de la Unión Europea[^.]*seis meses/);
});

test("the guide explains the move from modalidad libre to an autoescuela", () => {
  const section = config.bodySections.find((item) => /traslado de expediente/i.test(item.heading));
  assert.ok(section);
  const body = section.paragraphs.join(" ");
  assert.equal(DGT_TASA_4_1_EUR, "8,67");
  assert.ok(body.includes(`${DGT_TASA_4_1_EUR} €`));
  assert.match(body, /misma provincia/);
  assert.match(body, /convocatorias que te queden/);
  assert.match(body, /informe médico/);
  assert.match(body, /no haya caducado/);
  assert.match(body, /agotado las dos convocatorias/);
  assert.ok(html.includes(`href="${section.officialLink.href}"`));
});

test("wording corrections: shared attempts, apto date, general computer rule, verification date, fees may change", () => {
  assert.match(text, /una el teórico y otra el práctico/);
  assert.match(text, /día siguiente a aquel en que te declaran apto/);
  assert.doesNotMatch(text, /día siguiente al examen/);
  assert.match(text, /con carácter general, se hace por ordenador/);
  assert.match(text, /Comprobamos el contenido por última vez el/);
  assert.doesNotMatch(text, /publicado en el BOE el/);
  assert.match(text, /pueden cambiar/);
  assert.doesNotMatch(text, /se actualizan cada año/);
});

test("the application steps link the official procedure and the video paragraph cites the DGT announcement", () => {
  const steps = config.bodySections.find((section) => section.ordered);
  assert.equal(
    steps.officialLink.href,
    "https://sede.dgt.gob.es/es/permisos-de-conducir/obtencion-y-gestion-de-permisos/solicitud-de-prueba-de-aptitud-de-examen/",
  );
  const exam = config.bodySections.find((section) => (section.paragraphs ?? []).some((p) => /vídeo/.test(p)));
  assert.equal(
    exam.officialLink.href,
    "https://www.dgt.es/comunicacion/noticias/20251020-examen-teorico-la-importancia-de-conocer-el-riesgo/",
  );
  assert.ok(html.includes(`href="${steps.officialLink.href}"`));
  assert.ok(html.includes(`href="${exam.officialLink.href}"`));
});

test("the steps render as an ordered list", () => {
  assert.match(html, /<ol>\s*<li>Pide el informe de aptitud psicofísica/);
});

test("the sitemap lists the guide with its review date", () => {
  const entry = sitemap().find((item) => item.url.endsWith(`/${SLUG}`));
  assert.equal(entry.lastModified.toISOString(), `${POR_LIBRE_REVIEWED_AT}T00:00:00.000Z`);
});
