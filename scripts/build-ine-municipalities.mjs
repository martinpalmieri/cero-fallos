// Builds lib/mi-carnet/municipalities.json from the INE municipality list.
//
// Source: "Relación de municipios y sus códigos por provincias", Instituto
// Nacional de Estadística (INE), CC BY 4.0. We read the INE-derived table that
// ships, as plain data, in the `spain-postal-codes` npm package
// (packages/npm/data.js, MIT). The file is parsed as text and never executed,
// and the package is not a dependency of this project.
//
// Usage:
//   curl -sO https://registry.npmjs.org/spain-postal-codes/-/spain-postal-codes-1.0.1.tgz
//   tar xzf spain-postal-codes-1.0.1.tgz
//   node scripts/build-ine-municipalities.mjs package/data.js
import { readFileSync, writeFileSync } from "node:fs";

const source = process.argv[2];
if (!source) throw new Error("Pass the path to spain-postal-codes data.js");
const text = readFileSync(source, "utf8");
const grab = (name, open, close) => {
  const match = text.match(
    new RegExp(`export const ${name} = (\\${open}[\\s\\S]*?\\${close});`),
  );
  if (!match) throw new Error(`${name} not found`);
  return JSON.parse(match[1]);
};
const meta = grab("META", "{", "}");
const provinces = grab("PROVINCIAS", "{", "}");
const rows = grab("MUNICIPIOS", "[", "]");

const municipalities = rows
  .map(([code, name]) => [code, name])
  .sort((a, b) => a[0].localeCompare(b[0]));
const codes = new Set(municipalities.map(([code]) => code));
if (codes.size !== municipalities.length) throw new Error("Duplicate codes");
for (const [code, name] of municipalities) {
  if (!/^\d{5}$/.test(code)) throw new Error(`Bad code ${code}`);
  if (!provinces[code.slice(0, 2)]) throw new Error(`No province ${code}`);
  if (!name || name.length > 120) throw new Error(`Bad name ${code}`);
}
if (Object.keys(provinces).length !== 52)
  throw new Error("Expected 52 provinces");
if (municipalities.length < 8000)
  throw new Error("Municipality list too short");

const out = {
  source:
    "INE, Relación de municipios y sus códigos por provincias (CC BY 4.0)",
  period: meta.period,
  provinces: Object.fromEntries(
    Object.entries(provinces).sort((a, b) => a[0].localeCompare(b[0])),
  ),
  municipalities,
};
writeFileSync(
  new URL("../lib/mi-carnet/municipalities.json", import.meta.url),
  JSON.stringify(out) + "\n",
);
console.log(`${municipalities.length} municipalities, period ${meta.period}`);
