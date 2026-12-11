# Foreign driving licence guides

Routes: `/carnet-extranjero/*` (Spanish), `/en/foreign-driving-licence/*`
(English), `/uk/inozemne-vodiiske-posvidchennia/ukraina` (Ukrainian) and
`/ar/foreign-driving-licence/morocco` (Arabic, RTL).

- Route manifest: `lib/foreign-licences/routes.ts`. A guide or language not
  listed there is a 404.
- Official sources: `lib/foreign-licences/sources.ts`.
- Fees, legal dates and the review date: `lib/foreign-licences/facts.ts`.
  Copy refers to them by key; `GUIDES_REVIEWED_AT` drives "Last reviewed"
  and the sitemap `lastmod`.
- Editorial copy: `lib/foreign-licences/content/{es,en,uk,ar}.ts`.
- Layout: `components/foreign-licence/ForeignLicenceGuide.tsx`.
- Tests: `tests/foreign-licences.test.mjs`.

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
