import assert from "node:assert/strict";
import { test } from "node:test";

const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { ForeignLicenceGuide } = await import("../components/foreign-licence/ForeignLicenceGuide.tsx");
const { formatFact, formatGuideDate, EXCHANGE_STATUS } = await import("../lib/foreign-licences/facts.ts");
const { allEditions, editionPlainText, editionSources, hreflangAlternates, requireEdition } = await import(
  "../lib/foreign-licences/registry.ts"
);
const { allGuideRoutes, GUIDE_ROUTES, guideBySlug, guideLocales, guideSlugs } = await import(
  "../lib/foreign-licences/routes.ts"
);
const { SOURCES, sourceLabel } = await import("../lib/foreign-licences/sources.ts");
const { buildGuideMetadata } = await import("../lib/foreign-licences/metadata.ts");
const { GUIDE_IDS } = await import("../lib/foreign-licences/types.ts");

const render = (guide, locale) => renderToStaticMarkup(createElement(ForeignLicenceGuide, { guide, locale }));

test("external guide links announce a new tab in the reader's language and internal links stay in place", () => {
  const notices = {
    es: "se abre en una pestaña nueva",
    en: "opens in a new tab",
    uk: "відкривається в новій вкладці",
    ar: "يفتح في علامة تبويب جديدة",
  };
  for (const { guide, locale } of allEditions()) {
    const links = [...render(guide, locale).matchAll(/<a\b([^>]*)>(.*?)<\/a>/gs)];
    const external = links.filter(([, attrs]) => /href="https?:\/\//.test(attrs));
    assert.ok(external.length > 0, `${guide}/${locale} has external sources`);
    for (const [, attrs, content] of external) {
      assert.match(attrs, /target="_blank"/);
      assert.match(attrs, /rel="noopener noreferrer"/);
      assert.ok(content.includes(notices[locale]), `${guide}/${locale} has a localised notice`);
    }
    for (const [, attrs] of links.filter(([, attrs]) => /href="(?:\/|#)/.test(attrs))) {
      assert.doesNotMatch(attrs, /target=/);
    }
  }
});

test("route manifest has 42 unique pages: ES and EN for all, UK and AR only where specified", () => {
  const routes = allGuideRoutes();
  assert.equal(routes.length, 42);
  assert.equal(new Set(routes.map((r) => r.path)).size, 42);
  for (const id of GUIDE_IDS) {
    assert.ok(GUIDE_ROUTES[id].es.startsWith("/carnet-extranjero"));
    assert.ok(GUIDE_ROUTES[id].en.startsWith("/en/foreign-driving-licence"));
  }
  assert.deepEqual(routes.filter((r) => r.locale === "uk").map((r) => r.guide), [
    "ukraine",
    "exchange-appointment",
    "ukraine-verification",
    "provisional-licence",
    "exchange-status",
  ]);
  assert.deepEqual(routes.filter((r) => r.locale === "ar").map((r) => r.guide), ["morocco"]);
  for (const route of routes) assert.match(route.path, /^\/[a-z0-9/-]+$/, "ASCII lowercase paths only");
});

test("slugs round-trip and unknown slugs are not guides", () => {
  for (const locale of ["es", "en"]) {
    for (const slug of guideSlugs(locale)) assert.ok(guideBySlug(locale, slug));
    assert.equal(guideBySlug(locale, "estados-unidos"), undefined);
    assert.equal(guideBySlug(locale, "united-states"), undefined);
  }
});

test("hreflang is reciprocal, includes self and points x-default to Spanish", () => {
  for (const id of GUIDE_IDS) {
    const languages = hreflangAlternates(id);
    assert.equal(languages["x-default"], GUIDE_ROUTES[id].es);
    assert.deepEqual(Object.keys(languages).filter((k) => k !== "x-default").sort(), [...guideLocales(id)].sort());
    for (const locale of guideLocales(id)) {
      const metadata = buildGuideMetadata(id, locale);
      assert.equal(metadata.alternates.canonical, GUIDE_ROUTES[id][locale], "self-canonical");
      assert.deepEqual(metadata.alternates.languages, languages, "same set on every edition");
      assert.equal(metadata.robots, undefined, "no accidental noindex");
    }
  }
});

test("every edition has copy, a description and localised labels for each source it cites", () => {
  for (const edition of allEditions()) {
    assert.ok(edition.title.length > 10);
    assert.ok(edition.description.length >= 70 && edition.description.length <= 200, `${edition.guide}/${edition.locale} description length`);
    for (const id of editionSources(edition)) {
      assert.ok(SOURCES[id], `${id} is in the catalogue`);
      assert.doesNotThrow(() => sourceLabel(id, edition.locale), `${id} label in ${edition.locale}`);
    }
  }
});

test("fees and legal dates come from facts, never literals in the copy", () => {
  for (const edition of allEditions()) {
    const text = editionPlainText(edition);
    assert.doesNotMatch(text, /28[.,]87|94[.,]05/, `${edition.guide}/${edition.locale} fee literal`);
    // Years outside regulation numbers such as 2022/1280 or 818/2009.
    assert.doesNotMatch(text, /(?<![\d/])(19|20)\d\d(?![\d/])/, `${edition.guide}/${edition.locale} year literal`);
  }
});

test("formats fees and dates as the supplied copy writes them", () => {
  assert.equal(formatFact("fee.exchange", "es"), "28,87 €");
  assert.equal(formatFact("fee.exchange", "en"), "€28.87");
  assert.equal(formatFact("fee.exchange", "uk"), "28,87 євро");
  assert.equal(formatFact("fee.exchange", "ar"), "28,87 يورو");
  assert.equal(formatFact("fee.exam", "es"), "94,05 €");
  assert.equal(formatGuideDate("2028-03-04", "es"), "4 de marzo de 2028");
  assert.equal(formatGuideDate("2028-03-04", "en"), "4 March 2028");
  assert.equal(formatGuideDate("2010-10-31", "uk"), "31 жовтня 2010 року");
  assert.equal(formatGuideDate("2004-06-08", "ar"), "8 يونيو 2004");
});

test("Venezuela: suspended, no exchange CTA, no exchange fee", () => {
  assert.equal(EXCHANGE_STATUS.venezuela, "suspended");
  for (const locale of ["es", "en"]) {
    const edition = requireEdition("venezuela", locale);
    assert.equal(edition.primaryCta.kind, "practice");
    assert.notEqual(edition.secondaryCta?.kind, "official");
    assert.doesNotMatch(editionPlainText(edition), /fee\.exchange/);
    const html = render("venezuela", locale);
    assert.doesNotMatch(html, /28[.,]87/);
  }
});

test("countries with an agreement lead to the official DGT procedure", () => {
  for (const id of GUIDE_IDS.filter((g) => EXCHANGE_STATUS[g] === "agreement")) {
    for (const locale of guideLocales(id)) {
      assert.equal(requireEdition(id, locale).primaryCta?.kind, "official", `${id}/${locale}`);
    }
  }
});

test("Ukraine separates temporary protection from exchange in every language", () => {
  for (const locale of ["es", "en", "uk"]) {
    const text = editionPlainText(requireEdition("ukraine", locale));
    assert.match(text, /\{date\.ukraine\.protectionUntil\}/);
    assert.match(text, /\{date\.ukraine\.agreement\}/);
    assert.match(text, /2022\/1280/);
  }
  assert.match(render("ukraine", "es"), /4 de marzo de 2028/);
});

test("country overrides: Argentina's apostille is not imported into Peru; UK gets the check code", () => {
  assert.match(editionPlainText(requireEdition("argentina", "es")), /Apostilla de La Haya\./);
  const peru = editionPlainText(requireEdition("peru", "es"));
  assert.doesNotMatch(peru, /Certificado argentino/);
  assert.match(editionPlainText(requireEdition("united-kingdom", "en")), /check code/);
});

test("Arabic edition renders RTL on <main> with isolated Latin terms and no nested <html>", () => {
  const html = render("morocco", "ar");
  assert.match(html, /<main lang="ar" dir="rtl"/);
  assert.doesNotMatch(html, /<html/);
  assert.match(html, /<bdi>Cl@ve<\/bdi>/);
  assert.match(html, /<bdi>28,87 يورو<\/bdi>/);
  assert.match(html, /المصادر الرسمية/);
  assert.match(html, /hrefLang="es"|hreflang="es"/i);
});

test("Ukrainian edition sets lang=uk and links to ES and EN equivalents, not a homepage", () => {
  const html = render("ukraine", "uk");
  assert.match(html, /<main lang="uk" dir="ltr"/);
  assert.match(html, new RegExp(`href="${GUIDE_ROUTES.ukraine.es}"`));
  assert.match(html, new RegExp(`href="${GUIDE_ROUTES.ukraine.en}"`));
});

test("rendered pages never show internal source ids and always show sources and review date", () => {
  for (const edition of allEditions()) {
    const html = render(edition.guide, edition.locale);
    for (const id of Object.keys(SOURCES)) {
      assert.ok(!html.includes(`>${id}<`) && !html.includes(`[${id}`), `${id} leaked on ${edition.guide}/${edition.locale}`);
    }
    assert.match(html, /id="fuentes"/);
    assert.match(html, /<time dateTime="2026-12-11">|<time datetime="2026-12-11">/i);
    assert.equal((html.match(/<h1/g) ?? []).length, 1, "one H1");
  }
});

test("category B scope, hub labels and Arabic Open Graph locale", async () => {
  const { HUB_STATUS_LABELS } = await import("../lib/foreign-licences/ui.ts");
  assert.equal(HUB_STATUS_LABELS.es.agreement, "Permiso B: canje sin examen");
  assert.equal(HUB_STATUS_LABELS.en.agreement, "Category B: exchange without a test");
  assert.equal(buildGuideMetadata("morocco", "ar").openGraph.locale, "ar_MA");
  for (const locale of ["es", "en"]) {
    assert.doesNotMatch(editionPlainText(requireEdition("exchange", locale)), /\bmoto|motorcycle/i);
  }
  assert.doesNotMatch(requireEdition("argentina", "en").description, /seniority/);
});
