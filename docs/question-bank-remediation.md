# Question-bank remediation

**Verified 11 December 2026.** This is the edited-item register for the corrections described in the [original audit](question-coverage-report.md). The bank still contains 566 exam questions and 50 game prompts. This revision edits **106 exam questions and 7 game prompts**, preserving question IDs, option IDs and correct-answer keys. Corrected or repurposed items can have different wording associated with the same historical answer ID. Existing progress continues to represent the outcomes recorded at the time.

The three originally matching exam/game stems were reviewed. Fatigue now tests reaction time in the exam and recognition of a safe response in the game. The CEDA EL PASO items retain deliberate practice of the same rule across modes with distinct scenarios. The headway game prompt now applies the rule when grip worsens, while the exam prompt tests the general rule.

The exam, practice, topic practice and challenge use the ordered question IDs as the answer-order seed. An exam and its challenge replay therefore share the same order without extending the challenge token. Separate mistake reviews and SEO mini-tests get fresh seeds. Scoring and saved progress still use the original answer IDs. The two-lane game retains its existing controls and scoring.

The game source references below record its verified prompt changes without changing the existing game data schema. Exam provenance is also in each edited record.

- **Bank size:** 566 exam questions and 50 game prompts before and after the edit. The original 25 reference records remain isolated.
- **Answer distribution:** the stored keys remain A 305, B 258 and C 3. Display order is stable within a quiz attempt, and any visible position can contain the same underlying correct answer.
- **Editorial heuristics:** stem overlap fell from 101 to 86 candidate pairs. Dataset audit warnings fell from 350 to 308. Warnings are leads for editorial review.
- **Release workflow:** all numbered batches are discovered automatically. The rebuilt seed matches the sources. The historical generators refuse to overwrite existing batches. Candidates stay in the ignored editing directory and batch 006 is pending a future generation task.

## V-16 and roadside emergencies

