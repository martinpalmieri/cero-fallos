import { AR_EDITIONS } from "./content/ar";
import { EN_EDITIONS } from "./content/en";
import { ES_EDITIONS } from "./content/es";
import { EN_PRACTICAL_EDITIONS } from "./content/practical-en";
import { ES_PRACTICAL_EDITIONS } from "./content/practical-es";
import { UK_PRACTICAL_EDITIONS } from "./content/practical-uk";
import { UK_EDITIONS } from "./content/uk";
import { GUIDE_ROUTES, guideLocales, guidePath } from "./routes";
import type { Block, GuideEdition, GuideId, GuideLocale, Inline, SourceId } from "./types";

const EDITIONS: Record<GuideLocale, Partial<Record<GuideId, GuideEdition>>> = {
  es: { ...ES_EDITIONS, ...ES_PRACTICAL_EDITIONS },
  en: { ...EN_EDITIONS, ...EN_PRACTICAL_EDITIONS },
  uk: { ...UK_EDITIONS, ...UK_PRACTICAL_EDITIONS },
  ar: AR_EDITIONS,
};

export function getEdition(guide: GuideId, locale: GuideLocale): GuideEdition | undefined {
  if (!GUIDE_ROUTES[guide][locale]) return undefined;
  return EDITIONS[locale][guide];
}

export function requireEdition(guide: GuideId, locale: GuideLocale): GuideEdition {
  const edition = getEdition(guide, locale);
  if (!edition) throw new Error(`No ${locale} edition for ${guide}`);
  return edition;
}

/** Every edition the site serves, one per route in the manifest. */
export function allEditions(): GuideEdition[] {
  return (Object.keys(GUIDE_ROUTES) as GuideId[]).flatMap((guide) =>
    guideLocales(guide).map((locale) => requireEdition(guide, locale)),
  );
}

/** hreflang map: only editions that exist, plus x-default → Spanish. */
export function hreflangAlternates(guide: GuideId): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of guideLocales(guide)) {
    languages[locale] = guidePath(guide, locale) as string;
  }
  languages["x-default"] = GUIDE_ROUTES[guide].es;
  return languages;
}

function inlineSources(inline: Inline, out: Set<SourceId>) {
  if (typeof inline === "string") return;
  if ("strong" in inline) inline.strong.forEach((child) => inlineSources(child, out));
  else if ("source" in inline) out.add(inline.source);
}

function blockSources(block: Block, out: Set<SourceId>) {
  switch (block.kind) {
    case "p":
      block.text.forEach((inline) => inlineSources(inline, out));
      break;
    case "ul":
    case "ol":
      block.items.flat().forEach((inline) => inlineSources(inline, out));
      break;
    case "cite":
      block.refs.forEach((ref) => out.add(ref.id));
      break;
    case "dl":
      block.items.forEach((item) => item.definition.forEach((inline) => inlineSources(inline, out)));
      break;
    case "h2":
    case "tool":
      break;
  }
}

/** Sources cited or linked anywhere on the page, in first-use order. */
export function editionSources(edition: GuideEdition): SourceId[] {
  const out = new Set<SourceId>();
  [...edition.answer, ...edition.body, ...(edition.appendix ?? [])].forEach((block) => blockSources(block, out));
  for (const cta of [edition.primaryCta, edition.secondaryCta]) {
    if (cta?.kind === "official") out.add(cta.source);
  }
  return [...out];
}

/** Plain text of an edition (facts left as keys); used by tests and checks. */
export function editionPlainText(edition: GuideEdition): string {
  const inlineText = (inline: Inline): string => {
    if (typeof inline === "string") return inline;
    if ("strong" in inline) return inline.strong.map(inlineText).join("");
    if ("fact" in inline) return `{${inline.fact}}`;
    if ("term" in inline) return inline.term;
    return inline.text;
  };
  const blockText = (block: Block): string => {
    switch (block.kind) {
      case "p":
        return block.text.map(inlineText).join("");
      case "h2":
        return block.text;
      case "ul":
      case "ol":
        return block.items.map((item) => item.map(inlineText).join("")).join("\n");
      case "dl":
        return block.items.map((item) => `${item.term}: ${item.definition.map(inlineText).join("")}`).join("\n");
      case "cite":
      case "tool":
        return "";
    }
  };
  return [edition.title, ...[...edition.answer, ...edition.body, ...(edition.appendix ?? [])].map(blockText)].join("\n");
}
