import assert from "node:assert/strict";
import { test } from "node:test";

/*
 * Wave 2 (practical guides): route manifest, alternates, facts, tools and
 * the analytics allowlists they rely on. All values are synthetic.
 */
const { renderToStaticMarkup } = await import("react-dom/server");
const { createElement } = await import("react");
const { ForeignLicenceGuide } = await import("../components/foreign-licence/ForeignLicenceGuide.tsx");
const { formatFact, FEES, PRACTICAL_FACTS } = await import("../lib/foreign-licences/facts.ts");
const { allEditions, editionPlainText, editionSources, hreflangAlternates, requireEdition } = await import(
  "../lib/foreign-licences/registry.ts"
);
const { allGuideRoutes, GUIDE_ROUTES, guideBySlug, guideLocales, guideSlugs } = await import(
  "../lib/foreign-licences/routes.ts"
);
const { SOURCES, sourceLabel, sourceLanguage } = await import("../lib/foreign-licences/sources.ts");
const { buildGuideMetadata, guideOgImagePath } = await import("../lib/foreign-licences/metadata.ts");
const { GUIDE_IDS, PRACTICAL_GUIDE_IDS, SOURCE_IDS, GUIDE_LOCALES } = await import("../lib/foreign-licences/types.ts");
const tools = await import("../lib/foreign-licences/tools.ts");
const registry = await import("../lib/analytics/registry.ts");

const render = (guide, locale) => renderToStaticMarkup(createElement(ForeignLicenceGuide, { guide, locale }));

const WAVE2_PATHS = [
  "/carnet-extranjero/cita-canje",
  "/carnet-extranjero/ucrania-verificar-carnet",
  "/carnet-extranjero/documentos-canje",
  "/carnet-extranjero/coste-canje",
  "/carnet-extranjero/reconocimiento-medico",
  "/carnet-extranjero/permiso-provisional",
  "/carnet-extranjero/estado-canje",
  "/en/foreign-driving-licence/exchange-appointment",
  "/en/foreign-driving-licence/ukrainian-licence-verification",
  "/en/foreign-driving-licence/exchange-documents",
  "/en/foreign-driving-licence/exchange-cost",
  "/en/foreign-driving-licence/medical-examination",
  "/en/foreign-driving-licence/provisional-licence",
  "/en/foreign-driving-licence/exchange-status",
  "/uk/inozemne-vodiiske-posvidchennia/zapys-na-obmin",
  "/uk/inozemne-vodiiske-posvidchennia/perevirka-posvidchennia",
  "/uk/inozemne-vodiiske-posvidchennia/tymchasovyi-dozvil",
  "/uk/inozemne-vodiiske-posvidchennia/stan-oformlennia",
];

test("Wave 2 adds exactly the 18 editions of the brief (7 ES, 7 EN, 4 UK), none in Arabic", () => {
  const wave2 = allGuideRoutes().filter((r) => PRACTICAL_GUIDE_IDS.includes(r.guide));
  assert.deepEqual(wave2.map((r) => r.path).sort(), [...WAVE2_PATHS].sort());
  assert.equal(wave2.filter((r) => r.locale === "es").length, 7);
  assert.equal(wave2.filter((r) => r.locale === "en").length, 7);
  assert.equal(wave2.filter((r) => r.locale === "uk").length, 4);
  assert.equal(wave2.filter((r) => r.locale === "ar").length, 0);
  for (const id of ["exchange-documents", "exchange-cost", "medical-examination"]) {
    assert.equal(GUIDE_ROUTES[id].uk, undefined, `${id} has no Ukrainian edition`);
  }
});

test("Ukrainian slugs round-trip; unknown Ukrainian slugs are not guides", () => {
  assert.deepEqual(guideSlugs("uk").sort(), ["perevirka-posvidchennia", "stan-oformlennia", "tymchasovyi-dozvil", "ukraina", "zapys-na-obmin"]);
  for (const slug of guideSlugs("uk")) assert.ok(guideBySlug("uk", slug));
  for (const slug of ["documentos-canje", "exchange-cost", "hub", "", "ukraina/"]) {
    assert.equal(guideBySlug("uk", slug), undefined, slug);
  }
});

