import type { ExchangeStatus, GuideLocale } from "./types";

/**
 * Article shell strings. The first block is from the brief's localised
 * interface table; the second block (marked) was added for this shell and
 * needs the same native-speaker review as the Ukrainian and Arabic copy.
 */
export type GuideUiStrings = {
  language: string;
  lastReviewed: string;
  officialSources: string;
  dgtProcedure: string;
  relatedGuides: string;
  generalInformation: string;
  practiceCta: string;
  // Added for the shell (not in the brief's table):
  languageName: string;
  sourceSingular: string;
  sourcePlural: string;
  breadcrumbLabel: string;
  openGraphLocale: string;
};

export const GUIDE_UI: Record<GuideLocale, GuideUiStrings> = {
  es: {
    language: "Idioma",
    lastReviewed: "Última revisión",
    officialSources: "Fuentes oficiales",
    dgtProcedure: "Trámite oficial de la DGT",
    relatedGuides: "Otras guías",
    generalInformation: "Información general. La DGT confirma los requisitos de tu caso.",
    practiceCta: "Practicar el teórico gratis (en español)",
    languageName: "Español",
    sourceSingular: "Fuente",
    sourcePlural: "Fuentes",
    breadcrumbLabel: "Miga de pan",
    openGraphLocale: "es_ES",
  },
  en: {
    language: "Language",
    lastReviewed: "Last reviewed",
    officialSources: "Official sources",
    dgtProcedure: "Official DGT procedure",
    relatedGuides: "Related guides",
    generalInformation: "General information. The DGT confirms the requirements for your case.",
    practiceCta: "Practise the theory test for free (in Spanish)",
    languageName: "English",
    sourceSingular: "Source",
    sourcePlural: "Sources",
    breadcrumbLabel: "Breadcrumb",
    openGraphLocale: "en_GB",
  },
  uk: {
    language: "Мова",
    lastReviewed: "Остання перевірка",
    officialSources: "Офіційні джерела",
    dgtProcedure: "Офіційна процедура DGT",
    relatedGuides: "Інші посібники",
    generalInformation: "Загальна інформація. Вимоги у вашому випадку уточнюйте в DGT.",
    practiceCta: "Безкоштовно тренуватися до теоретичного іспиту (іспанською)",
    languageName: "Українська",
    sourceSingular: "Джерело",
    sourcePlural: "Джерела",
    breadcrumbLabel: "Навігаційний ланцюжок",
    openGraphLocale: "uk_UA",
  },
  ar: {
    language: "اللغة",
    lastReviewed: "آخر مراجعة",
    officialSources: "المصادر الرسمية",
    dgtProcedure: "الإجراء الرسمي لدى DGT",
    relatedGuides: "أدلة أخرى",
    generalInformation: "معلومات عامة. تحقق من شروط حالتك لدى المديرية العامة للمرور.",
    practiceCta: "التدرّب مجاناً على الامتحان النظري (بالإسبانية)",
    languageName: "العربية",
    sourceSingular: "المصدر",
    sourcePlural: "المصادر",
    breadcrumbLabel: "مسار التنقل",
    openGraphLocale: "ar_MA",
  },
};

export const GUIDE_DIR: Record<GuideLocale, "ltr" | "rtl"> = {
  es: "ltr",
  en: "ltr",
  uk: "ltr",
  ar: "rtl",
};

/** Hub card tags (hub exists in ES and EN only). Derived from the fact matrix. */
export const HUB_STATUS_LABELS: Record<"es" | "en", Record<Exclude<ExchangeStatus, "general">, string>> = {
  es: {
    eu: "Válido mientras esté en vigor",
    agreement: "Permiso B: canje sin examen",
    suspended: "Canje suspendido",
  },
  en: {
    eu: "Recognised while valid",
    agreement: "Category B: exchange without a test",
    suspended: "Exchange suspended",
  },
};

/** `practical` was added with the Wave 2 guides (not in a brief table). */
export const HUB_HEADINGS: Record<"es" | "en", { general: string; countries: string; practical: string }> = {
  es: { general: "Guías generales", countries: "Por país emisor", practical: "Guías prácticas del canje" },
  en: { general: "General guides", countries: "By issuing country", practical: "Practical exchange guides" },
};
