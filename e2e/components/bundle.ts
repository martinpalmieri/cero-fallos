import ts from "typescript";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve as resolvePath } from "node:path";
import { existsSync } from "node:fs";

/**
 * Builds one self-contained HTML page that mounts a real client component
 * with the real React and react-dom, for component-level browser tests
 * without a server, login or extra dependencies. Local .ts/.tsx files are
 * transpiled with the project's TypeScript; packages are loaded from
 * node_modules as CommonJS behind a tiny in-page `require`.
 */
const root = resolvePath(__dirname, "../..");

function resolveFrom(from: string, spec: string): string {
  if (spec.startsWith("@/")) spec = resolvePath(root, spec.slice(2));
  else if (spec.startsWith(".")) spec = resolvePath(dirname(from), spec);
  else return createRequire(from).resolve(spec);
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"])
    if (existsSync(spec + ext) && !spec.endsWith("/") && (ext || /\.\w+$/.test(spec)))
      return spec + ext;
  throw new Error(`Cannot resolve ${spec}`);
}

function compile(file: string): string {
  const source = readFileSync(file, "utf8");
  if (file.endsWith(".json")) return `module.exports = ${source};`;
  if (/\.tsx?$/.test(file))
    return ts.transpileModule(source, {
      fileName: file,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText;
  return source;
}

export function componentPage(entry: string): string {
  const ids = new Map<string, number>();
  const modules: string[] = [];
  const visit = (file: string): number => {
    const known = ids.get(file);
    if (known !== undefined) return known;
    const id = ids.size;
    ids.set(file, id);
    modules.push("");
    // Large data files that a component only loads on demand stay out.
    const code = file.endsWith("municipalities.json")
      ? "module.exports = [];"
      : compile(file);
    const map: Record<string, number> = {};
    for (const [, spec] of code.matchAll(/require\(["']([^"']+)["']\)/g))
      map[spec] = visit(resolveFrom(file, spec));
    modules[id] =
      `[function (module, exports, require) {\n${code}\n}, ${JSON.stringify(map)}]`;
    return id;
  };
  const start = visit(resolvePath(root, entry));
  return `<!doctype html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><div id="root"></div><script>
var process = { env: { NODE_ENV: "development" } };
var __defs = [${modules.join(",\n")}];
var __cache = {};
function __load(id) {
  if (__cache[id]) return __cache[id].exports;
  var module = (__cache[id] = { exports: {} });
  var def = __defs[id];
  def[0](module, module.exports, function (spec) {
    if (!(spec in def[1])) throw new Error("Unbundled module " + spec);
    return __load(def[1][spec]);
  });
  return module.exports;
}
__load(${start});
</script></body></html>`;
}