test("every practical edition is self-canonical with reciprocal hreflang and an OG image of its own", () => {
  for (const id of PRACTICAL_GUIDE_IDS) {
    const languages = hreflangAlternates(id);
    assert.equal(languages["x-default"], GUIDE_ROUTES[id].es);
    for (const locale of guideLocales(id)) {
      const metadata = buildGuideMetadata(id, locale);
      assert.equal(metadata.alternates.canonical, GUIDE_ROUTES[id][locale]);
      assert.deepEqual(metadata.alternates.languages, languages);
      assert.equal(metadata.openGraph.images[0].url, guideOgImagePath(id, locale));
      assert.equal(metadata.twitter.images[0].url, guideOgImagePath(id, locale));
      assert.match(metadata.title.absolute, / \| Cero Fallos$/);
    }
  }
  // Wave 1 editions get their localised image too.
  assert.equal(buildGuideMetadata("morocco", "ar").openGraph.images[0].url, "/og/foreign-licence/ar/morocco");
  assert.equal(buildGuideMetadata("hub", "es").openGraph.images[0].url, "/og/foreign-licence/es/hub");
});

test("H1 and meta descriptions are the brief's text", () => {
  assert.equal(requireEdition("exchange-appointment", "es").title, "Cómo pedir cita para canjear el carnet de conducir en España");
  assert.equal(requireEdition("exchange-status", "en").description, "Use the official DGT status checker to see whether your Spanish licence is being issued or delivered, and what to do if it does not arrive.");
  assert.equal(requireEdition("ukraine-verification", "uk").title, "Українське водійське посвідчення не відображається в базі: що робити");
  for (const id of PRACTICAL_GUIDE_IDS) {
    for (const locale of guideLocales(id)) {
      const edition = requireEdition(id, locale);
      assert.ok(edition.description.length >= 70 && edition.description.length <= 200, `${id}/${locale}`);
    }
  }
});

test("shared facts: fee, 90 days, six months, delivery estimate and 2014 come from the registry", () => {
  assert.equal(FEES.exchange.amount, 28.87);
  assert.equal(PRACTICAL_FACTS.medicalReportValidityDays, 90);
  assert.equal(formatFact("number.medicalReportValidityDays", "es"), "90");
  assert.equal(formatFact("duration.provisionalUkraine", "es"), "seis meses");
  assert.equal(formatFact("duration.provisionalUkraine", "uk"), "шість місяців");
  assert.equal(formatFact("duration.deliveryEstimate", "en"), "a month and a half");
  assert.equal(formatFact("duration.correosFollowUp", "es"), "dos semanas");
  assert.equal(formatFact("year.ukraine.incompleteRecordsBefore", "en"), "2014");
  for (const id of PRACTICAL_GUIDE_IDS) {
    for (const locale of guideLocales(id)) {
      const text = editionPlainText(requireEdition(id, locale));
      assert.doesNotMatch(text, /\b90\b|seis meses|six months|шість місяців|мес y medio|month and a half|півтора/, `${id}/${locale}`);
    }
  }
  assert.match(render("exchange-cost", "es"), /28,87 €/);
  assert.match(render("medical-examination", "en"), /valid for <bdi>90<\/bdi> days/);
  assert.match(render("provisional-licence", "uk"), /шість місяців/);
});

test("the brief's country mapping for preliminary codes is not extended to other countries", () => {
  const es = editionPlainText(requireEdition("exchange-appointment", "es"));
  assert.match(es, /Marruecos y Colombia requieren una comprobación previa/);
  assert.match(es, /Argentina, Perú, Ucrania y Reino Unido no se exige ese localizador/);
  assert.doesNotMatch(es, /Venezuela|Bolivia|Ecuador|Chile/);
  for (const id of PRACTICAL_GUIDE_IDS) {
    for (const locale of guideLocales(id)) {
      const text = editionPlainText(requireEdition(id, locale)).toLowerCase();
      assert.doesNotMatch(text, /málaga|sevilla|almería|telegram|bot\b/, `${id}/${locale}`);
    }
  }
});

test("Venezuela keeps its study CTA and is not pointed at the exchange tools", () => {
  for (const locale of ["es", "en"]) {
    const venezuela = requireEdition("venezuela", locale);
    assert.equal(venezuela.primaryCta.kind, "practice");
    assert.ok(!venezuela.related.includes("exchange-cost"));
    assert.ok(!venezuela.related.includes("exchange-documents"));
    assert.ok(!requireEdition("no-agreement", locale).related.includes("exchange-cost"));
  }
});

