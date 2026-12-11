import type { ExchangeStatus, FactKey, GuideId, GuideLocale } from "./types";

/**
 * Common facts for the foreign licence guides, from the verified fact matrix
 * of the editorial brief (sources checked 2026-12-11). The copy refers to
 * these by key, so a fee or date change is made here once.
 */

/** Date the official sources were last checked. Drives "Last reviewed" and sitemap lastmod. */
export const GUIDES_REVIEWED_AT = "2026-12-11";

type Fee = { amount: number; tariffCode: string };

export const FEES = {
  /** DGT tasa 2.3: exchange without tests. */
  exchange: { amount: 28.87, tariffCode: "2.3" },
  /** DGT tasa 2.1: ordinary new licence examination application. */
  exam: { amount: 94.05, tariffCode: "2.1" },
} as const satisfies Record<string, Fee>;

/** ISO dates (YYYY-MM-DD) and years. */
export const LEGAL_DATES = {
  "ukraine.agreement": "2010-10-31",
  /** Current EU extension of temporary protection (EU-UA-END). */
  "ukraine.protectionUntil": "2028-03-04",
  "morocco.agreement": "2004-06-08",
  "morocco.amendment": "2024-04-07",
  "argentina.agreement": "2002-07-31",
  "colombia.agreement": "2003-07-31",
  "peru.agreement": "2004-01-28",
  "uk.agreement": "2023-03-16",
  "venezuela.suspensionEffective": "2021-03-15",
  "venezuela.suspensionPublished": "2022-07-22",
} as const;

/**
 * Practical-guide facts (Wave 2 brief §1, sources checked 2026-12-11).
 * Durations are kept as numbers and rendered as the copy writes them, in
 * words, by `formatDuration`. Changing a number without its phrase throws.
 */
export const PRACTICAL_FACTS = {
  /** Medical fitness report validity (DGT-MED-90). */
  medicalReportValidityDays: 90,
  /** Provisional authorisation for the Ukrainian exchange, Spain only (DGT-UA). */
  provisionalUkraineMonths: 6,
  /** Indicative postal delivery after issuance is requested (DGT-TRACK-INFO). Not guaranteed. */
  deliveryEstimateMonths: 1.5,
  /** Contact the office when dispatched to Correos more than this many weeks ago (DGT-TRACK-INFO). */
  correosFollowUpWeeks: 2,
  /** MVS: some licences issued before this year have incomplete records (UA-CONFIRM). */
  ukraineIncompleteRecordsBeforeYear: 2014,
} as const;

type DurationKey = Extract<FactKey, `duration.${string}`>;

/** No Arabic practical guides exist, so there are no Arabic phrases to review. */
const DURATION_PHRASES: Record<DurationKey, { value: number; text: Record<"es" | "en" | "uk", string> }> = {
  "duration.provisionalUkraine": {
    value: 6,
    text: { es: "seis meses", en: "six months", uk: "шість місяців" },
  },
  "duration.deliveryEstimate": {
    value: 1.5,
    text: { es: "mes y medio", en: "a month and a half", uk: "півтора місяця" },
  },
  "duration.correosFollowUp": {
    value: 2,
    text: { es: "dos semanas", en: "two weeks", uk: "два тижні" },
  },
};

const DURATION_SOURCE: Record<DurationKey, number> = {
  "duration.provisionalUkraine": PRACTICAL_FACTS.provisionalUkraineMonths,
  "duration.deliveryEstimate": PRACTICAL_FACTS.deliveryEstimateMonths,
  "duration.correosFollowUp": PRACTICAL_FACTS.correosFollowUpWeeks,
};

export function formatDuration(key: DurationKey, locale: GuideLocale): string {
  const phrase = DURATION_PHRASES[key];
  if (phrase.value !== DURATION_SOURCE[key]) {
    throw new Error(`${key}: fact changed to ${DURATION_SOURCE[key]}; update its phrase`);
  }
  if (locale === "ar") throw new Error(`${key}: no Arabic phrase`);
  return phrase.text[locale];
}

/** Year of the Spain–Venezuela agreement, as stated in the supplied copy (not in the fact matrix). */
export const VENEZUELA_AGREEMENT_YEAR = 2005;

/** Exchange status per guide, from the fact matrix. Used for hub labels and CTA rules. */
export const EXCHANGE_STATUS: Record<GuideId, ExchangeStatus> = {
  hub: "general",
  exchange: "general",
  "exchange-appointment": "general",
  "ukraine-verification": "general",
  "exchange-documents": "general",
  "exchange-cost": "general",
  "medical-examination": "general",
  "provisional-licence": "general",
  "exchange-status": "general",
  "no-agreement": "general",
  eu: "eu",
  ukraine: "agreement",
  morocco: "agreement",
  argentina: "agreement",
  colombia: "agreement",
  peru: "agreement",
  "united-kingdom": "agreement",
  venezuela: "suspended",
};

const MONTHS: Record<GuideLocale, readonly string[]> = {
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  // Genitive forms, as used after a day number.
  uk: ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};

/**
 * Formats an ISO date the way the supplied copy writes it. Written by hand
 * instead of Intl so output (Latin digits in Arabic, "року" in Ukrainian)
 * does not depend on the ICU build of the server.
 */
export function formatGuideDate(iso: string, locale: GuideLocale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) throw new Error(`Invalid ISO date: ${iso}`);
  const year = match[1];
  const month = MONTHS[locale][Number(match[2]) - 1];
  const day = String(Number(match[3]));
  switch (locale) {
    case "es":
      return `${day} de ${month} de ${year}`;
    case "en":
      return `${day} ${month} ${year}`;
    case "uk":
      return `${day} ${month} ${year} року`;
    case "ar":
      return `${day} ${month} ${year}`;
  }
}

export function formatFee(amount: number, locale: GuideLocale): string {
  const decimal = amount.toFixed(2);
  const comma = decimal.replace(".", ",");
  switch (locale) {
    case "es":
      return `${comma} €`;
    case "en":
      return `€${decimal}`;
    case "uk":
      return `${comma} євро`;
    case "ar":
      return `${comma} يورو`;
  }
}

export function formatFact(key: FactKey, locale: GuideLocale): string {
  switch (key) {
    case "fee.exchange":
      return formatFee(FEES.exchange.amount, locale);
    case "fee.exam":
      return formatFee(FEES.exam.amount, locale);
    case "feeCode.exchange":
      return FEES.exchange.tariffCode;
    case "year.morocco.amendment":
      return LEGAL_DATES["morocco.amendment"].slice(0, 4);
    case "year.uk.agreement":
      return LEGAL_DATES["uk.agreement"].slice(0, 4);
    case "year.venezuela.agreement":
      return String(VENEZUELA_AGREEMENT_YEAR);
    case "year.ukraine.incompleteRecordsBefore":
      return String(PRACTICAL_FACTS.ukraineIncompleteRecordsBeforeYear);
    case "number.medicalReportValidityDays":
      return String(PRACTICAL_FACTS.medicalReportValidityDays);
    case "duration.provisionalUkraine":
    case "duration.deliveryEstimate":
    case "duration.correosFollowUp":
      return formatDuration(key, locale);
    default: {
      const dateKey = key.slice("date.".length) as keyof typeof LEGAL_DATES;
      return formatGuideDate(LEGAL_DATES[dateKey], locale);
    }
  }
}
