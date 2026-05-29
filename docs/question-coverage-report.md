# Question coverage report

**Last updated:** 2026-05-29 (Task 049)

## Task 049 summary

| Metric | Before Task 049 | After Task 049 |
| --- | ---: | ---: |
| Total usable questions | 521 | **566** |
| Topics at ≥25 usable | 10 / 20 | **20 / 20** |
| Remaining gap to 25/topic | 28 | **0** |
| Batch added | — | `batch-005` (45 questions) |

Usable = `draft`, `reviewed`, or `published`. `reference_only` excluded.

## Count by topic (after Task 049)

| Topic | After Task 048 | After Task 049 |
| --- | ---: | ---: |
| definiciones | 24 | 26 |
| documentacion | 25 | 25 |
| estado-conductor | 26 | 26 |
| obligaciones | 21 | 27 |
| seguridad | 25 | 25 |
| vehiculo | 22 | 27 |
| luces | 25 | 25 |
| senales | 42 | 42 |
| via | 24 | 27 |
| velocidad-distancias | 34 | 34 |
| maniobras | 34 | 34 |
| prioridad | 38 | 38 |
| personas-cargas | 22 | 27 |
| conduccion-segura | 22 | 26 |
| mecanica | 21 | 27 |
| accidentes | 24 | 27 |
| conduccion-preventiva | 21 | 27 |
| puntos-sanciones | 25 | 25 |
| movilidad-personal | 21 | 26 |
| medio-ambiente | 25 | 25 |

**All 20 topics meet the ≥25 usable target.**

## Batch 005 distribution

45 questions from Manual del Permiso B en Lectura Fácil (original wording):

| Topic | Added |
| --- | ---: |
| obligaciones | 6 |
| mecanica | 6 |
| conduccion-preventiva | 6 |
| movilidad-personal | 5 |
| vehiculo | 5 |
| personas-cargas | 5 |
| conduccion-segura | 4 |
| definiciones | 2 |
| via | 3 |
| accidentes | 3 |

Difficulty mix: ~67% easy, ~31% medium, ~2% hard (coverage-focused batch).

## Similarity warnings review (Task 049)

| Category | Count | Action |
| --- | ---: | --- |
| Warnings before Task 049 (`pnpm audit:questions`) | 368 | Reviewed |
| Obvious duplicates rewritten | **6** | Fixed in batch-004 and batch-005 source data |
| Warnings after Task 049 | **353** | Mostly acceptable shared vocabulary (B/C) |
| Overlap pairs ≥85% (coverage audit) | ~101 | Down from ~124 pre-rewrites |

### Rewrites applied (category A)

1. **batch-004 `movilidad-personal-001`** — replaced VMP definition duplicate of `own-vmp-001` with VMP prohibited roads question.
2. **batch-004 `definiciones-009`** — rephrased intersección definition to reduce overlap with prioridad questions.
3. **batch-004 `luces-002`** — rephrased antiniebla trasera question vs batch-003.
4. **batch-004 `via-005`** — rephrased carril definition.
5. **batch-005 `personas-cargas-005`** — rephrased remolque cargo vs batch-004.
6. **batch-005 `accidentes-001`** — rephrased triángulos placement vs batch-004.

### Intentionally kept (category B/C)

- Questions sharing terms like “velocidad”, “prioridad”, “casco”, “semáforo” across topics — different learning points.
- Pre-existing batch-002 internal overlaps (e.g. señales variants) — deferred to human review pass.
- Short question stems that trigger high word-overlap scores without being true duplicates.

## Source distribution (566 usable)

| sourceType | Count |
| --- | ---: |
| manual | 309 |
| law | 225 |
| own_generated | 32 |

## Known risks

1. All 566 generated questions remain **`draft`** — human review before publishing.
2. Six batch-004 `puntos-sanciones` items still carry `needs-review` tag from Task 048.
3. Residual similarity warnings (353 in dataset audit) should be triaged during editorial review, not auto-deleted.
4. Question volume expansion should pause until usage data shows repeat rates in `/practice`, `/test`, `/mistakes`, `/temas`.

## Next recommended task

**Task 050 — Practice session summary**

Do not generate batch-006 unless analytics show users hitting repeats too quickly after review/publish workflow begins.

---

## Historical: Task 048 (batch 004)

See prior metrics in git history. Task 048 added 180 questions (341 → 521 usable), closing most but not all topic gaps.