test("internal links: Wave 1 pages link to the practical guides and no new edition is an orphan", () => {
  const inbound = new Map();
  for (const edition of allEditions()) {
    const html = render(edition.guide, edition.locale);
    for (const route of allGuideRoutes()) {
      if (route.guide === edition.guide && route.locale === edition.locale) continue;
      if (html.includes(`href="${route.path}"`)) inbound.set(route.path, (inbound.get(route.path) ?? 0) + 1);
    }
  }
  for (const path of WAVE2_PATHS) assert.ok((inbound.get(path) ?? 0) >= 2, `${path} has fewer than two inbound links`);

  for (const locale of ["es", "en"]) {
    const hub = render("hub", locale);
    for (const id of PRACTICAL_GUIDE_IDS) assert.ok(hub.includes(`href="${GUIDE_ROUTES[id][locale]}"`), `hub ${locale} → ${id}`);
    const exchange = requireEdition("exchange", locale).related;
    for (const id of ["exchange-appointment", "exchange-documents", "exchange-cost", "medical-examination", "provisional-licence", "exchange-status"]) {
      assert.ok(exchange.includes(id), `exchange ${locale} → ${id}`);
    }
    const ukraine = requireEdition("ukraine", locale).related;
    for (const id of ["ukraine-verification", "exchange-appointment", "provisional-licence", "exchange-status", "exchange-documents", "exchange-cost"]) {
      assert.ok(ukraine.includes(id), `ukraine ${locale} → ${id}`);
    }
  }
  const ukUkraine = render("ukraine", "uk");
  for (const id of ["ukraine-verification", "exchange-appointment", "provisional-licence", "exchange-status"]) {
    assert.ok(ukUkraine.includes(`href="${GUIDE_ROUTES[id].uk}"`), `uk ukraine → ${id}`);
  }
});

test("Arabic Morocco links to Spanish and English practical guides, marked with their language", () => {
  const html = render("morocco", "ar");
  assert.match(html, /<a hrefLang="en" lang="en" dir="ltr"[^>]*href="\/en\/foreign-driving-licence\/exchange-appointment"/);
  assert.match(html, /<a hrefLang="es" lang="es" dir="ltr"[^>]*href="\/carnet-extranjero\/cita-canje"/);
  assert.match(html, /\(English\)/);
  assert.match(html, /\(Español\)/);
  assert.doesNotMatch(html, /href="\/ar\/foreign-driving-licence\/(?!morocco)/, "no invented Arabic editions");
});

test("sources: every referenced id exists with a label in each locale that cites it; destination language is marked", () => {
  assert.deepEqual([...SOURCE_IDS].sort(), Object.keys(SOURCES).sort());
  for (const edition of allEditions()) {
    for (const id of editionSources(edition)) assert.doesNotThrow(() => sourceLabel(id, edition.locale), `${id}/${edition.locale}`);
  }
  assert.equal(sourceLanguage("UA-VERIFY", "en"), "uk");
  assert.match(sourceLabel("UA-VERIFY", "es"), /\(en ucraniano\)$/);
  assert.match(sourceLabel("DGT-TRACK", "en"), /\(in Spanish\)$/);
  assert.match(sourceLabel("DGT-TRACK", "uk"), /\(іспанською\)$/);
  assert.equal(sourceLabel("DGT-TRACK", "es"), "Sede electrónica de la DGT: estado de la tramitación del permiso");
  // Wave 1 English-language sources keep the same visible Spanish label as before.
  assert.equal(sourceLabel("GOV-GB", "es"), "GOV.UK: Living in Spain (en inglés)");
  for (const source of Object.values(SOURCES)) {
    for (const url of [source.url, ...Object.values(source.urlByLocale ?? {})]) {
      const parsed = new URL(url);
      assert.equal(parsed.protocol, "https:");
      assert.match(parsed.hostname, /(\.|^)(dgt\.es|dgt\.gob\.es|boe\.es|europa\.eu|gov\.uk|nidirect\.gov\.uk|gov\.ua)$/, url);
    }
  }
});

test("no page embeds an official portal or passes data to it", () => {
  for (const edition of allEditions()) {
    const html = render(edition.guide, edition.locale);
    assert.doesNotMatch(html, /<iframe|<form/i, `${edition.guide}/${edition.locale}`);
    for (const match of html.matchAll(/href="(https:[^"]+)"/g)) {
      const url = new URL(match[1].replaceAll("&amp;", "&"));
      for (const key of url.searchParams.keys()) assert.ok(["pais", "uri", "id"].includes(key), `${match[1]} on ${edition.guide}`);
    }
  }
});

test("Spanish portal terms and Ukrainian terms are marked with their language", () => {
  const en = render("exchange-appointment", "en");
  assert.match(en, /<dt[^>]*lang="es"[^>]*>Localizador<\/dt>/);
  const es = render("ukraine-verification", "es");
  assert.match(es, /<bdi lang="uk" dir="ltr">Публічна інформація<\/bdi>/);
});

