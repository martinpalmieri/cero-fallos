# Cero Fallos Permiso B question-bank coverage

**11 December 2026 · Through Wave C, batch 009**

The combined seed contains **800 public-eligible exam questions across 20 topics**. It also contains 25 reference records excluded by the public loader. The separate 50-question game bank sits outside the exam count. The exam batches contain 32 + 159 + 150 + 180 + 45 + 30 + 52 + 84 + 68 records.

## Wave C integration

Batch 009 adds the 68 records approved after independent review. Each record matches its staged version in all fields. The eight additions by topic are definiciones +8, estado-conductor +10, vehiculo +8, via +10, conduccion-segura +10, mecanica +8, conduccion-preventiva +8 and medio-ambiente +6.

The only changed existing question is `own-batch-004-definiciones-009`. Its answer B now identifies a junction where every vehicle-trajectory crossing is at grade. A straight section without exits is not a junction, and a signposted roundabout is only one possible type of intersection. The stem, ID, key and both distractors were preserved. Wave C’s `own-batch-009-definiciones-008` applies the rule to a grade-separated interchange. [RDL 6/2015, Annex I, points 62 and 63](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722#ani)

### The 12 Wave C advisory overlap warnings

The dataset audit passed with **363 advisory warnings**. The increase from 351 is exactly **12 stem-overlap flags**, each against one of three short legacy stems. Each pair scored 100% because the comparison divides the shared words by the smaller stem’s word count. The comparison threshold is unchanged. The review found a distinct decision for every flagged candidate.

- **`own-batch-002-via-006`**, the definition of a carriageway
  - `own-batch-009-via-001` identifies reversible-lane markings and the applicable lighting.
  - `own-batch-009-conduccion-segura-003` identifies where to expect hidden ice.
  - `own-batch-009-conduccion-segura-005` applies the duty to slow when water or loose material may be projected.
  - `own-batch-009-conduccion-preventiva-002` recognises direct building access as a cue to moderate speed.
- **`own-batch-002-medio-ambiente-002`**, the definition of a low-emission zone
  - `own-batch-009-medio-ambiente-004` asks where the binding local boundaries and restrictions are set.
- **`own-batch-002-definiciones-003`**, the general definition of a driver
  - `own-batch-009-definiciones-003` applies the dual-control instructor exception.
  - `own-batch-009-definiciones-006` distinguishes actual laden mass from the maximum authorised mass.
  - `own-batch-009-estado-conductor-002` applies the zero-alcohol rule to a minor.
  - `own-batch-009-estado-conductor-004` distinguishes the contrast test and conditional payment.
  - `own-batch-009-estado-conductor-006` asks for the saliva-testing sequence for drugs.
  - `own-batch-009-estado-conductor-010` identifies the effects of cabin heat.
  - `own-batch-009-via-010` applies the VAO occupancy exception for the specified mobility credential.

## Wave B integration

All 84 editorially approved candidates were promoted to batch 008. Each records an official source and approval date. The professional-driver reinstatement item now explains the course and test required by art. 71.2. The alcohol threshold item specifies a motor vehicle and a 0.65 mg/l breath concentration established after applicable measurement tolerances. The ADAS recalibration item continues to defer to the vehicle manufacturer's requirements. [Traffic Act art. 71](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722#a71) · [Código Penal art. 379.2](https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444#a379) · [DGT ADAS maintenance](https://www.dgt.es/comunicacion/noticias/20260305-adas-y-aras-asistentes-para-la-seguridad/)

The only edited existing exam record was `own-batch-002-personas-cargas-006`. Its explanation now correctly limits car load overhang to the rear and includes red lighting at night or in substantially reduced visibility. Its ID, stem, options and key were preserved. All other 647 existing exam records, all reference records and the game bank were preserved. [Reglamento General de Circulación art. 15](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514#a15)

Coverage added:

- **senales · 42 → 56.** Equal-rank signals, directional and lane lights, signal scope, panels and adjacent road markings.
- **luces · 25 → 35.** Underpasses, temporary lanes, fog lamps, limited illumination, main-beam use and vehicle lighting when stopped.
- **seguridad · 25 → 37.** ADAS functions and limits, manufacturer-specific recalibration, stability control, subviraje and sobreviraje, belts and head restraints.
- **personas-cargas · 27 → 39.** Child restraint exceptions and responsibility, rear and front load marking, V-20, overhang limits and loads on goods vehicles.
- **obligaciones · 27 → 39.** Insurance checks, incident duties, driver identification and responsibility, testing obligations and screens.
- **documentacion · 25 → 37.** ITV outcomes and timing, B/B96/B+E licence scenarios, transfer and digital documentation.
- **puntos-sanciones · 25 → 37.** Recovery routes, licence reinstatement, when deductions apply and administrative versus criminal cases.

Wave B has 53 medium and 31 hard labels. Stored keys are A 26, B 36 and C 22. Quiz display positions are shuffled separately.

The audit passed with **351 advisory warnings**, up from 337. All **14 new warnings** are reviewed stem overlaps. The pair `own-batch-003-puntos-sanciones-002` and `own-batch-008-puntos-sanciones-004` deliberately tests the ordinary and professional waiting periods. The remaining 13 flags involve short stems, including the definitions of a driver and a shoulder. The overlap threshold remains unchanged.

## Current inventory and outstanding work

Current counts by topic:

- **definiciones 34**, **documentacion 37**, **estado-conductor 36**, **obligaciones 39**, **seguridad 37**.
- **vehiculo 35**, **luces 35**, **senales 56**, **via 37**, **velocidad-distancias 50**.
- **maniobras 52**, **prioridad 54**, **personas-cargas 39**, **conduccion-segura 36**, **mecanica 35**.
- **accidentes 43**, **conduccion-preventiva 35**, **puntos-sanciones 37**, **movilidad-personal 42**, **medio-ambiente 31**.

- Revisit the deferred VMP certification candidate on or after **23 January 2027**. Recheck the separate daytime lighting and moped helmet transitions for **1 October 2027**. [DGT certification transition](https://www.dgt.es/comunicacion/notas-de-prensa/20261210-finalizacion-moratoria-vmp-sin-certificacion/) · [RD 518/2026 transitional provisions](https://www.boe.es/eli/es/rd/2026/06/24/518)
- **453 legacy records** still lack a structured URL, article or page. The current bank has no `needs-review` tags. The remaining legacy QA warnings are advisory, and the audit does not certify every legacy rationale.
- Wave C completes the planned expansion to 800. The next question-bank initiative is the incremental legacy source-traceability audit. That work is outside this release.

## Historical and resolved findings

- **566-question baseline and remediation PR.** The baseline audit identified obsolete triangle guidance, conflicting VMP and speed answers, ambiguous narrower-road priority and sanctions, weak distractors and repeated stems. The remediation PR corrected 106 exam records and seven game prompts and introduced stable per-attempt answer order. The [remediation register](question-bank-remediation.md) lists the resolved findings by ID and source.
- **Wave A.** The 30-question pilot increased the bank from 566 to 596. The second tranche added 52, reaching 648. The 82 new items added applied coverage in accidents, personal mobility, speeds and distances, priority, and manoeuvres. The eight pilot and 21 second-tranche overlap flags were reviewed at promotion.
- **Rear-load explanation.** The legacy statement allowing front overhang for a passenger car was corrected as part of Wave B. The forward-overhang exceptions for qualifying goods vehicles are covered in separate scenarios.
