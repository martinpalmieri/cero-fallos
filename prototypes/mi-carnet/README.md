# Mi carnet design prototype (feedback #005)

Isolated, clickable prototype for owner review. **Not part of the app**: nothing
under `app/` imports it and it is not in the Next.js build. It never touches
Supabase, auth, analytics, localStorage or sessionStorage.

```sh
node prototypes/mi-carnet/build.mjs   # → prototypes/mi-carnet/dist/index.html (git-ignored)
```

Open `dist/index.html` in a browser. The dark toolbar switches between six
synthetic learners (`src/fixtures.ts`, all valid under `validateJourney`) and
simulates save failures (offline, conflict, expired session, slow).

It reuses the real `lib/mi-carnet` schema and calculations, `newEntry`,
`BrandMark`, `buttonClass` and the `app/globals.css` tokens. Proposed
presentation logic lives in `src/situation.ts`; see
`docs/mi-carnet-redesign-proposal.md` for the design rationale and mapping.