test("tools render on the server in ES and EN only, after the introduction", () => {
  for (const locale of ["es", "en"]) {
    const html = render("exchange-documents", locale);
    assert.equal((html.match(/type="checkbox"/g) ?? []).length, 6);
    assert.match(html, locale === "es" ? /0 de 6 preparados/ : /0 of 6 prepared/);
    assert.ok(html.indexOf('type="checkbox"') > html.indexOf("foreign-guide-answer"));
    assert.ok(html.indexOf('type="checkbox"') < html.indexOf("<h2", html.indexOf("foreign-guide-body") + 1) + 2000);
    const cost = render("exchange-cost", locale);
    assert.equal((cost.match(/inputMode="decimal"/g) ?? []).length, 2);
    assert.doesNotMatch(cost, /autofocus|autoFocus/i);
  }
  assert.equal((render("exchange-appointment", "uk").match(/type="checkbox"/g) ?? []).length, 0);
});

test("checklist: progress counts, completion needs all six, plain text has ✓ and ☐", () => {
  const { CHECKLIST_ITEM_IDS, checklistPlainText, isChecklistComplete } = tools;
  assert.equal(CHECKLIST_ITEM_IDS.length, 6);
  assert.equal(new Set(CHECKLIST_ITEM_IDS).size, 6);
  const some = new Set(["identity", "medical"]);
  assert.equal(isChecklistComplete(some), false);
  assert.equal(isChecklistComplete(new Set(CHECKLIST_ITEM_IDS)), true);
  const text = checklistPlainText("es", some);
  assert.match(text, /^Tu lista de preparación\n2 de 6 preparados\n/);
  assert.match(text, /✓ Documento de identidad válido/);
  assert.match(text, /☐ Solicitud y forma de pago o justificante de tasa/);
  assert.match(checklistPlainText("en", new Set()), /0 of 6 prepared/);
  // The country and procedure reminders travel with the copied list.
  for (const locale of ["es", "en"]) {
    const copied = checklistPlainText(locale, some);
    const { remindersTitle, reminders } = tools.CHECKLIST_COPY[locale];
    assert.ok(reminders.length > 0);
    assert.ok(copied.includes(`\n\n${remindersTitle}:\n`), locale);
    for (const reminder of reminders) assert.ok(copied.includes(`- ${reminder}`), reminder);
  }
});

test("calculator: integer cents, comma or dot, blank/zero/invalid handling", () => {
  const { parseAmount, estimateCost, formatEuroCents, EXCHANGE_FEE_CENTS, MAX_AMOUNT_CENTS } = tools;
  assert.equal(EXCHANGE_FEE_CENTS, 2887);
  assert.deepEqual(parseAmount(""), { status: "empty" });
  assert.deepEqual(parseAmount("   "), { status: "empty" });
  assert.deepEqual(parseAmount("50"), { status: "ok", cents: 5000 });
  assert.deepEqual(parseAmount("50,5"), { status: "ok", cents: 5050 });
  assert.deepEqual(parseAmount("50.05"), { status: "ok", cents: 5005 });
  assert.deepEqual(parseAmount(" 0 "), { status: "ok", cents: 0 });
  assert.deepEqual(parseAmount("100000"), { status: "ok", cents: MAX_AMOUNT_CENTS });
  for (const bad of ["100000,01", "-5", "+5", "1.000", "1,000.50", "5,123", "1e3", "5 0", ".5", "5.", "abc", "Infinity", "NaN", "0x10", "€50"]) {
    assert.deepEqual(parseAmount(bad), { status: "invalid" }, bad);
  }
  assert.deepEqual(estimateCost("", ""), { status: "waiting" });
  assert.deepEqual(estimateCost("", "10"), { status: "waiting" });
  assert.deepEqual(estimateCost("50", ""), { status: "ok", totalCents: 7887 });
  assert.deepEqual(estimateCost("50", "10"), { status: "ok", totalCents: 8887 });
  assert.deepEqual(estimateCost("0", ""), { status: "ok", totalCents: 2887 });
  assert.deepEqual(estimateCost("50", "1,000"), { status: "invalid" });
  assert.deepEqual(estimateCost("0,1", "0,2"), { status: "ok", totalCents: 2917 }, "no floating point drift");
  assert.equal(formatEuroCents(8887, "es"), "88,87 €");
  assert.equal(formatEuroCents(8887, "en"), "€88.87");
});

