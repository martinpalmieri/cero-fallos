import { renderForeignGuideOgImage } from "@/lib/og/foreignGuideOgImage";
import { allGuideRoutes, guidePath } from "@/lib/foreign-licences/routes";
import { GUIDE_IDS, GUIDE_LOCALES, type GuideId, type GuideLocale } from "@/lib/foreign-licences/types";

/**
 * Open Graph image of each foreign licence guide edition, e.g.
 * /og/foreign-licence/uk/exchange-status. Rendered once at build time for
 * the editions in the route manifest; anything else is a 404.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

type Params = { locale: string; guide: string };

export function generateStaticParams(): Params[] {
  return allGuideRoutes().map((route) => ({ locale: route.locale, guide: route.guide }));
}

function isLocale(value: string): value is GuideLocale {
  return (GUIDE_LOCALES as readonly string[]).includes(value);
}

function isGuide(value: string): value is GuideId {
  return (GUIDE_IDS as readonly string[]).includes(value);
}

export async function GET(_request: Request, { params }: { params: Promise<Params> }) {
  const { locale, guide } = await params;
  if (!isLocale(locale) || !isGuide(guide) || !guidePath(guide, locale)) {
    return new Response("Not found", { status: 404 });
  }
  return renderForeignGuideOgImage(guide, locale);
}
