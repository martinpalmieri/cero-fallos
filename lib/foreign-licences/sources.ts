import type { Citation, GuideLocale, SourceId } from "./types";

/**
 * Official sources from the editorial brief's catalogue. Internal ids are
 * never shown to readers: each source renders as a descriptive, localised
 * link. Ukrainian and Arabic labels exist only for the sources their pages
 * cite; they name the authority in that language and keep the official
 * Spanish page title so readers can find the form (tests enforce coverage).
 *
 * SEO-LOCALE and SEO-MULTI from the brief are implementation references,
 * not reader-facing sources, so they are not listed here.
 */
export type OfficialSource = {
  url: string;
  /** Locale-specific URL when an official text exists in that language. */
  urlByLocale?: Partial<Record<GuideLocale, string>>;
  label: Partial<Record<GuideLocale, string>> & { es: string; en: string };
};

const DGT_UK = "Головне управління дорожнього руху Іспанії (DGT)";
const DGT_AR = "المديرية العامة للمرور في إسبانيا (DGT)";

export const SOURCES: Record<SourceId, OfficialSource> = {
  RGC: {
    url: "https://www.boe.es/eli/es/rd/2009/05/08/818/con",
    label: {
      es: "Reglamento General de Conductores (Real Decreto 818/2009)",
      en: "Spanish General Driver Regulations (Real Decreto 818/2009)",
      uk: "Загальні правила щодо водіїв Іспанії (Real Decreto 818/2009)",
      ar: "اللائحة العامة للسائقين في إسبانيا (Real Decreto 818/2009)",
    },
  },
  "DGT-VALID": {
    url: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/permisos-extranjeros-y-de-fuerzas-y-cuerpos-de-seguridad/permisos-validos-para-conducir-en-espana/index.html",
    label: {
      es: "DGT: permisos válidos para conducir en España",
      en: "DGT: licences valid for driving in Spain",
      ar: `${DGT_AR}: Permisos válidos para conducir en España`,
    },
  },
  "DGT-LIST": {
    url: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/permisos-extranjeros-y-de-fuerzas-y-cuerpos-de-seguridad/canjes-de-permisos/paises-con-convenio-de-canjes",
    label: {
      es: "DGT: países con convenio de canje",
      en: "DGT: countries with an exchange agreement",
      uk: `${DGT_UK}: Países con convenio de canje`,
      ar: `${DGT_AR}: Países con convenio de canje`,
    },
  },
  "DGT-SEDE": {
    url: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros",
    label: {
      es: "Sede electrónica de la DGT: canjes de permisos extranjeros",
      en: "DGT online office: foreign licence exchanges",
      ar: `${DGT_AR}: Canjes de permisos extranjeros`,
    },
  },
  "DGT-ARPE": {
    url: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros/extracomunitarios/canje-paises-G3-SL-CP/",
    label: {
      es: "Sede electrónica de la DGT: canje de permisos de Argentina, Perú y Uruguay",
      en: "DGT online office: exchange for Argentina, Peru and Uruguay",
    },
  },
  "DGT-MACO": {
    url: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros/extracomunitarios/canje-paises-G4-CL-CP/index.html",
    label: {
      es: "Sede electrónica de la DGT: canje con verificación previa (Marruecos, Colombia)",
      en: "DGT online office: exchange with prior verification (Morocco, Colombia)",
      ar: `${DGT_AR}: Canje de permisos (Marruecos)`,
    },
  },
  "DGT-DIGITAL": {
    url: "https://www.dgt.es/comunicacion/notas-de-prensa/20250520-dgt-servicio-de-canje-digital-de-permisos-de-conduccion/",
    label: {
      es: "DGT: servicio de canje digital de permisos de conducción",
      en: "DGT: digital licence exchange service",
      ar: `${DGT_AR}: Servicio de canje digital`,
    },
  },
  "DGT-UA": {
    url: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros/extracomunitarios/canje-paises-G3-SL-CP-UC/?pais=ua",
    label: {
      es: "Sede electrónica de la DGT: canje de permisos de Ucrania",
      en: "DGT online office: exchange of Ukrainian licences",
      uk: `${DGT_UK}: Canje de permisos de Ucrania`,
    },
  },
  "EU-UA": {
    url: "https://eur-lex.europa.eu/eli/reg/2022/1280/oj/eng",
    urlByLocale: {
      es: "https://www.boe.es/buscar/doc.php?id=DOUE-L-2022-81125",
    },
    label: {
      es: "Reglamento (UE) 2022/1280",
      en: "Regulation (EU) 2022/1280",
      uk: "Регламент (ЄС) 2022/1280",
      ar: "اللائحة الأوروبية 2022/1280",
    },
  },
  "EU-UA-END": {
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A02026D1912-20260804",
    label: {
      es: "Decisión de Ejecución (UE) 2026/1912 del Consejo",
      en: "Council Implementing Decision (EU) 2026/1912",
      uk: "Імплементаційне рішення Ради (ЄС) 2026/1912",
    },
  },
  "DGT-GB": {
    url: "https://sede.dgt.gob.es/es/permisos-de-conducir/canjes-de-permisos/canjes-de-permisos-extranjeros/extracomunitarios/canje-paises-G1-SL-SP-UK/",
    label: {
      es: "Sede electrónica de la DGT: canje de permisos del Reino Unido",
      en: "DGT online office: exchange of UK licences",
    },
  },
  "BOE-GB": {
    url: "https://www.boe.es/eli/es/ai/2023/03/15/(1)",
    label: {
      es: "BOE: acuerdo entre España y el Reino Unido sobre permisos de conducción (2023)",
      en: "BOE: Spain–UK driving licence agreement (2023)",
    },
  },
  "GOV-GB": {
    url: "https://www.gov.uk/guidance/living-in-spain",
    label: {
      es: "GOV.UK: Living in Spain (en inglés)",
      en: "GOV.UK: Living in Spain",
    },
  },
  "GB-CODE": {
    url: "https://www.gov.uk/view-driving-licence",
    label: {
      es: "GOV.UK: View or share your driving licence information (DVLA, en inglés)",
      en: "GOV.UK: View or share your driving licence information (DVLA)",
    },
  },
  "NI-CODE": {
    url: "https://www.nidirect.gov.uk/services/view-or-share-your-driving-licence-information",
    label: {
      es: "nidirect: View or share your driving licence information (DVA, en inglés)",
      en: "nidirect: View or share your driving licence information (DVA)",
    },
  },
  "BOE-VE": {
    url: "https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12160",
    label: {
      es: "BOE: suspensión del acuerdo de canje con Venezuela",
      en: "BOE: suspension of the Spain–Venezuela exchange agreement",
    },
  },
  "DGT-EU": {
    url: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/permisos-extranjeros-y-de-fuerzas-y-cuerpos-de-seguridad/canjes-de-permisos/canjes-de-permisos-extranjeros/canje-de-permisos-de-paises-de-la-union-europea-y-el-espacio-economico-europeo/",
    label: {
      es: "DGT: canje de permisos de la Unión Europea y el EEE",
      en: "DGT: exchange of EU and EEA licences",
    },
  },
  "EU-RECOGNITION": {
    url: "https://europa.eu/youreurope/citizens/vehicles/driving-licence/driving-licence-exchange-recognition/index_en.htm",
    label: {
      es: "Tu Europa: reconocimiento y canje del permiso de conducir",
      en: "Your Europe: driving licence recognition and exchange",
    },
  },
  "DGT-NEW": {
    url: "https://www.dgt.es/nuestros-servicios/permisos-de-conducir/obtener-un-nuevo-permiso-de-conducir/requisitos-preparacion-y-presentacion-a-examen/",
    label: {
      es: "DGT: requisitos para obtener un nuevo permiso de conducir",
      en: "DGT: requirements for a new driving licence",
    },
  },
};

export function sourceUrl(id: SourceId, locale: GuideLocale): string {
  const source = SOURCES[id];
  return source.urlByLocale?.[locale] ?? source.url;
}

export function sourceLabel(id: SourceId, locale: GuideLocale): string {
  const label = SOURCES[id].label[locale];
  if (!label) throw new Error(`Missing ${locale} label for source ${id}`);
  return label;
}

/** Host shown beside a source link, e.g. "sede.dgt.gob.es". */
export function sourceHost(id: SourceId, locale: GuideLocale): string {
  return new URL(sourceUrl(id, locale)).host.replace(/^www\./, "");
}

export function formatArticles(articles: string, locale: GuideLocale): string {
  const plural = /[–-]/.test(articles) || articles.includes(",");
  switch (locale) {
    case "es":
    case "en":
      return `${plural ? "arts." : "art."} ${articles}`;
    case "uk":
      return `ст. ${articles}`;
    case "ar":
      return `${plural ? "المواد" : "المادة"} ${articles}`;
  }
}

export function citationLabel(citation: Citation, locale: GuideLocale): string {
  const base = sourceLabel(citation.id, locale);
  return citation.articles ? `${base}, ${formatArticles(citation.articles, locale)}` : base;
}