test("analytics allowlists: tools, guide ids, locales and sources match the content registry", () => {
  assert.deepEqual([...registry.TOOL_IDS], ["trailer_eligibility", "exchange_document_checklist", "exchange_cost_calculator"]);
  assert.deepEqual([...registry.FOREIGN_GUIDE_IDS], [...GUIDE_IDS]);
  assert.deepEqual([...registry.FOREIGN_GUIDE_LOCALES], [...GUIDE_LOCALES]);
  assert.deepEqual([...registry.FOREIGN_GUIDE_SOURCE_IDS], [...SOURCE_IDS]);
  assert.ok(registry.ENTRY_POINTS.includes("seo"));
  assert.ok(registry.SEO_PAGE_TYPES.includes("guide"));
});

test("analytics: official link and tool events keep fixed enums and drop amounts, URLs and identities", () => {
  const v = registry.validateEventProperties;
  const ok = v("foreign_guide_official_link_clicked", { guide_id: "exchange-status", locale: "uk", source_id: "DGT-TRACK" });
  assert.equal(ok.ok, true);
  const injected = v("foreign_guide_official_link_clicked", {
    guide_id: "exchange-status",
    locale: "uk",
    source_id: "DGT-TRACK",
    href: "https://sede.dgt.gob.es/?nie=X1234567L",
    nie: "X1234567L",
    birth_date: "1990-01-01",
    amount: 50,
  });
  assert.equal(injected.ok, true);
  assert.deepEqual(Object.keys(injected.properties).sort(), ["guide_id", "locale", "source_id"]);
  assert.deepEqual(injected.dropped.sort(), ["amount", "birth_date", "href", "nie"]);
  assert.equal(v("foreign_guide_official_link_clicked", { guide_id: "ucrania", locale: "uk", source_id: "DGT-TRACK" }).ok, false);
  assert.equal(v("foreign_guide_official_link_clicked", { guide_id: "hub", locale: "fr", source_id: "DGT-TRACK" }).ok, false);
  assert.equal(v("foreign_guide_official_link_clicked", { guide_id: "hub", locale: "es", source_id: "https://evil.example" }).ok, false);

  const id = "1b4e28ba-2fa1-4d3b-a3f5-ef19b5a7633b";
  const started = v("tool_started", {
    tool_id: "exchange_cost_calculator",
    entry_point: "seo",
    tool_attempt_id: id,
    medical: 50,
    total: 88.87,
    checked: 6,
  });
  assert.equal(started.ok, true);
  assert.deepEqual(Object.keys(started.properties).sort(), ["entry_point", "tool_attempt_id", "tool_id"]);
  const completed = v("tool_completed", {
    tool_id: "exchange_document_checklist",
    tool_attempt_id: id,
    duration_seconds: 4,
    items: "identity,medical",
  });
  assert.deepEqual(Object.keys(completed.properties).sort(), ["duration_seconds", "tool_attempt_id", "tool_id"]);
  assert.equal(v("tool_started", { tool_id: "exchange_checklist", entry_point: "seo", tool_attempt_id: id }).ok, false);
  // Landing slugs: guide id + locale, accepted by the existing pattern.
  for (const route of allGuideRoutes()) {
    const landing = v("seo_landing_viewed", { page_type: "guide", slug: `${route.guide}-${route.locale}` });
    assert.equal(landing.ok, true, `${route.guide}-${route.locale}`);
  }
});


test("the Search Console URL manifest matches the route registry", async () => {
  const { readFile } = await import("node:fs/promises");
  const manifest = JSON.parse(await readFile(new URL("../docs/foreign-licence-url-manifest.json", import.meta.url), "utf8"));
  const listed = Object.values(manifest.waves).flatMap((byLocale) => Object.values(byLocale).flat());
  const expected = allGuideRoutes().map((r) => `https://www.cerofallos.es${r.path}`);
  assert.deepEqual([...listed].sort(), [...expected].sort());
  assert.equal(manifest.totals.all, 42);
  assert.equal(manifest.sitemap, "https://www.cerofallos.es/sitemap.xml");
  for (const url of [...manifest.priority_inspection_urls, ...manifest.materially_updated_wave1_pages.map((p) => p.url)]) {
    assert.ok(expected.includes(url), url);
  }
});

test("llms.txt lists the foreign licence hubs and every practical guide edition", async () => {
  const { GET } = await import("../app/llms.txt/route.ts");
  const text = await GET().text();
  const expected = allGuideRoutes().filter((r) => r.guide === "hub" || PRACTICAL_GUIDE_IDS.includes(r.guide));
  assert.equal(expected.length, 20);
  for (const route of expected) {
    const line = `${requireEdition(route.guide, route.locale).title}`;
    assert.ok(text.includes(`${line} (`) && text.includes(`https://www.cerofallos.es${route.path}\n`), route.path);
  }
  assert.ok(text.includes("- Guías prácticas del canje:\n"));
});
