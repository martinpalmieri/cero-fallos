/**
 * Types for the foreign driving licence guides (/carnet-extranjero and its
 * English, Ukrainian and Arabic editions).
 *
 * Editorial copy lives in `content/<locale>.ts` as plain data so it can be
 * reviewed line by line and tested without rendering. Fees, legal dates and
 * official URLs never appear as literals in the copy: the copy points at
 * `FactKey`s and `SourceId`s, which are resolved from `facts.ts` and
 * `sources.ts`.
 */

export const GUIDE_LOCALES = ["es", "en", "uk", "ar"] as const;
export type GuideLocale = (typeof GUIDE_LOCALES)[number];

/**
 * Content ids. The brief's short ids are noted where they differ, because
 * its `ar` (Argentina) and `gb` would collide with the Arabic and Ukrainian
 * language codes in code review.
 */
export const GUIDE_IDS = [
  "hub",
  "exchange",
  "eu",
  "no-agreement",
  "ukraine", // brief: ua
  "morocco", // brief: ma
  "argentina", // brief: ar
  "colombia", // brief: co
  "peru", // brief: pe
  "united-kingdom", // brief: gb
  "venezuela", // brief: ve
] as const;
export type GuideId = (typeof GUIDE_IDS)[number];

export type SourceId =
  | "RGC"
  | "DGT-VALID"
  | "DGT-LIST"
  | "DGT-SEDE"
  | "DGT-ARPE"
  | "DGT-MACO"
  | "DGT-DIGITAL"
  | "DGT-UA"
  | "EU-UA"
  | "EU-UA-END"
  | "DGT-GB"
  | "BOE-GB"
  | "GOV-GB"
  | "GB-CODE"
  | "NI-CODE"
  | "BOE-VE"
  | "DGT-EU"
  | "EU-RECOGNITION"
  | "DGT-NEW";

export type FactKey =
  | "fee.exchange"
  | "fee.exam"
  | "feeCode.exchange"
  | "date.ukraine.agreement"
  | "date.ukraine.protectionUntil"
  | "date.morocco.agreement"
  | "year.morocco.amendment"
  | "date.argentina.agreement"
  | "date.colombia.agreement"
  | "date.peru.agreement"
  | "date.uk.agreement"
  | "year.uk.agreement"
  | "year.venezuela.agreement"
  | "date.venezuela.suspensionEffective"
  | "date.venezuela.suspensionPublished";

/** Inline rich text. Plain strings are rendered as text, never as HTML. */
export type Inline =
  | string
  | { strong: Inline[] }
  /** A fee, date or year from facts.ts, formatted for the page locale. */
  | { fact: FactKey }
  /** Link to another guide in the same language. */
  | { guide: GuideId; text: string }
  /** Link to an official source, beside the claim it supports. */
  | { source: SourceId; text: string }
  /** Mixed-script term (Cl@ve, DGT, B) isolated from the surrounding text direction. */
  | { term: string };

export type Citation = {
  id: SourceId;
  /** Article locator, digits only: "21–23" or "3". */
  articles?: string;
};

export type Block =
  | { kind: "p"; text: Inline[] }
  | { kind: "h2"; text: string }
  | { kind: "ul"; items: Inline[][] }
  | { kind: "ol"; items: Inline[][] }
  | { kind: "cite"; refs: Citation[] };

export type GuideCta =
  /** Official DGT procedure for this case (exchange is possible). */
  | { kind: "official"; source: SourceId }
  /** Cero Fallos theory practice, labelled with its real language (Spanish). */
  | { kind: "practice" };

export type GuideEdition = {
  guide: GuideId;
  locale: GuideLocale;
  /** H1 and base of the <title>. */
  title: string;
  description: string;
  /** Short name used in breadcrumbs, cards and related links. */
  shortLabel: string;
  /** Direct answer shown first, under the H1. */
  answer: Block[];
  body: Block[];
  /** Hub only: blocks rendered after the country picker. */
  appendix?: Block[];
  primaryCta?: GuideCta;
  secondaryCta?: GuideCta;
  related: GuideId[];
};

/** Hub cards. `exchange` is from the fact matrix, not from page copy. */
export type ExchangeStatus = "eu" | "agreement" | "suspended" | "general";
