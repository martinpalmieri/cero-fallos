# Cero Fallos Permiso B question-bank coverage

**11 December 2026 · Through Wave B, batch 008**

The combined seed contains **732 public-eligible exam questions across 20 topics**. It also contains 25 reference records excluded by the public loader. The separate 50-question game bank sits outside the exam count. The exam batches contain 32 + 159 + 150 + 180 + 45 + 30 + 52 + 84 records.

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

- **definiciones 26**, **documentacion 37**, **estado-conductor 26**, **obligaciones 39**, **seguridad 37**.
- **vehiculo 27**, **luces 35**, **senales 56**, **via 27**, **velocidad-distancias 50**.
- **maniobras 52**, **prioridad 54**, **personas-cargas 39**, **conduccion-segura 26**, **mecanica 27**.
- **accidentes 43**, **conduccion-preventiva 27**, **puntos-sanciones 37**, **movilidad-personal 42**, **medio-ambiente 25**.

- Revisit the deferred VMP certification candidate on or after **23 January 2027**. Recheck the separate daytime lighting and moped helmet transitions for **1 October 2027**. [DGT certification transition](https://www.dgt.es/comunicacion/notas-de-prensa/20261210-finalizacion-moratoria-vmp-sin-certificacion/) · [RD 518/2026 transitional provisions](https://www.boe.es/eli/es/rd/2026/06/24/518)
- **454 legacy records** still lack a structured URL, article or page. The current bank has no `needs-review` tags. The remaining legacy QA warnings are advisory, and the audit does not certify every legacy rationale.
- The next expansion plan targets the eight Wave C topics, with 68 proposed additions to reach 800. The [Claude brief](question-generation-brief.md) records the current coverage to consider before drafting. Wave C requires its own authorization.

## Historical and resolved findings

- **566-question baseline and remediation PR.** The baseline audit identified obsolete triangle guidance, conflicting VMP and speed answers, ambiguous narrower-road priority and sanctions, weak distractors and repeated stems. The remediation PR corrected 106 exam records and seven game prompts and introduced stable per-attempt answer order. The [remediation register](question-bank-remediation.md) lists the resolved findings by ID and source.
- **Wave A.** The 30-question pilot increased the bank from 566 to 596. The second tranche added 52, reaching 648. The 82 new items added applied coverage in accidents, personal mobility, speeds and distances, priority, and manoeuvres. The eight pilot and 21 second-tranche overlap flags were reviewed at promotion.
- **Rear-load explanation.** The legacy statement allowing front overhang for a passenger car was corrected as part of Wave B. The forward-overhang exceptions for qualifying goods vehicles are covered in separate scenarios.
