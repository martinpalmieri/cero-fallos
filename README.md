# Cero Fallos — Test Permiso B

Webapp para estudiar y repasar el examen teórico del permiso B en España. Construida con Next.js (App Router), TypeScript, Tailwind y Zod.

Esta primera iteración deja lista la base técnica: un banco de preguntas en JSON, validado con Zod y expuesto desde una pequeña capa de datos, con dos páginas mínimas (`/` y `/test`).

## Empezar

```bash
pnpm install
pnpm dev
```

La app levanta en [http://localhost:3000](http://localhost:3000).

Otros scripts disponibles:

- `pnpm build` — build de producción (valida también el seed con Zod en tiempo de carga del módulo).
- `pnpm start` — sirve el build.
- `pnpm lint` — ESLint.

## Dataset

Todos los JSON viven en [`data/dgt/`](data/dgt/):

- `topics.json` — catálogo de temas.
- `question.schema.json` — JSON Schema de referencia para las preguntas.
- `questions.reference.seed.json` — preguntas marcadas como `reference_only` (no se sirven en tests).
- `questions.generated.batch-001.json` — primer lote de preguntas propias en estado `draft`.
- `questions.generated.batch-002.json` — segundo lote de preguntas propias en estado `draft` (≥120 nuevas, cubriendo señales, velocidad, prioridad, maniobras, etc.).
- `combined.seed.json` — unión de los anteriores más `topics` y `examConfig`. **Es el seed que consume la app.** El array `generatedQuestions` concatena los batches en orden y debe mantenerse sin IDs repetidos.
- `exam.config.json` — configuración del simulacro real (30 preguntas, 30 minutos, 3 fallos máx.).
- `source.policy.json` — política de fuentes admitidas.

Las preguntas generadas se redactan con texto propio a partir del Manual del Permiso B en Lectura Fácil (DGT/ETRASA), el Reglamento General de Circulación y la Ley sobre Tráfico, Circulación de Vehículos a Motor y Seguridad Vial. No se copian preguntas de bancos privados (Practicatest, TodoTest, AEOL, PONS GO, etc.) ni se incluyen imágenes de terceros.

El loader vive en [`lib/questions/loadQuestions.ts`](lib/questions/loadQuestions.ts), el schema en [`lib/questions/schema.ts`](lib/questions/schema.ts) y las stats en [`lib/questions/stats.ts`](lib/questions/stats.ts).

## Regla importante

Las preguntas con `status: "reference_only"` **no deben aparecer nunca en tests públicos**. Son material de referencia (preguntas más falladas publicadas por terceros) y existen solo para guiar la redacción de preguntas propias.

`getPublishedQuestions()` ya filtra por `status === "published" || status === "draft"`, así que cualquier nueva superficie de test debe consumir ese helper en lugar de `getAllQuestions()`.

## Simulacros

`/test` genera una selección dinámica de preguntas usando `createExamQuestions`
(en [`lib/questions/createExam.ts`](lib/questions/createExam.ts)). La selección
intenta balancear temas, evita duplicados y excluye preguntas `reference_only`.
La página `/test` se renderiza como `force-dynamic` para que cada visita
produzca un simulacro distinto.

## Question reports

Question reports are submitted through `/api/question-reports`.

Required env vars for remote saving:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

If these are missing, reports fall back to localStorage.

## Próximos pasos

- Motor de test: selección, navegación, corrección y temporizador.
- Persistencia de intentos y progreso (Supabase).
- Panel de administración para revisar y publicar preguntas (`draft` → `reviewed` → `published`).
- Modo estudio por tema y modo "preguntas más falladas".
