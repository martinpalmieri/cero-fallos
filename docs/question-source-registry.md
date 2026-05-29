# Question source registry

Tracks which sources are approved for Cero Fallos question generation and which uploaded materials must not feed the normal Permiso B bank.

## Tier A — approved for generation

### Manual del Permiso B en Lectura Fácil

- **Publisher:** DGT / Ministerio del Interior / ETRASA
- **Edition:** 1ª Edición Corregida, Junio 2025
- **Local filename (if stored):** `documento.pdf`
- **Use:** Broad Permiso B study questions across all core topics (`/practice`, `/test`, `/mistakes`, `/temas`).
- **Restrictions:**
  - Paraphrase only — no verbatim copying of sentences or paragraphs.
  - Do not copy images or reproduce sign pictograms from the manual.
  - Do not commit the PDF to the repo; keep it under `docs/sources/private/` (gitignored) if needed locally.
  - Cite the manual title in question `source.title`.
  - Write original questions and explanations.

## Tier B — approved only with extra verification

Use for legally precise or frequently updated facts. Verify current wording before publishing hard sanction or numeric-threshold questions.

| Source | Typical use |
| --- | --- |
| BOE consolidated traffic law / regulation | Legal definitions, obligations, sanctions |
| Official DGT public pages (points, alcohol/drugs, VMP, ZBE, environmental labels, ITV, ADAS, safety) | Current regulatory facts |

Mark sensitive items with tag `needs-review` or note in `source.note` until human review.

## Tier C — do not use for normal bank (current phase)

| File | Reason |
| --- | --- |
| `firmado_Directriz_accidentes_animales_OBS.pdf` | Administrative/agent-facing accident statistics directive |
| `Instruccion_VEH_2026_05_Manual_uso_Confluence.cleaned.pdf` | Internal Confluence usage manual |
| `report_Escrito_Directriz_MOV_2026-06.cleaned.pdf` | Operational traffic coverage for sports events |
| `report_Escrito_Directriz_MOV_2026-08.cleaned.pdf` | Narrow autonomous / euro-modular itinerary directive |

These may be revisited later for small, expert-reviewed subsets — not for broad learner question expansion.

## Competitor and private banks — never use

Do not copy wording, images, or answer patterns from:

- Practicatest
- TodoTest
- AEOL
- PONS GO
- DrivenYou
- Any other commercial test bank

Generated questions must use **original Cero Fallos wording** based on approved sources.

## Batch provenance

| Batch | Primary source | Notes |
| --- | --- | --- |
| batch-001 | Mixed / initial seed | Early own-generated set |
| batch-002 | Manual + RGC + law | Expanded coverage |
| batch-003 | Manual + RGC + law | Weak-topic focus (señales, prioridad, etc.) |
| batch-004 | Manual del Permiso B en Lectura Fácil | Weak-topic fill toward ≥25 usable questions per topic |

## Local source storage

```txt
docs/sources/private/   ← gitignored; place PDFs here for local reference only
```

Commit only: generated questions, this registry, validation scripts, and coverage reports — not source PDFs.
