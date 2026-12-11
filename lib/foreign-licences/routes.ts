import { GUIDE_IDS, type GuideId, type GuideLocale } from "./types";

/**
 * Route manifest. Spanish and English exist for every guide; Ukrainian and
 * Arabic only where the brief specifies them. Anything not listed here is a
 * 404, so future country guides stay absent until they have content.
 *
 * `uk` is the Ukrainian language code, not the United Kingdom. The Arabic
 * path uses an ASCII slug on purpose; its content and metadata are Arabic.
 */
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
    uk: "/uk/inozemne-vodiiske-posvidchennia/ukraina",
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

/** Last path segment of every non-hub guide in a locale, for generateStaticParams. */
export function guideSlugs(locale: "es" | "en"): string[] {
  return GUIDE_IDS.filter((id) => id !== "hub").map((id) => {
    const path = GUIDE_ROUTES[id][locale];
    return path.slice(path.lastIndexOf("/") + 1);
  });
}

export function guideBySlug(locale: "es" | "en", slug: string): GuideId | undefined {
  return GUIDE_IDS.find((id) => {
    if (id === "hub") return false;
    const path = GUIDE_ROUTES[id][locale];
    return path.slice(path.lastIndexOf("/") + 1) === slug;
  });
}

export type GuideRoute = { guide: GuideId; locale: GuideLocale; path: string };

/** Every indexable edition: 22 ES/EN pages plus the Ukrainian and Arabic editions. */
export function allGuideRoutes(): GuideRoute[] {
  return GUIDE_IDS.flatMap((guide) =>
    guideLocales(guide).map((locale) => ({ guide, locale, path: GUIDE_ROUTES[guide][locale] as string })),
  );
}
