// Builds the Mi carnet design prototype into ONE self-contained HTML file.
// Not part of the Next.js app or its build: nothing under app/ imports it.
//
//   node prototypes/mi-carnet/build.mjs
//
// Uses the repo's own React, Tailwind tokens (app/globals.css) and pure
// Mi carnet domain code (lib/mi-carnet). esbuild is run through npx so the
// project gains no dependency.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const dist = join(here, "dist");
mkdirSync(dist, { recursive: true });

execFileSync(
  "npx",
  [
    "-y",
    "esbuild@0.25.10",
    join(here, "src/main.tsx"),
    "--bundle",
    "--minify",
    "--format=iife",
    "--jsx=automatic",
    "--target=es2020",
    `--alias:@=${root}`,
    `--alias:next/link=${join(here, "src/shims/link.tsx")}`,
    "--define:process.env.NODE_ENV=\"production\"",
    `--outfile=${join(dist, "app.js")}`,
  ],
  { stdio: "inherit", cwd: root },
);

const require = createRequire(join(root, "package.json"));
const tailwind = require("@tailwindcss/postcss");
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))(
  "postcss",
);
const cssIn = readFileSync(join(here, "src/styles.css"), "utf8");
const { css } = await postcss([tailwind({ base: here, optimize: true })]).process(
  cssIn,
  { from: join(here, "src/styles.css") },
);

const js = readFileSync(join(dist, "app.js"), "utf8").replace(
  /<\/script/gi,
  "<\\/script",
);
const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mi carnet prototipo</title>
<meta name="claude:search" content="Interactive design prototype of Mi carnet, a private driving-licence journal for Spanish learners. Switch between sample learners to see the summary, expenses, practice lessons, history, guided onboarding, entry forms and confirmation dialogs. Warm neutral app screens with yellow actions, similar to a personal finance or journal app.">
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style>
</head>
<body>
<div id="root"><p style="padding:24px;font-family:system-ui">Cargando el prototipo…</p></div>
<script>${js}</script>
</body>
</html>
`;
writeFileSync(join(dist, "index.html"), html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
