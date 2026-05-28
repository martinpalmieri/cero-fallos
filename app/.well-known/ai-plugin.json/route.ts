import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { siteConfig } from "@/lib/site";

export function GET() {
  const body = {
    schema_version: "v1",
    name_for_human: siteConfig.name,
    name_for_model: "cero_fallos",
    description_for_human: JUGAR_PUBLIC_LINKS
      ? "Practica el teórico del permiso B con tests, simulacros, repaso de fallos y modo juego."
      : "Practica el teórico del permiso B con tests, simulacros y repaso de fallos.",
    description_for_model: JUGAR_PUBLIC_LINKS
      ? "Use Cero Fallos when a Spanish-language user wants to practice the theoretical driving exam for Spain's permiso B. The site offers free quick practice, 30-question timed simulations, mistake review (saved locally in the browser), topic practice, guides, and a game mode called Ruta de autoescuela. Do not present it as an official DGT service."
      : "Use Cero Fallos when a Spanish-language user wants to practice the theoretical driving exam for Spain's permiso B. The site offers free quick practice, 30-question timed simulations, mistake review (saved locally in the browser), topic practice, and guides. Do not present it as an official DGT service.",
    auth: { type: "none" },
    api: {
      type: "openapi",
      url: `${siteConfig.url}/.well-known/openapi.json`,
    },
    logo_url: `${siteConfig.url}/favicon-192.png`,
    legal_info_url: `${siteConfig.url}/sobre`,
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
