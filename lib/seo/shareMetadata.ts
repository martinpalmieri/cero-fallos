import { siteConfig } from "../site";

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };
export const SHARE_IMAGE_TYPE = "image/png";

export const shareImages = {
  home: { path: "/opengraph-image", alt: "Cero Fallos — Practica el teórico del permiso B" },
  guides: { path: "/guias/opengraph-image", alt: "Guías para el teórico del permiso B — Cero Fallos" },
  game: { path: "/jugar/opengraph-image", alt: "Ruta de autoescuela — Cero Fallos" },
  firstCar: { path: "/primer-coche/opengraph-image", alt: "Tu primer coche sin jugártela — Cero Fallos" },
};

export function buildShareMetadata({
  title,
  description,
  path,
  image = shareImages.home,
}: {
  title: string;
  description: string;
  path: string;
  image?: { path: string; alt: string };
}) {
  const images = [{
    url: new URL(`${image.path}?v=2`, siteConfig.url),
    alt: image.alt,
    type: SHARE_IMAGE_TYPE,
    ...SHARE_IMAGE_SIZE,
  }];

  return {
    openGraph: {
      type: "website" as const,
      locale: "es_ES",
      siteName: siteConfig.name,
      title,
      description,
      url: path,
      images,
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images,
    },
  };
}
