import { renderShareImage } from "@/lib/og/shareImage";
import { SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE, shareImages } from "@/lib/seo/shareMetadata";

export const alt = shareImages.firstCar.alt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

export default function OpenGraphImage() {
  return renderShareImage({
    title: "Tu primer coche sin jugártela",
    description: "Modelos fiables, costes reales y qué revisar antes de comprar.",
  });
}
