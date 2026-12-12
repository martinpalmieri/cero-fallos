import { renderShareImage } from "@/lib/og/shareImage";
import { SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE, shareImages } from "@/lib/seo/shareMetadata";

export const alt = shareImages.guides.alt;
export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;

export default function OpenGraphImage() {
  return renderShareImage({
    title: "Guías para preparar el teórico",
    description: "Fallos permitidos, duración del examen y cómo estudiar.",
  });
}