- [DGT · Dispositivos de preseñalización V-16](https://www.dgt.es/muevete-con-seguridad/tecnologia-e-innovacion-en-carretera/Dispositivos-de-presenalizacion-V16/)
  - `own-batch-002-accidentes-002` · RGC art. 130.4 y RGV anexo XI, señal V-16
  - `own-batch-004-accidentes-004` · RGV anexo XI, señal V-16
  - `own-batch-005-accidentes-001` · RGV anexo XI y DGT: circulación internacional
  - `own-batch-003-accidentes-003` · RGV anexo XI, señal V-16
  - `game-batch-001-seguridad-002` · RGC art. 130.4 y RGV anexo XI
- [DGT · En caso de emergencia](https://www.dgt.es/muevete-con-seguridad/viaja-seguro/consejos-extranjeros/en-caso-de-emergencia/index.html)
  - `own-batch-004-accidentes-001` · RGC arts. 129 y 130
- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-004-accidentes-006` · Art. 130.3
  - `own-batch-003-maniobras-008` · Art. 130.3–4
  - `own-batch-003-luces-014` · Arts. 109 y 130.4
  - `own-batch-002-accidentes-003` · Art. 118.4
  - `own-batch-003-accidentes-002` · Arts. 118.4 y 130.3

## VMP and other vulnerable road users

- [Real Decreto 518/2026](https://www.boe.es/eli/es/rd/2026/06/24/518)
  - `own-batch-005-movilidad-personal-003` · RGC arts. 152.1 y 155.1
  - `own-batch-002-movilidad-personal-002` · RGC arts. 152 y 155
  - `own-batch-004-movilidad-personal-003` · RGC art. 118.3 y disposición final tercera
  - `own-batch-004-movilidad-personal-012` · RGC art. 155.3 y disposición final tercera
  - `own-batch-005-movilidad-personal-005` · RGC arts. 118.3 y 155.5 y disposición transitoria tercera
  - `own-batch-004-movilidad-personal-015` · RGC art. 156
  - `own-batch-004-movilidad-personal-004` · RGC art. 153.3
  - `own-batch-005-movilidad-personal-004` · RGC art. 153.3
  - `own-batch-005-movilidad-personal-002` · RGC art. 118.1 y disposición transitoria primera
  - `own-batch-004-movilidad-personal-014` · RGC art. 118.1 y disposición transitoria primera
  - `own-batch-002-seguridad-005` · RGC art. 118.2 y 118.4
  - `own-batch-002-seguridad-004` · RGC art. 118.1 y disposición transitoria primera
  - `own-batch-004-obligaciones-014` · RGC art. 118.1
- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-004-movilidad-personal-001` · Arts. 38.4 y 155.1
  - `own-batch-005-movilidad-personal-001` · Arts. 65 y 152–153 y Ley de Tráfico anexo I
- [DGT · Fin de la moratoria de certificación de VMP](https://www.dgt.es/comunicacion/notas-de-prensa/20261210-finalizacion-moratoria-vmp-sin-certificacion/)
  - `own-batch-004-movilidad-personal-002` · RGV art. 22 bis, RD 52/2026 y Ley 5/2025
- [Reglamento General de Vehículos](https://www.boe.es/buscar/act.php?id=BOE-A-1999-1826)
  - `own-batch-004-movilidad-personal-008` · Anexo II, definición de vehículo de movilidad personal

## Speed, distance and priority

- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-003-velocidad-distancias-001` · Art. 50.1
  - `game-batch-001-velocidad-002` · Art. 50.1
  - `game-batch-001-velocidad-006` · Arts. 52.1 y 95.7
  - `own-batch-003-velocidad-distancias-010` · Art. 95.6
  - `own-batch-004-via-014` · Arts. 60 y 62
  - `own-batch-005-via-002` · Art. 63
  - `own-batch-002-prioridad-009` · Arts. 60–62
  - `own-batch-002-prioridad-013` · Art. 63
- [DGT · Conducción preventiva](https://www.dgt.es/muevete-con-seguridad/conviertete-en-un-buen-conductor/consejos-generales/conduccion-preventiva/index.html)
  - `own-batch-002-velocidad-distancias-005` · RGC art. 54
- [Real Decreto 518/2026](https://www.boe.es/eli/es/rd/2026/06/24/518)
  - `own-batch-004-conduccion-segura-011` · RGC art. 85.4 y Ley de Tráfico art. 35.4
  - `own-batch-002-maniobras-003` · RGC arts. 85.4 y 88 y Ley de Tráfico art. 35.4
  - `own-batch-002-velocidad-distancias-011` · RGC art. 85.4
  - `own-batch-003-prioridad-014` · RGC art. 88
- [Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722)
  - `own-batch-005-conduccion-segura-004` · Art. 35.4
  - `own-batch-003-maniobras-003` · Art. 35.4 y RGC art. 85.4

## Points, documentation and driver fitness

- [Código Penal](https://www.boe.es/buscar/act.php?id=BOE-A-1995-25444)
  - `own-batch-002-puntos-sanciones-007` · Art. 379.1
  - `own-batch-003-documentacion-005` · Art. 384
  - `own-batch-004-obligaciones-007` · Art. 383 y Ley de Tráfico arts. 14 y 77
- [Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722)
  - `own-batch-003-puntos-sanciones-007` · Art. 65.1
  - `own-batch-002-puntos-sanciones-006` · Arts. 70 y 71.2
  - `own-batch-003-puntos-sanciones-002` · Art. 71.1
  - `own-batch-004-puntos-sanciones-001` · Arts. 63.2 y 65.2
  - `own-batch-004-puntos-sanciones-002` · Art. 71.1
  - `own-batch-004-puntos-sanciones-003` · Art. 63.5
  - `own-batch-004-puntos-sanciones-004` · Arts. 65.3, 76.z3 y anexo II
  - `own-batch-004-puntos-sanciones-005` · Arts. 76–77 y anexo II
  - `own-batch-004-puntos-sanciones-006` · Arts. 80–81 y anexo IV
  - `own-batch-003-puntos-sanciones-009` · Arts. 76, 105 y anexo II
  - `own-batch-005-obligaciones-004` · Art. 13.3 y anexo II
  - `own-batch-003-maniobras-018` · Art. 13.3 y anexo II
  - `own-batch-003-estado-conductor-008` · Art. 14.2 y RGC art. 21
  - `own-batch-002-estado-conductor-006` · Art. 14.1
- [DGT · Recupera tus puntos](https://www.dgt.es/nuestros-servicios/permisos-de-conducir/tus-puntos-y-tus-permisos/recupera-tus-puntos/)
  - `own-batch-003-puntos-sanciones-008` · Ley de Tráfico art. 71.2 y Reglamento General de Conductores art. 38
  - `own-batch-002-documentacion-005` · Ley de Tráfico art. 71.2
- [DGT · Documentación obligatoria del vehículo](https://www.dgt.es/nuestros-servicios/tu-vehiculo/documentacion-de-un-vehiculo/que-documentacion-debes-llevar-en-tu-vehiculo/)
  - `own-batch-004-obligaciones-001` · Documentación obligatoria y Ley de Tráfico art. 59.2
- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-003-documentacion-004` · Art. 19.1
  - `own-batch-004-obligaciones-012` · Art. 20 y Ley de Tráfico art. 14
  - `game-batch-001-alcohol-001` · Art. 20 y Ley de Tráfico art. 14
- [DGT · Conducción preventiva](https://www.dgt.es/muevete-con-seguridad/conviertete-en-un-buen-conductor/consejos-generales/conduccion-preventiva/index.html)
  - `own-batch-002-estado-conductor-007` · Apartado de riesgos y atención al conducir
  - `game-batch-001-alcohol-004` · Apartado de riesgos y atención al conducir

## Signals, lighting, restraints and mechanics

- [Real Decreto 465/2025 y catálogo oficial de señales](https://www.boe.es/eli/es/rd/2025/06/10/465)
  - `own-batch-002-senales-007` · RGC anexo I, señal R-101
  - `own-batch-003-senales-015` · RGC anexo I, señales R-500 y R-502
  - `own-batch-003-senales-016` · RGC anexo I, apartado 4.3
  - `own-batch-003-senales-013` · RGC anexo I, señales P-7, P-8 y P-11
- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-003-senales-018` · Art. 42
  - `own-batch-003-senales-003` · Arts. 85.4, 88 y anexo I, marca longitudinal continua
  - `own-batch-003-senales-017` · Art. 35.2
  - `own-batch-004-luces-001` · Arts. 100–102
  - `own-batch-002-luces-002` · Art. 106.2
  - `own-batch-005-personas-cargas-001` · Art. 117.1–3
  - `own-batch-004-personas-cargas-002` · Art. 117.3
- [Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722)
  - `own-batch-003-maniobras-001` · Anexo I, definiciones de detención y parada
  - `own-batch-003-maniobras-002` · Anexo I, definiciones de parada y estacionamiento
- [DGT · Frenos, un elemento clave para la seguridad](https://revista.dgt.es/es/motor/tecnologia-seguridad/2025/1015-N275-vehiculo-al-dia-frenos.shtml)
  - `own-batch-004-mecanica-004` · Líquido de frenos y humedad
- [Reglamento General de Vehículos](https://www.boe.es/buscar/act.php?id=BOE-A-1999-1826)
  - `own-batch-002-mecanica-002` · Anexo VII, apartado de profundidad de dibujo
- [Real Decreto 518/2026](https://www.boe.es/eli/es/rd/2026/06/24/518)
  - `own-batch-004-definiciones-003` · RGC art. 155.6 y Ley de Tráfico anexo I

## Semantic duplicate and distractor remediation

- [DGT · En caso de emergencia](https://www.dgt.es/muevete-con-seguridad/viaja-seguro/consejos-extranjeros/en-caso-de-emergencia/index.html)
  - `own-batch-003-accidentes-001` · RGC art. 129 y orientación DGT sobre PAS
  - `own-batch-002-accidentes-001` · RGC art. 129 y orientación DGT sobre PAS
  - `own-batch-005-accidentes-003` · RGC art. 129 y orientación DGT sobre PAS
  - `own-batch-004-accidentes-007` · RGC art. 129 y orientación DGT sobre PAS
- [Reglamento General de Circulación](https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514)
  - `own-batch-002-prioridad-001` · Art. 57.1.b
  - `own-batch-003-prioridad-003` · Arts. 57–58
  - `own-batch-002-prioridad-002` · Art. 57.1.c y art. 133
  - `own-batch-003-prioridad-001` · Arts. 74 y 75
  - `own-batch-003-senales-001` · Anexo I, apartado 4.2
  - `own-batch-003-senales-002` · Anexo I, apartado 4.2, y art. 133
  - `own-batch-003-luces-007` · Arts. 41 y 104.b
  - `own-batch-004-luces-002` · Art. 106.2
  - `own-batch-002-estado-conductor-002` · Art. 20
  - `own-batch-004-personas-cargas-013` · Art. 15.6
  - `own-batch-005-personas-cargas-002` · Art. 15.3
  - `game-batch-001-senales-005` · Art. 58 y señal R-1
  - `game-batch-001-velocidad-004` · Arts. 53 y 54
- [Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial](https://www.boe.es/buscar/act.php?id=BOE-A-2015-11722)
  - `own-batch-004-via-009` · Anexo I, definición de glorieta
  - `own-batch-002-via-004` · Anexo I, definiciones de travesía y vía urbana
  - `own-batch-005-via-001` · Anexo I, definiciones de vía urbana y travesía
  - `own-batch-005-definiciones-002` · Anexo I, definiciones de intersección y paso a nivel
- [Real Decreto 465/2025 y catálogo oficial de señales](https://www.boe.es/eli/es/rd/2025/06/10/465)
  - `own-batch-003-senales-023` · RGC anexo I, señales R-301 y R-411
  - `own-batch-003-senales-024` · RGC anexo I, señales R-411 y R-506
- [DGT · Duplicados de documentación](https://www.dgt.es/nuestros-servicios/tu-vehiculo/documentacion-de-un-vehiculo/has-perdido-o-deteriorado-la-documentacion/)
  - `own-batch-003-documentacion-001` · DGT, duplicados de permiso de circulación y tarjeta ITV
- [Ley sobre responsabilidad civil y seguro en la circulación de vehículos a motor](https://www.boe.es/eli/es/rdlg/2004/10/29/8/con/20260626)
  - `own-batch-003-documentacion-003` · Arts. 1 y 5.1
- [DGT · Documentación obligatoria del vehículo](https://www.dgt.es/nuestros-servicios/tu-vehiculo/documentacion-de-un-vehiculo/que-documentacion-debes-llevar-en-tu-vehiculo/)
  - `own-batch-004-obligaciones-003` · Documentación obligatoria del vehículo
- [DGT · Conducción preventiva](https://www.dgt.es/muevete-con-seguridad/conviertete-en-un-buen-conductor/consejos-generales/conduccion-preventiva/index.html)
  - `own-batch-003-velocidad-distancias-009` · RGC arts. 45 y 54
  - `own-batch-005-conduccion-segura-001` · RGC art. 45 y orientación DGT sobre adherencia
- [DGT · Frenos, un elemento clave para la seguridad](https://revista.dgt.es/es/motor/tecnologia-seguridad/2025/1015-N275-vehiculo-al-dia-frenos.shtml)
  - `own-batch-005-vehiculo-003` · Apartado de anomalías del pedal
