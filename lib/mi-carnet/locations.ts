// Spanish provinces and municipalities for the tracker's location search.
// Names are the official INE names, including co-official forms such as
// "Donostia/San Sebastián". The 52 provinces are small enough to ship inline;
// the ~8,100 municipalities live in municipalities.json and are loaded on
// demand by loadMunicipalities(), so they never enter the main bundle.
// Regenerate the JSON with scripts/build-ine-municipalities.mjs.

export const provinces: Readonly<Record<string, string>> = {
  "01": "Araba/Álava",
  "02": "Albacete",
  "03": "Alicante/Alacant",
  "04": "Almería",
  "05": "Ávila",
  "06": "Badajoz",
  "07": "Illes Balears",
  "08": "Barcelona",
  "09": "Burgos",
  "10": "Cáceres",
  "11": "Cádiz",
  "12": "Castellón/Castelló",
  "13": "Ciudad Real",
  "14": "Córdoba",
  "15": "A Coruña",
  "16": "Cuenca",
  "17": "Girona",
  "18": "Granada",
  "19": "Guadalajara",
  "20": "Gipuzkoa",
  "21": "Huelva",
  "22": "Huesca",
  "23": "Jaén",
  "24": "León",
  "25": "Lleida",
  "26": "La Rioja",
  "27": "Lugo",
  "28": "Madrid",
  "29": "Málaga",
  "30": "Murcia",
  "31": "Navarra",
  "32": "Ourense",
  "33": "Asturias",
  "34": "Palencia",
  "35": "Las Palmas",
  "36": "Pontevedra",
  "37": "Salamanca",
  "38": "Santa Cruz de Tenerife",
  "39": "Cantabria",
  "40": "Segovia",
  "41": "Sevilla",
  "42": "Soria",
  "43": "Tarragona",
  "44": "Teruel",
  "45": "Toledo",
  "46": "Valencia/València",
  "47": "Valladolid",
  "48": "Bizkaia",
  "49": "Zamora",
  "50": "Zaragoza",
  "51": "Ceuta",
  "52": "Melilla",
};

export type Municipality = { code: string; name: string; province: string };

/** Accent-, case- and apostrophe-insensitive search key. */
export function normalizePlace(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export const provinceNames = Object.keys(provinces)
  .sort()
  .map((code) => provinces[code])
  .sort((a, b) => normalizePlace(a).localeCompare(normalizePlace(b), "es"));

export const isKnownProvince = (value: string | null): boolean =>
  !!value && Object.values(provinces).includes(value);

export function toMunicipalities(
  rows: ReadonlyArray<readonly [string, string]>,
): Municipality[] {
  return rows.map(([code, name]) => ({
    code,
    name,
    province: provinces[code.slice(0, 2)] ?? "",
  }));
}

let cache: Promise<Municipality[]> | null = null;
/** Loads the full INE list once per page, on first use. */
export function loadMunicipalities(): Promise<Municipality[]> {
  cache ??= import("./municipalities.json").then((data) =>
    toMunicipalities(
      (data.default ?? data).municipalities as Array<[string, string]>,
    ),
  );
  cache.catch(() => {
    cache = null; // Allow a retry after a failed chunk load.
  });
  return cache;
}

/**
 * How well a name matches a query: 0 = same name (or one co-official form),
 * 1 = name starts with it, 2 = a word or co-official form starts with it,
 * 3 = contains it, -1 = no match.
 */
export function placeScore(name: string, query: string): number {
  const q = normalizePlace(query);
  if (!q) return 0;
  const n = normalizePlace(name);
  const forms = n.split("/").map((part) => part.trim());
  if (forms.includes(q)) return 0;
  if (n.startsWith(q)) return 1;
  if (forms.some((form) => form.startsWith(q))) return 2;
  if (n.split(/[\s/,()'-]+/).some((word) => word.startsWith(q))) return 2;
  return n.includes(q) ? 3 : -1;
}

export function searchPlaces<T extends { name: string }>(
  list: readonly T[],
  query: string,
  limit = 50,
): T[] {
  const scored: Array<[number, T]> = [];
  for (const item of list) {
    const score = placeScore(item.name, query);
    if (score >= 0) scored.push([score, item]);
  }
  return scored
    .sort(
      (a, b) =>
        a[0] - b[0] ||
        normalizePlace(a[1].name).localeCompare(
          normalizePlace(b[1].name),
          "es",
        ),
    )
    .slice(0, limit)
    .map(([, item]) => item);
}

export function searchMunicipalities(
  list: readonly Municipality[],
  query: string,
  province: string | null,
  limit = 50,
): Municipality[] {
  const pool = province ? list.filter((m) => m.province === province) : list;
  return searchPlaces(pool, query, limit);
}

/** True when the municipality exists in the INE list (and in that province). */
export function isKnownMunicipality(
  list: readonly Municipality[],
  name: string | null,
  province: string | null,
): boolean {
  return (
    !!name &&
    list.some((m) => m.name === name && (!province || m.province === province))
  );
}
