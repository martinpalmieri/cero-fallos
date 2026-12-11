# Foreign driving licence guides

Routes: `/carnet-extranjero/*` (Spanish), `/en/foreign-driving-licence/*`
(English), `/uk/inozemne-vodiiske-posvidchennia/*` (Ukrainian) and
`/ar/foreign-driving-licence/morocco` (Arabic, RTL). 42 editions: 24 from
Wave 1 (hub, exchange, country guides) and 18 practical guides from Wave 2
(7 Spanish, 7 English, 4 Ukrainian). The full URL list for Search Console
is in [foreign-licence-url-manifest.json](foreign-licence-url-manifest.json).

- Route manifest: `lib/foreign-licences/routes.ts`. A guide or language not
  listed there is a 404.
- Official sources: `lib/foreign-licences/sources.ts`.
- Fees, legal dates and the review date: `lib/foreign-licences/facts.ts`.
  Copy refers to them by key; `GUIDES_REVIEWED_AT` drives "Last reviewed"
  and the sitemap `lastmod`.
- Editorial copy: `lib/foreign-licences/content/{es,en,uk,ar}.ts` (Wave 1)
  and `content/practical-{es,en,uk}.ts` (Wave 2 practical guides). Ukrainian
  copy is a draft that needs native-speaker review before it is relied on.
- Layout: `components/foreign-licence/ForeignLicenceGuide.tsx`.
- Tools (Spanish and English only): `lib/foreign-licences/tools.ts` (pure
  logic and copy), `components/foreign-licence/ExchangeChecklist.tsx` and
  `ExchangeCostCalculator.tsx`. Placed in copy with a `{ kind: "tool" }` block.
  No storage, uploads, network or personal data; amounts are integer cents.
- Open Graph images: `app/og/foreign-licence/[locale]/[guide]/route.tsx`
  renders one static 1200×630 PNG per edition with
  `lib/og/foreignGuideOgImage.tsx` (next/og). Fonts are vendored under
  `lib/og/fonts` (SIL OFL 1.1; copyright notices and licence text in
  `OFL.txt`). Colours are the No. 313 tokens from `app/globals.css`
  (Yellow `#FFF200`, Black `#111314`).
- Tests: `tests/foreign-licences.test.mjs`, `tests/foreign-licences-wave2.test.mjs`,
  browser analytics tests in `e2e/analytics/foreign-guides.spec.ts`.

## Routing notes

- The Ukrainian edition uses a dynamic segment
  (`app/uk/inozemne-vodiiske-posvidchennia/[guide]/page.tsx`,
  `dynamicParams = false`), like Spanish and English. Unknown slugs are 404.
- Internal links between guides use the same language when an edition
  exists; otherwise they fall back to Spanish or English with a visible
  language label and `hrefLang` on the link. There is no Arabic Wave 2
  edition, so the Arabic Morocco page links to Spanish/English editions.

## Sources

- The brief's `DGT-LIST` for the practical guides points to the same URL as
  the existing `DGT-SEDE` source (sede.dgt.gob.es foreign licence exchange
  page), so the practical guides cite `DGT-SEDE`. Wave 1's own `DGT-LIST`
  (the dgt.es list of agreement countries) is a different page and is
  unchanged.
- Each source has a document language (`language`, optionally
  `languageByLocale`). When it differs from the page language, the label
  gets a short note such as "(in Spanish)" or "(іспанською)" from
  `LANGUAGE_NOTES` in `sources.ts`, and the link gets `hrefLang`. Labels in
  the source table no longer hardcode that note.

## Open Graph images and Arabic

Satori (next/og) does not support the OpenType features that Noto Arabic
fonts need and does not apply bidirectional reordering, so multi-word Arabic
renders out of order. The Arabic card therefore shows only the guide's
one-word short label (المغرب) with IBM Plex Sans Arabic, right-aligned. The
page title itself is unaffected. Revisit if a later next/og version adds
bidi support.

## Language markup

The page language and direction are set on `<main>` (`lang="en"`,
`lang="uk"`, `lang="ar" dir="rtl"`). The shared header and footer stay
Spanish and are marked `lang="es"`.

## Future accessibility work: root `<html lang>`

`app/layout.tsx` is the single root layout and hardcodes `<html lang="es">`,
so English, Ukrainian and Arabic guides still declare Spanish at the document
level. Screen readers and text shaping follow the `lang`/`dir` on `<main>`,
and search engines use hreflang, so this does not affect reading or indexing.

Fixing it at the root needs a root layout per language. In this app that
means moving every existing route into a route group (for example
`app/(site)/`) and using Next's experimental `global-not-found` for unmatched
URLs. That was deliberately left out of the first release (December 2026)
because it moves Mi carnet and account routes. Revisit it as a separate,
reviewed change when the routing structure is next touched.
