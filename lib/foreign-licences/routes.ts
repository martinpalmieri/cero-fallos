import { GUIDE_IDS, type GuideId, type GuideLocale } from "./types";

/**
 * Route manifest. Spanish and English exist for every guide; Ukrainian and
 * Arabic only where the brief specifies them. Anything not listed here is a
 * 404, so future country guides stay absent until they have content.
 *
 * `uk` is the Ukrainian language code, not the United Kingdom. The Arabic
 * path uses an ASCII slug on purpose; its content and metadata are Arabic.
 */
/** Ukrainian guides live under one static prefix; there is no Ukrainian hub page. */
export const UK_PREFIX = "/uk/inozemne-vodiiske-posvidchennia";

export const GUIDE_ROUTES: Record<GuideId, Partial<Record<GuideLocale, string>> & { es: string; en: string }> = {
  hub: { es: "/carnet-extranjero", en: "/en/foreign-driving-licence" },
  exchange: { es: "/carnet-extranjero/canje", en: "/en/foreign-driving-licence/exchange" },
  eu: { es: "/carnet-extranjero/ue", en: "/en/foreign-driving-licence/eu-eea" },
  "no-agreement": {
    es: "/carnet-extranjero/sin-convenio",
    en: "/en/foreign-driving-licence/no-agreement",
  },
  ukraine: {
    es: "/carnet-extranjero/ucrania",
    en: "/en/foreign-driving-licence/ukraine",
    uk: `${UK_PREFIX}/ukraina`,
  },
  morocco: {
    es: "/carnet-extranjero/marruecos",
    en: "/en/foreign-driving-licence/morocco",
    ar: "/ar/foreign-driving-licence/morocco",
  },
  argentina: { es: "/carnet-extranjero/argentina", en: "/en/foreign-driving-licence/argentina" },
  colombia: { es: "/carnet-extranjero/colombia", en: "/en/foreign-driving-licence/colombia" },
  peru: { es: "/carnet-extranjero/peru", en: "/en/foreign-driving-licence/peru" },
  "united-kingdom": { es: "/carnet-extranjero/reino-unido", en: "/en/foreign-driving-licence/uk" },
  venezuela: { es: "/carnet-extranjero/venezuela", en: "/en/foreign-driving-licence/venezuela" },

  // Practical guides (Wave 2). Ukrainian only for the five the brief lists.
  "exchange-appointment": {
    es: "/carnet-extranjero/cita-canje",
    en: "/en/foreign-driving-licence/exchange-appointment",
    uk: `${UK_PREFIX}/zapys-na-obmin`,
  },
  "ukraine-verification": {
    es: "/carnet-extranjero/ucrania-verificar-carnet",
    en: "/en/foreign-driving-licence/ukrainian-licence-verification",
    uk: `${UK_PREFIX}/perevirka-posvidchennia`,
  },
  "exchange-documents": {
    es: "/carnet-extranjero/documentos-canje",
    en: "/en/foreign-driving-licence/exchange-documents",
  },
  "exchange-cost": {
    es: "/carnet-extranjero/coste-canje",
    en: "/en/foreign-driving-licence/exchange-cost",
  },
  "medical-examination": {
    es: "/carnet-extranjero/reconocimiento-medico",
    en: "/en/foreign-driving-licence/medical-examination",
  },
  "provisional-licence": {
    es: "/carnet-extranjero/permiso-provisional",
    en: "/en/foreign-driving-licence/provisional-licence",
    uk: `${UK_PREFIX}/tymchasovyi-dozvil`,
  },
  "exchange-status": {
    es: "/carnet-extranjero/estado-canje",
    en: "/en/foreign-driving-licence/exchange-status",
    uk: `${UK_PREFIX}/stan-oformlennia`,
  },
};

export const ES_HUB_PATH = GUIDE_ROUTES.hub.es;
export const EN_HUB_PATH = GUIDE_ROUTES.hub.en;

export function guidePath(guide: GuideId, locale: GuideLocale): string | undefined {
  return GUIDE_ROUTES[guide][locale];
}

/** Locales in which this guide exists, in switcher order. */
export function guideLocales(guide: GuideId): GuideLocale[] {
  const order: GuideLocale[] = ["es", "en", "uk", "ar"];
  return order.filter((locale) => GUIDE_ROUTES[guide][locale] !== undefined);
}

/** Locales served by a `[guide]` dynamic segment (Arabic has one literal page). */
export type SlugLocale = "es" | "en" | "uk";

function lastSegment(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Last path segment of every non-hub guide in a locale, for generateStaticParams. */
export function guideSlugs(locale: SlugLocale): string[] {
  return GUIDE_IDS.flatMap((id) => {
    const path = GUIDE_ROUTES[id][locale];
    return id === "hub" || !path ? [] : [lastSegment(path)];
  });
}

export function guideBySlug(locale: SlugLocale, slug: string): GuideId | undefined {
  return GUIDE_IDS.find((id) => {
    const path = GUIDE_ROUTES[id][locale];
    return id !== "hub" && path !== undefined && lastSegment(path) === slug;
  });
}

export type GuideRoute = { guide: GuideId; locale: GuideLocale; path: string };

/** Every indexable edition: 36 ES/EN pages plus 5 Ukrainian and 1 Arabic (42). */
export function allGuideRoutes(): GuideRoute[] {
  return GUIDE_IDS.flatMap((guide) =>
    guideLocales(guide).map((locale) => ({ guide, locale, path: GUIDE_ROUTES[guide][locale] as string })),
  );
}
