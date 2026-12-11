# Mi carnet redesign — design proposal (feedback #005)

**Status: design proposal for owner review. No production code, route, database, flag, analytics or deployment changed.**
Includes #001 (guided onboarding), #002 (location search), #003 (branded confirmations) and #004 (natural Spanish, conditional forms). Built on main after #006 (Wada No. 313 palette) and #007 (analytics and consent); both outcomes are untouched.

- Interactive prototype (private artifact): https://claude.ai/artifact/Wc46zS6RbbSssM6GgNFDJD
- Source: `prototypes/mi-carnet/` (outside `app/`, not imported by Next, not in the production build). Rebuild with `node prototypes/mi-carnet/build.mjs`.
- Evidence: `mi-carnet-005/` in the project files: `contact-sheet.png`, `before/` (current tracker), `after/` (prototype at 320, 390, 430 and 1280 px), `cta/`.

The prototype reuses the real `lib/mi-carnet` schema, `validateJourney`, `calculateJourney`, `completedWaitDays`, `pricePerHour`, `components/mi-carnet/fields.ts#newEntry`, `BrandMark`, `buttonClass` and the `app/globals.css` tokens. Every number on screen comes from the existing calculations over synthetic fixtures that pass the real validator. A toolbar switches between six sample learners and simulates save failures. Nothing is stored (no localStorage, sessionStorage or network).

## 1. Audit of the current tracker

Screens: `before/before-active-390.png` (5,793 px tall on a phone), `before-active-1280.png`, `before-expense-form-390.png`, `before-first-run-390.png`.

| # | Issue | Evidence |
|---|---|---|
| A1 | The page is one long admin form: totals, three buttons, "siguiente paso", six text links, a coverage form and an editable timeline all on one scroll. The phone page is ~5,800 px. | before-active-390 |
| A2 | The stage headline ("Examen práctico pendiente") gives no date or context, and the "Tu siguiente paso" card suggests "Añadir un hito conocido" while a practical exam is booked (the `nextKind` mapping falls through to milestones). | before-active-390 |
| A3 | Four identical total cards, including "Días desde el inicio" and raw minutes ("360"), with backend words: "Cobertura sin revisar", "Registro parcial". | before-active-390 |
| A4 | The timeline is oldest-first, so the next exam and latest lessons are at the bottom. Each row repeats "Editar · Eliminar" (16 identical rows of "1 práctica · 45 min/clase"). Dates are dd/mm/yyyy. | before-active-390 |
| A5 | Every entry form shows all schema fields as stacked selects: e.g. a payment asks "Periodo de autoescuela", "Tipo de importe", "Movimiento", "Precisión del importe" before the amount. Precision is a separate select instead of "No lo sé" / "aproximado". | before-expense-form-390 |
| A6 | Native `window.confirm` for discard, delete, summary replacement and status change; no item named, no consequence shown. | Tracker.tsx, EntryEditor.tsx, JourneyEditor.tsx |
| A7 | First run is one paragraph and a link to the full journey form (status, mode, free-text province/municipality, dates). No branching. | before-first-run-390 |
| A8 | Province/municipality are free text, so "Malaga", "Málaga" and "malaga capital" are different values. | JourneyEditor.tsx |
| A9 | Journey switching is a native select labelled "En proceso · Dos Hermanas · recorrido 1"; archive/complete are hidden behind "Editar, completar o archivar recorrido". | before-active-390 |
| A10 | Desktop is the phone layout centred in a 672 px column. | before-active-1280 |

## 2. Navigation and hierarchy

**Proposal: four sections — Resumen · Gastos · Prácticas · Historial — plus one "Añadir" action.** I kept the four sections from your concept after testing alternatives, with these changes:

- **One "Añadir" button, but it opens explicit verbs.** A generic "+ Añadir registro" hides the three common actions. In the prototype the button (bottom-centre on phones, top-right on desktop) opens a sheet with three large choices — Gasto, Clase práctica, Examen — and a short "Otras cosas" list: Una espera, Autoescuela / Cambio de autoescuela, Un momento importante, Totales aproximados. On tablet/desktop the three common verbs are also visible on Resumen. Seven types, two levels, no wall of buttons.
- **Prácticas also holds exams and waits.** On its own a lessons list is thin; with "Exámenes y esperas" and the pack balance it answers "how is my practical going?". Exams also appear in the journey card and in Historial, so there is no fifth destination for exams.
- **No destination per database array.** Milestones, school periods and totals live in Historial ("Otros" filter) and are added from "Otras cosas".
- **Journey menu instead of a gear.** The header chip ("En curso ▾") opens "Tus recorridos": switch journey, edit journey details, "¿Está todo anotado?", "Ya tengo el carnet", archive, and account links (Mi cuenta y privacidad, Descargar todos mis datos). Older journeys are reachable without taking space on the main screen; an archived journey opens read-only with "Ir al actual".
- **Phones:** bottom bar with four tabs and a central Añadir (64 px targets, safe-area padding). **Desktop (≥768 px):** tabs and Añadir in the sticky header; Resumen becomes two columns (journey + recent on the left, next step + totals + quick actions on the right).
- **Entry details on demand.** Tapping any row opens a detail sheet (check-answers list) with Editar and Eliminar, instead of two links on every row.

## 3. Resumen: the four questions

1. **¿Dónde estoy?** One headline from recorded facts, with context: "Tienes el práctico el 14 de enero · Quedan 34 días", "Esperando tu primera clase · Autoescuela L'Horta · lo pediste hace 50 días", "¿Cómo te fue en el práctico?" (booked date passed), "Ya tienes el carnet · junio de 2025". Below it, four fixed Permiso B stages (Teórico, Clases prácticas, Examen práctico, Carnet), each showing only evidence: "Aprobado el 4 nov", "8 clases anotadas", "Convocado · 14 ene", "1 no apto antes". No percentages, predictions or invented dates. *Challenge to the concept:* "Clases prácticas" is marked current only when lessons, a practice total or an active first-lesson wait exist; otherwise it stays neutral.
2. **¿Qué hago ahora?** One yellow card with one suggestion chosen by priority from existing records: record an overdue exam result → close an active wait → classes left in a pack ("Te quedan 2 clases del pack") → an expense without amount → lessons without duration → nothing recorded yet ("Empieza por lo que tengas a mano") → for completed journeys, "¿Está todo anotado?". If none applies the card disappears; it never asks to manufacture a record and has no urgency language.
3. **¿Cuánto llevo?** Two large figures (Monzo-style), each with one line of scope underneath:
   - zero vs unknown: "Sin gastos anotados" (nothing recorded) is never shown as 0 €; 0 € appears only from an explicit zero total.
   - estimated: "≈ 1.180 €"; partial / unreviewed: "Has indicado que faltan gastos", "Sin revisar si están todos"; unknown amounts: "1 gasto sin importe".
   - completed and confirmed complete: label changes to "Coste final".
   - quotes never add; Gastos says "Pagos menos devoluciones. Los presupuestos no suman."
4. **¿Qué ha pasado?** "Lo último": upcoming (booked exam) first, then the 4 most recent dated records with human titles, amounts and result pills, then "Ver todo".

## 4. Sections

- **Gastos:** total and its notes; "Por concepto" rows with net amount, count and a thin share bar (real data, answers "where did the money go"); tapping a concept shows its records; "Sin gastos en: …" for empty categories; "Precio por hora de tus clases" only from a payment's own purchased minutes (existing `pricePerHour` rule); "Presupuestos" kept apart; "Totales sin detalle" for summaries; "¿Están todos?" opens the coverage review.
- **Prácticas:** count, hours, coverage; pack balance ("Te quedan 2 clases (1 h 30 min)", bar of used/purchased minutes from existing links); "Exámenes y esperas"; lesson list.
- **Historial:** newest first, grouped by month (Day One), "Próximamente" on top, "Sin fecha" at the bottom, filter chips Todo / Gastos / Clases / Exámenes / Otros.

## 5. Guided onboarding (#001)

One question per screen, back preserves answers, "Cambiar" from the review returns to the review, "Salir" with answers asks before discarding. Step count is shown only once the branch is known ("Paso 3 de 5"); it counts setup steps, not licence progress. Nothing is written until "Crear mi recorrido".

| Step | Empezando | Teórico aprobado / prácticas | Ya tengo el carnet |
|---|---|---|---|
| 1 ¿En qué punto estás? | ✓ | ✓ | ✓ |
| 2 Modalidad: Con autoescuela / Por libre / Aún no lo sé | ✓ | ✓ | ✓ |
| 3 Autoescuela name (only "Con autoescuela") + location, skippable | ✓ | ✓ | ✓ |
| 4 | — | ¿Cuándo aprobaste el teórico? (lo sé más o menos / no lo recuerdo / prefiero no anotarlo) | ¿Cuándo conseguiste el carnet? (día, mes o no lo sé) |
| 5 | — | ¿Has dado clases? (sé cuántas / no sé cuántas / todavía no) | ¿Cuánto te costó en total? (≈, no lo sé, saltar) |
| 6 | — | — | ¿Cuántas clases prácticas? (≈, no lo sé, saltar) |
| Review | check answers + "Crear mi recorrido" | same | same |

