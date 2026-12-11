import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../lib/mi-carnet/municipalities.json" with { type: "json" };
import {
  isKnownMunicipality,
  isKnownProvince,
  normalizePlace,
  provinceNames,
  provinces,
  searchMunicipalities,
  searchPlaces,
  toMunicipalities,
} from "../lib/mi-carnet/locations.ts";

const all = toMunicipalities(data.municipalities);

test("the INE list is complete and consistent with the inline provinces", () => {
  assert.equal(Object.keys(provinces).length, 52);
  assert.deepEqual(provinces, data.provinces);
  assert.equal(all.length, 8132);
  assert.equal(new Set(all.map((m) => m.code)).size, all.length);
  for (const m of all) {
    assert.match(m.code, /^\d{5}$/);
    assert.ok(m.province, m.code);
    assert.ok(m.name.length > 0 && m.name.length <= 120, m.code);
  }
  assert.equal(provinceNames.length, 52);
});

test("search ignores accents, case and apostrophes", () => {
  assert.equal(normalizePlace("  Alcalá  de HENARES "), "alcala de henares");
  const names = searchMunicipalities(all, "alcala", null).map(
    (m) => `${m.name} (${m.province})`,
  );
  assert.ok(names.includes("Alcalá de Henares (Madrid)"));
  assert.ok(names.includes("Alcalá la Real (Jaén)"));
  assert.ok(names.includes("Alcalá de Guadaíra (Sevilla)"));
  assert.ok(searchMunicipalities(all, "lhospitalet", null).length === 0);
  assert.equal(
    searchMunicipalities(all, "l'hospitalet", null)[0].name,
    "L'Hospitalet de Llobregat",
  );
});

test("co-official names are found by either form", () => {
  assert.equal(
    searchMunicipalities(all, "san sebastian", "Gipuzkoa")[0].name,
    "Donostia/San Sebastián",
  );
  assert.equal(
    searchMunicipalities(all, "donostia", null)[0].name,
    "Donostia/San Sebastián",
  );
  assert.equal(
    searchMunicipalities(all, "mondragon", null)[0].name,
    "Arrasate/Mondragón",
  );
  assert.deepEqual(
    searchPlaces(
      provinceNames.map((name) => ({ name })),
      "alava",
    ).map((p) => p.name),
    ["Araba/Álava"],
  );
});

test("a province narrows results and names are validated per province", () => {
  const sevilla = searchMunicipalities(all, "dos", "Sevilla");
  assert.ok(sevilla.every((m) => m.province === "Sevilla"));
  assert.equal(sevilla[0].name, "Dos Hermanas");
  assert.equal(isKnownMunicipality(all, "Dos Hermanas", "Sevilla"), true);
  assert.equal(isKnownMunicipality(all, "Dos Hermanas", "Madrid"), false);
  assert.equal(isKnownMunicipality(all, "Málaga sintética", null), false);
  assert.equal(isKnownProvince("Sevilla"), true);
  assert.equal(isKnownProvince("Sevila"), false);
});

test("exact names rank first, then prefixes, then substrings", () => {
  assert.equal(searchMunicipalities(all, "madrid", null)[0].name, "Madrid");
  assert.equal(searchMunicipalities(all, "leon", null)[0].name, "León");
  const names = searchMunicipalities(all, "hermanas", "Sevilla").map(
    (m) => m.name,
  );
  assert.deepEqual(names, ["Dos Hermanas"]);
});
