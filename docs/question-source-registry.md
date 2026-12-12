# Question source registry

Tracks which sources are approved for Cero Fallos question generation and which uploaded materials must not feed the normal Permiso B bank.

## Tier A — approved for generation

### Manual del Permiso B en Lectura Fácil

- **Publisher:** DGT / Ministerio del Interior / ETRASA
- **Edition:** the registry previously identified a local June 2025 corrected edition. Record the imprint of the copy used. The publicly linked accessibility PDF inspected in December 2026 identifies its corrected edition as October 2024. [DGT manual imprint](https://www.dgt.es/export/sites/web-DGT/.galleries/downloads/nuestros_servicios/permisos-de-conducir/Accesibilidad/TeoricaAbreviada_LecturaFacil_2023-12_Interactivo.pdf#page=2)
- **Local filename (if stored):** `documento.pdf`
- **Use:** Broad Permiso B study questions across all core topics (`/practice`, `/test`, `/mistakes`, `/temas`).
- **Restrictions:**
  - Paraphrase only — no verbatim copying of sentences or paragraphs.
  - Do not copy images or reproduce sign pictograms from the manual.
  - Do not commit the PDF to the repo; keep it under `docs/sources/private/` (gitignored) if needed locally.
  - Cite the manual title in `source.title` and the specific page in `source.page`. Include the official URL and record the edition used.
  - Write original questions and explanations.

## Tier B — approved only with extra verification

Use for legally precise or frequently updated facts. Verify current wording before publishing hard sanction or numeric-threshold questions.

| Source | Typical use |
| --- | --- |
| BOE consolidated traffic law / regulation | Legal definitions, obligations, sanctions |
| Official DGT public pages (points, alcohol/drugs, VMP, ZBE, environmental labels, ITV, ADAS, safety) | Current regulatory facts |
| Agencia Española de Medicamentos y Productos Sanitarios (AEMPS), including CIMA | Medication effects on driving, packaging pictograms and approved product information |

Older official DGT publications may support driving guidance after a check that it still applies to the stated scenario and equipment. Use current BOE text for legal obligations. For individual medicines, verify the approved leaflet or technical information in CIMA. [AEMPS medication and driving](https://www.aemps.gob.es/ciudadania/medicamentos-y-conduccion/) · [CIMA](https://cima.aemps.es/cima/publico/home.html)

Record the official URL, article or section, check date and any effective date in the source metadata or review manifest. Mark sensitive items with `needs-review` and keep them in private staging for human review. The tag and the `draft` status do not prevent runtime exposure. See the [generation brief](question-generation-brief.md) for verified official sources and the phased plan.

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
| batch-005 | Manual del Permiso B en Lectura Fácil | 45 questions for weak-topic coverage |
| batch-006 | Consolidated BOE (RGC, RGV, Traffic Act) + DGT official pages | Wave A pilot, 30 questions. Each record has a URL, article and 11 Dec 2026 verification date, with editorial approval recorded in `source.note`. One VMP candidate is deferred for review on or after 23 Jan 2027. |
| batch-007 | Consolidated BOE (RGC, RGV) + DGT official pages (V-16 FAQ, 112 guidance) | Wave A tranche 2, 52 questions. Each record has a URL, article and 11 Dec 2026 verification date, with editorial approval in `source.note`. RGC articles amended by RD 518/2026 were checked as in force since 1 Oct 2026. |
| batch-008 | Consolidated BOE (RGC, RGV, Traffic Act, Código Penal, licensing, ITV and insurance) + DGT official guidance | Wave B, 84 approved questions. Official URL, article or section, verification date and editorial approval are recorded per item. The ADAS recalibration item follows the manufacturer’s instructions, as discussed in DGT guidance. |
| batch-009 | Consolidated BOE (Traffic Act, RGC, RGV and ZBE regulation), DGT, AEMPS and UN Regulation No. 141 via EUR-Lex | Wave C, 68 approved records integrated exactly as reviewed. Verification date and article or section are in each source. |

The approved Wave B correction to `own-batch-002-personas-cargas-006` cites RGC arts. 15.1, 15.3 and 15.6, verified on 11 December 2026. [Consolidated regulation](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514#a15)

## Local source storage

```txt
docs/sources/private/   ← gitignored; place PDFs here for local reference only
```

Keep unapproved candidates and their review manifest in `docs/sources/private/question-candidates/`. The directory is ignored by Git and outside runtime discovery. The numbered `data/dgt/questions.generated.batch-*.json` files are inputs to the runtime seed. Add a batch there only with owner approval, then rebuild and validate the combined seed. Keep source PDFs and candidate files out of commits.
