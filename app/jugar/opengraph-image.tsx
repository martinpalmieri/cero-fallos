import { renderShareImage } from "@/lib/og/shareImage";
import { SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE, shareImages } from "@/lib/seo/shareMetadata";

export const alt = shareImages.game.alt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

export default function OpenGraphImage() {
  return renderShareImage({
    title: "Ruta de autoescuela",
    description: "Llega a 10 aciertos antes de 4 fallos.",
  });
}
