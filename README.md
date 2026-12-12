# Cero Fallos — Test Permiso B

Webapp para estudiar y repasar el examen teórico del permiso B en España. Construida con Next.js (App Router), TypeScript, Tailwind y Zod.

Esta primera iteración deja lista la base técnica: un banco de preguntas en JSON, validado con Zod y expuesto desde una pequeña capa de datos, con dos páginas mínimas (`/` y `/test`).

## Empezar

Usa Node 22 y pnpm 11.22.0 (`packageManager`). `pnpm-lock.yaml` es el único lockfile; Vercel y CI usan `pnpm install --frozen-lockfile`.

```bash
pnpm install
pnpm dev
```

La app levanta en [http://localhost:3000](http://localhost:3000).

Otros scripts disponibles:

- `pnpm build` — build de producción (valida también el seed con Zod en tiempo de carga del módulo).
- `pnpm start` — sirve el build.
- `pnpm lint` — ESLint.

## Environment variables

Copia `.env.example` a `.env.local` y rellena:

```txt
NEXT_PUBLIC_SUPABASE_URL
SUPABASE_SERVICE_ROLE_KEY
```

Sin estas variables, los reportes de preguntas se guardan solo en `localStorage` (la API responde 503).

## Deploy

Ver [`docs/deploy.md`](docs/deploy.md) para Vercel, dominio `cerofallos.es`, migración de Supabase y smoke test en producción.

## AI discoverability e indexación

- [`/llms.txt`](https://www.cerofallos.es/llms.txt) — resumen conciso para crawlers y asistentes IA.
- [`/llms-full.txt`](https://www.cerofallos.es/llms-full.txt) — descripción ampliada con URLs de temas y guías.
- [`docs/indexing.md`](docs/indexing.md) — checklist para Search Console, Bing e IndexNow.

## Dataset

Todos los JSON viven en [`data/dgt/`](data/dgt/):

- `topics.json` — catálogo de temas.
- `question.schema.json` — JSON Schema de referencia para las preguntas.
- `questions.reference.seed.json` — preguntas marcadas como `reference_only` (no se sirven en tests).
- `questions.generated.batch-001.json` — primer lote de preguntas propias en estado `draft`.
- `questions.generated.batch-002.json` — segundo lote de preguntas propias en estado `draft` (≥120 nuevas, cubriendo señales, velocidad, prioridad, maniobras, etc.).
- `questions.generated.batch-003.json` — tercer lote de preguntas propias en estado `draft` (120–180 nuevas, reforzando temas débiles).
- `questions.generated.batch-004.json` — cuarto lote generado a partir de fuentes DGT/manual aprobadas, centrado en rellenar cobertura de temas por debajo del objetivo (≥25 preguntas usables por tema).
- `questions.generated.batch-005.json` — quinto lote generado para cerrar los huecos de cobertura restantes tras batch 004 (45 preguntas focalizadas).
- `combined.seed.json` — unión de los anteriores más `topics` y `examConfig`. **Es el seed que consume la app.** El array `generatedQuestions` concatena todos los lotes numerados aprobados en orden numérico y conserva sus IDs.
- `exam.config.json` — configuración del simulacro real (30 preguntas, 30 minutos, 3 fallos máx.).
- `source.policy.json` — política de fuentes admitidas.

Las preguntas generadas se redactan con texto propio a partir del Manual del Permiso B en Lectura Fácil (DGT/ETRASA), el Reglamento General de Circulación y la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial. No se copian preguntas de bancos privados (Practicatest, TodoTest, AEOL, PONS GO, etc.), ni se copia texto literal del manual, ni se incluyen imágenes de terceros.

Scripts de dataset:

- `pnpm questions:audit` — cobertura por tema, dificultad, duplicados.
- `pnpm questions:validate` — comprueba estructura, IDs, claves de respuesta y coincidencia del seed con sus fuentes.
- `pnpm audit:questions` — validación y avisos editoriales de similitud y redacción.
- `node scripts/rebuild-combined-seed.mjs` — reconstruye el seed tras una incorporación aprobada.

Consulta el [registro de fuentes aprobadas](docs/question-source-registry.md), la [auditoría de cobertura](docs/question-coverage-report.md) y el [plan de ampliación](docs/question-generation-brief.md).

El loader vive en [`lib/questions/loadQuestions.ts`](lib/questions/loadQuestions.ts), el schema en [`lib/questions/schema.ts`](lib/questions/schema.ts) y las stats en [`lib/questions/stats.ts`](lib/questions/stats.ts).

## Regla importante

Las preguntas con `status: "reference_only"` **no deben aparecer nunca en tests públicos**. Son material de referencia (preguntas más falladas publicadas por terceros) y existen solo para guiar la redacción de preguntas propias.

`getPublishedQuestions()` ya filtra por `status === "published" || status === "draft"`, así que cualquier nueva superficie de test debe consumir ese helper en lugar de `getAllQuestions()`. Los candidatos pendientes de aprobación se guardan bajo `docs/sources/private/question-candidates/`. Pasarlos a un lote numerado y reconstruir el seed los incorporaría al banco público si tienen estado `draft`.

## Simulacros

`/test` genera una selección dinámica de preguntas usando `createExamQuestions`
(en [`lib/questions/createExam.ts`](lib/questions/createExam.ts)). La selección
intenta balancear temas, evita duplicados y excluye preguntas `reference_only`.
La página `/test` se renderiza como `force-dynamic` para que cada visita
produzca un simulacro distinto.

## Question reports

Los reportes se envían a `/api/question-reports`. Requieren las variables de entorno anteriores; si faltan o Supabase no responde, la API falla y el cliente guarda una copia en `localStorage` de ese navegador. Esa copia **no se reenvía sola** cuando Supabase vuelve: sirve para `/dev/reports` en el mismo dispositivo. El usuario debe intentar el aviso otra vez.

`/api/health` solo comprueba que la app responde; no publica configuración de servicios. Revisa las variables de reportes en el panel privado de Vercel.

## Analytics

Vercel Web Analytics records page views. Product events go to PostHog via
`lib/analytics/events.ts` when a PostHog key is set. PostHog also receives
`$pageview` on App Router navigations (pathname only) so SEO-to-study
conversion can be measured on the same anonymous `distinct_id`.

Identity stays anonymous: `persistence: "localStorage+cookie"`, no
`identify()`. The same browser keeps the same person across landing,
CTA, start, and complete.

Study and content events include:
- $pageview (pathname; used for SEO landing step)
- practice_started / practice_completed (10-question `/practice` session)
- exam_started / exam_completed (`/test` simulacro)
- topic_practice_started / topic_practice_completed (`/temas/[topic]`)
- seo_cta_clicked (content page CTA or topic link; page, target, position)
- question_reported (reason only; no free-text notes)
- result_copied

The PostHog funnel **SEO → estudio** measures, per anonymous person,
with a 7-day ordered window: SEO landing `$pageview` → `seo_cta_clicked`
→ practice/exam/topic start → matching complete. Do not treat separate
event counts as conversion.

`practice_*` and `topic_practice_*` remain separate product events. Do
not sum them as unique sessions. No personal data or free-text report
notes are sent.

## Próximos pasos

- Motor de test: selección, navegación, corrección y temporizador.
- Persistencia de intentos y progreso (Supabase).
- Panel de administración para revisar y publicar preguntas (`draft` → `reviewed` → `published`).
- Modo estudio por tema y modo "preguntas más falladas".

### Mi carnet accounts (slice 01)

Voluntary accounts, OTP sign-in and privacy lifecycle are staged behind a server signup flag. Existing practice remains anonymous. See [the accounts runbook](docs/mi-carnet-accounts.md) for env names, required Auth settings, migration, local RLS checks, privacy/SMTP release gates and rollback. Public registration must remain disabled until all listed gates pass.

### Mi carnet private tracker (slice 02 v2)

Local implementation behind `MI_CARNET_ENABLED=false` and a database rollout gate that also defaults closed. No public sharing or observatory. See [tracker implementation and release checks](docs/mi-carnet-tracker.md). Keep public registration disabled until the separate [accounts prerequisites](docs/mi-carnet-accounts.md) pass.
