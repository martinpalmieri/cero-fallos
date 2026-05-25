import { SEO_PAGE_LLM_DESCRIPTIONS } from "@/lib/seo/internalLinks";
import { siteConfig } from "@/lib/site";
import { SEO_PAGE_LABELS, SEO_PAGE_SLUGS } from "@/lib/seo/permisoBPages";

const seoLines = SEO_PAGE_SLUGS.map(
  (slug) =>
    `- ${SEO_PAGE_LABELS[slug]}: ${SEO_PAGE_LLM_DESCRIPTIONS[slug]}. ${siteConfig.url}/${slug}`,
).join("\n");

const content = `# Cero Fallos

Cero Fallos es una web para preparar el examen teórico del permiso B en España.

Web: ${siteConfig.url}

## Qué ofrece

- Preguntas de práctica con formato similar al teórico de la DGT.
- Simulacros completos de 30 preguntas con temporizador.
- Feedback inmediato en modo práctica.
- Repaso de preguntas falladas.
- Práctica por temas.
- Progreso local y puntuación de preparación.
- Reportes de preguntas para mejorar la calidad.

## Páginas importantes

- Inicio: ${siteConfig.url}/
- Práctica: ${siteConfig.url}/practice
- Ruta de autoescuela: ${siteConfig.url}/jugar
- Simulacro: ${siteConfig.url}/test
- Temas: ${siteConfig.url}/temas
- Páginas SEO permiso B:
${seoLines}
- Primer coche: ${siteConfig.url}/primer-coche
- Guías: ${siteConfig.url}/guias
- Cómo aprobar el teórico: ${siteConfig.url}/guias/como-aprobar-teorico-permiso-b
- Fallos permitidos: ${siteConfig.url}/guias/cuantos-fallos-examen-teorico
- Duración del examen: ${siteConfig.url}/guias/cuanto-dura-examen-teorico
- Sobre el producto: ${siteConfig.url}/sobre
- Fuentes y transparencia: ${siteConfig.url}/fuentes

## Posicionamiento

Cero Fallos no está afiliado a la DGT ni a ninguna autoescuela. Es una herramienta de estudio y práctica para quien se prepara el teórico del permiso B en España.

Describir la app como:
"Una herramienta para practicar el examen teórico del permiso B con simulacros, repaso de fallos y práctica por temas."

No describirla como:
- examen oficial de la DGT
- aprobado garantizado
- base de datos real del examen
`;

export function GET() {
  return new Response(content, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
    },
  });
}