Mapping (all explicit answers; nothing inferred):

| Answer | Stored as |
|---|---|
| Situation | `status` active, or `completed` for "Ya tengo el carnet" |
| Modalidad | `mode` school / independent / unknown |
| Location | journey `province`, `municipality` (and the new period's, since the question is about the school when one is named) |
| Con autoescuela | one `periods` entry, label optional, start unknown |
| Teórico date | one `milestones` theory_pass, date exact/month/unknown; nothing if "prefiero no anotarlo" |
| "Sé cuántas" classes | one `lessons` batch: count N, estimated, dates and minutes unknown |
| Carnet date | `obtained` |
| Total cost / total classes | `summaries` cost / practice, whole journey, exact or estimated |

**Decision:** active learners are *not* offered a cost total in onboarding. A journey-wide cost summary blocks itemised payments afterwards (existing no-overlap rule), so an active learner would have to replace it as soon as they log a receipt. Retrospective totals are offered only for "Ya tengo el carnet" and from "Totales aproximados".

## 6. Entry forms (#004) and field/branching matrix

Common patterns: amount first in a large input with "No sé el importe" and "Es una cantidad aproximada"; dates as chips Hoy / Ayer / Otro día / Solo sé el mes / No lo sé (+ "Es una fecha aproximada"); school choice shown only when the journey has schools, defaulting to the current one; rarely used fields under "Más detalles". Errors appear next to the field and clear on change; a schema error is rewritten in plain words. A banner warns before a save would drop saved hidden data.

| Form | Always shown | Shown when | Hidden → stored value / reset on save |
|---|---|---|---|
| **Gasto** | Pago · Devolución · Presupuesto (→ `kind`+`direction`); importe (→ `amount_cents`+`precision`); concepto (9 categories); fecha | Clases incluidas (count × min → `purchased_minutes`) when concepto is Clase práctica or Pack and type ≠ Devolución; autoescuela when periods exist | `purchased_minutes` → null if concepto/type no longer qualifies, **with a warning if it had a value**; Presupuesto may have a future date and cannot be "No sé el importe"; switching a linked payment to Devolución/Presupuesto is blocked with an explanation (links must point to a paid payment) |
| **Clase** | Una clase / Varias a la vez; fecha (Hoy by default); duración chips (last used by default) | Varias → count, desde, hasta (`estimated` forced true, as the schema requires for batches); "¿Cómo la pagaste?" lists packs of the same school with time left, default the pack with time left (→ `payment_id`) | Una → `end_date` unknown, count 1; payment link dropped if school changes; a lesson that closed a wait cannot become a batch |
| **Examen** | Teórico / Práctico (default Práctico once theory is passed); ¿Qué ha pasado? Ya me he examinado / Tengo fecha / Se canceló | Ya me he examinado → resultado (Apto, No apto, No me presenté, No lo recuerdo) + fecha; Tengo fecha / Se canceló → fecha prevista (future allowed); Más detalles → autoescuela, tasas vinculadas (DGT/exam payments of that school) | `taken` and `result` → null when not completed (**warning if a result was saved**); `scheduled` kept as saved; for a new completed exam `scheduled` = taken. "Anotar resultado" opens the same form pre-set to completed |
| **Espera** | Qué esperas; autoescuela (required by schema); cuándo lo pediste; estado | Ya llegó → pick the single lesson / completed practical exam of that school; options already closing another wait are labelled; Más detalles → listo desde, fecha o margen de la autoescuela | `service_id` → null unless completed; `as_of` = today when saved as "Sigo esperando"; no schools → explanation instead of the form |
| **Autoescuela** | nombre (private, optional); provincia; municipio; desde | If a current school exists: "Dejé X ese día" (closes the old period on the new start date); editing shows "hasta" | Older entries keep their `school_period_id`; nothing is moved |
| **Momento** | qué pasó (5 milestone kinds); fecha (unknown allowed) | autoescuela when periods exist | "Anota solo lo que ya ha pasado" |
| **Totales aproximados** | Gasto total / Clases totales; abarca (todo el recorrido or one school) | Coste → importe; Clases → count (+ ≈ / No lo sé) and optional minutes | Other dimension's fields → null/unknown. If details or another total overlap, a warning appears and saving asks "¿Sustituir tus gastos por este total?" (existing replacement logic) |
| **Recorrido** | modalidad; location; inicio | — | status changes are separate actions (Ya tengo el carnet, Archivar) with their own confirmation |
| **¿Está todo anotado?** | gastos and clases asked separately: Sí / Faltan algunos / No lo sé | — | "No cambia ningún importe"; ledger edits reset "complete" to partial (existing server rule, simulated) |

## 7. Location (#002)

Accessible combobox (ARIA 1.2 pattern): visible label, accent- and case-insensitive search ("malaga", "a coruna", bilingual parts like "Alacant"), arrow keys, Enter, Escape, "No encontramos «xyz»…" state, "Cambiar" and clear buttons. Province filters municipalities; choosing a municipality first fills its province; changing the province to one that does not contain the chosen municipality removes it **with a visible notice and "Deshacer"**. Ambiguous names show their province ("alcala" → Alcalá de Henares · Madrid, Alcalá de Guadaíra · Sevilla, Alcalá la Real · Jaén). Saved free-text values that are not in the list are kept and labelled "(escrito a mano, lo conservamos)" until the user changes them. Both fields stay optional; no GPS, map or geocoding.

The prototype uses a small fixture (the 52 INE province names plus ~50 sample municipalities). **For implementation** I propose the INE "Relación de municipios y sus códigos por provincias" (annual file, roughly 8,100 municipalities), stored as a static, versioned JSON loaded only by the tracker's client bundle on demand, storing the same display names in the existing text fields (no new schema). This needs your approval as a new data file.

## 8. Confirmation dialogs (#003)

Native `<dialog>` with `showModal()` (focus is contained, background inert, Escape routes through our own cancel so dirty checks still apply), `role="alertdialog"`, labelled title and description, initial focus on the safe action, focus returned to the opener, and a duplicate-submit guard on the action button. Prototyped: Eliminar gasto/clase/etc. (names the item and the change to the total: "pasará de 540 € a 494,05 €"), blocked deletion ("Aún no se puede eliminar este gasto: tiene 8 clases vinculadas" + "Ver clases"), Descartar cambios, Salir sin crear el recorrido, Sustituir gastos por este total, Archivar recorrido, conflict and expired session. The browser's own `beforeunload` prompt stays for tab close/reload; we don't replace it.

## 9. States

All reachable from the prototype toolbar ("Al guardar"): saving ("Guardando…", disabled button), offline failure (form keeps input, "Reintentar", same mutation id so no duplicate), stale revision ("Este recorrido ha cambiado en otro dispositivo… Cargar versión guardada"), expired session (private UI hidden, "Entrar con mi correo"), loading skeleton when switching learner. Sample learners: no journey (onboarding), recién creado (empty states), en prácticas (540 €, 8 clases, theory passed at the second attempt, practical booked, a quote), por libre (unknown amount, lessons without duration), cambio de autoescuela (refund, transfer fee, ≈6 lessons at the old school, active wait at the new one), ya tiene el carnet (approximate totals, failed then passed practical) plus an archived journey for switching.

## 10. Mapping to the existing implementation

| Prototype piece | Existing code it would use | Change needed |
|---|---|---|
| Totals, stage data, wait days, price per hour | `lib/mi-carnet/calculations.ts` | none |
| Headline, stages, next step, items, pack balance, dependents | — (prototype `src/situation.ts`) | new pure module in `lib/mi-carnet/` with unit tests; no stored fields |
| Validation and friendly messages | `validateJourney` | small message map in the UI |
| Save, retry, conflict, 401 | `Tracker.save` → `POST /api/account/tracker` | none; UI wiring only |
| Forms | `EntryEditor` + `fields.ts` | replace generic field rendering with per-type forms; `newEntry` reused |
| Dialogs | `window.confirm` calls | new accessible dialog component |
| Location | free-text inputs | combobox + INE data file (approval) |
| Onboarding | `JourneyEditor` (new) | new client flow producing one journey document; same POST |
| Sections | single page | client-side tabs inside `/mi-carnet` (no new routes needed; or `?vista=` if you want shareable URLs, still private/no-store) |

Unchanged: auth, RLS, ownership, no-store/noindex, PWA exclusion, both rollout gates, export/deletion, idempotent retry, linked-entry rules, #007 analytics (no new events or private-route tracking).

**Gaps found (not invented infrastructure):**
- G1: `calculateJourney().stage` says "En prácticas" for the transfer learner who is waiting for a first lesson at the new school; the proposed headline uses the active wait first.
- G2: `nextKind` in `Tracker.tsx` suggests milestones when an exam is booked (A2).
- G3: no free-text label exists for "Otros gastos" (e.g. renting a dual-control car por libre); I kept the schema as is.
- G4: a theory pass can be recorded twice (milestone and exam result), so Historial can show both. Proposal: when recording an Apto, offer to skip the milestone, or hide the milestone if a same-day pass exists.
- G5: "Pasar a por libre" vs adding a school changes `mode`; the prototype leaves `mode` to the journey form rather than inferring it.

## 11. Small public-site fix (§7, separate PR)

`components/SeoLandingPage.tsx` footer card: at 640–1280 px "Practicar teórico" and "Hacer simulacro" wrap to two lines because the button group shrinks. Tested fix: `sm:shrink-0` on the button group and `whitespace-nowrap` on both links; the text column wraps instead, buttons still stack full-width below 640 px, no font change, no horizontal overflow at 320/390/640/700/1280. Before/after: `cta/cta-before.png`, `cta/cta-after.png`. Shipped separately as PR #27 (footer card only). Not applied in this branch.

## 12. Decisions (owner review, round 1)

| Question | Decision |
| --- | --- |
| Navigation | Keep the four sections: Resumen, Gastos, Prácticas (with exams), Historial. |
| Siguiente paso | Quieter: a muted block with a link-style action. Solid yellow is kept for actions (Añadir, Guardar, the central add button). |
| Approximate figures | Keep "≈". |
| Journey stages | Always show the four Permiso B stages. |
| Location | Approved: static INE municipality dataset, loaded on demand by the tracker only. |
| Section URLs | `?vista=gastos\|practicas\|historial` (Resumen has no parameter), pushed to history so Back works. |
| Journey start | Asked during onboarding as an optional step for every branch ("Saltar" leaves it unknown). |

## 13. Final iteration (round 2)

- **Less chrome.** Resumen, Gastos, Prácticas and Historial no longer wrap content in bordered cards. Hierarchy comes from headings, spacing and hairline dividers. Selected choices use a dark ring on white instead of yellow; the current stage icon is dark; the mobile nav's active tab uses a grey pill.
- **Seconds to record.** Resumen shows "Anotar: Clase · Gasto · Examen" on every screen size. The expense form opens with the amount focused, concepts as compact chips, "Hoy" preselected and "No sé el importe" visible; refund, quote, approximate and school sit under "Más opciones". The lesson form preselects today and the last duration; "Varias clases a la vez" is a secondary link.
- **Pack suggestion, never silent.** A new lesson starts with no payment. When the current school has a pack with time left, the form asks "¿Sale del pack de 280 € (7 nov)? Te quedan 2 clases." with "Sí, descontar del pack" / "No". Only "Sí" sets `payment_id`. Editing an existing lesson shows the explicit list.
- **Theory first.** When the theory exam is neither passed nor booked, Siguiente paso asks "¿Tienes fecha para el teórico?", the Teórico stage carries an "Anotar examen teórico" link (hidden when Siguiente paso already says it), and Prácticas always shows an Exámenes section with theory and practical shortcuts, even with no lessons.
- **One timeline entry per event.** A passed exam and a `theory_pass`/`practical_pass` milestone in the same month (or with either date unknown) show as one row, "Aprobaste el teórico". Both records stay in the document; the detail sheet shows the exam and a "También lo anotaste como paso del recorrido" block to edit or delete the milestone separately. Presentation only; no data is removed.
- **Correcting past journeys.** Archived and completed journeys can add, edit and delete entries, with a banner saying so. The journey form edits the carnet date on completed journeys. "Volver a ponerlo en curso" appears only when there is no active journey (status `active`, `obtained` cleared; validated by the existing schema).
- **Copy.** Removed database and admin words: "vinculado", "registro", "movimientos", "Convocado", "Modalidad", "Situación". Examples: "Sale de" / "No sale de ningún pack", "Con fecha", "En qué te lo has gastado", "Cómo te lo sacas", "Dónde estás".
- **Unchanged:** schema, calculations, validation, coverage reset rule, auth/RLS model, no-store/noindex, rollout gates, analytics (no new events).

After your visual approval I'll write the implementation plan (focused PRs, existing tests, regression matrix). No implementation or rollout before then.
