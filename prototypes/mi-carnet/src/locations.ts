// REPRESENTATIVE FIXTURE ONLY. The 52 province names follow the INE official
// list; municipalities are a small hand-picked sample chosen to exercise
// accents, bilingual names and ambiguous names. A full INE municipality list
// would be proposed separately (see the design proposal), not bundled here.
export const provinces = [
  "A Coruña", "Álava/Araba", "Albacete", "Alicante/Alacant", "Almería", "Asturias", "Ávila",
  "Badajoz", "Balears, Illes", "Barcelona", "Bizkaia", "Burgos", "Cáceres", "Cádiz", "Cantabria",
  "Castellón/Castelló", "Ceuta", "Ciudad Real", "Córdoba", "Cuenca", "Gipuzkoa", "Girona", "Granada",
  "Guadalajara", "Huelva", "Huesca", "Jaén", "La Rioja", "Las Palmas", "León", "Lleida", "Lugo",
  "Madrid", "Málaga", "Melilla", "Murcia", "Navarra", "Ourense", "Palencia", "Pontevedra", "Salamanca",
  "Santa Cruz de Tenerife", "Segovia", "Sevilla", "Soria", "Tarragona", "Teruel", "Toledo",
  "Valencia/València", "Valladolid", "Zamora", "Zaragoza",
];

export const municipalities: Array<[name: string, province: string]> = [
  ["Sevilla", "Sevilla"], ["Dos Hermanas", "Sevilla"], ["Alcalá de Guadaíra", "Sevilla"], ["Utrera", "Sevilla"],
  ["Alcalá de Henares", "Madrid"], ["Alcalá la Real", "Jaén"], ["Madrid", "Madrid"], ["Getafe", "Madrid"],
  ["Móstoles", "Madrid"], ["Villaviciosa de Odón", "Madrid"], ["Villanueva de la Cañada", "Madrid"],
  ["San Sebastián de los Reyes", "Madrid"], ["Donostia/San Sebastián", "Gipuzkoa"], ["Irun", "Gipuzkoa"],
  ["Villaviciosa", "Asturias"], ["Oviedo", "Asturias"], ["Gijón", "Asturias"],
  ["Villanueva de la Serena", "Badajoz"], ["Mérida", "Badajoz"], ["Badajoz", "Badajoz"],
  ["Málaga", "Málaga"], ["Vélez-Málaga", "Málaga"], ["Marbella", "Málaga"],
  ["València", "Valencia/València"], ["Torrent", "Valencia/València"], ["Gandia", "Valencia/València"],
  ["Alicante/Alacant", "Alicante/Alacant"], ["Elche/Elx", "Alicante/Alacant"],
  ["Castellón de la Plana/Castelló de la Plana", "Castellón/Castelló"],
  ["A Coruña", "A Coruña"], ["Santiago de Compostela", "A Coruña"], ["Ferrol", "A Coruña"],
  ["Lugo", "Lugo"], ["Vigo", "Pontevedra"], ["Barcelona", "Barcelona"], ["L'Hospitalet de Llobregat", "Barcelona"],
  ["Santa Cruz de Tenerife", "Santa Cruz de Tenerife"], ["San Cristóbal de La Laguna", "Santa Cruz de Tenerife"],
  ["Las Palmas de Gran Canaria", "Las Palmas"], ["Zaragoza", "Zaragoza"], ["Cádiz", "Cádiz"], ["Jerez de la Frontera", "Cádiz"],
  ["Córdoba", "Córdoba"], ["Granada", "Granada"], ["Murcia", "Murcia"], ["Cartagena", "Murcia"],
  ["Palma", "Balears, Illes"], ["Bilbao", "Bizkaia"], ["Vitoria-Gasteiz", "Álava/Araba"], ["Logroño", "La Rioja"],
];

/** Accent- and case-insensitive key; "/" bilingual parts searchable separately. */
export const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’']/g, "'").trim();

export function matches(name: string, query: string): boolean {
  const q = norm(query);
  if (!q) return true;
  return norm(name).split(/[\s/,-]+/).some((w) => w.startsWith(q)) || norm(name).includes(q);
}
export const isKnownProvince = (v: string | null) => !!v && provinces.includes(v);
export const isKnownMunicipality = (v: string | null, province: string | null) =>
  !!v && municipalities.some(([m, p]) => m === v && (!province || p === province));
