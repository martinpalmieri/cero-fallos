import type { SeoPageSlug } from "@/lib/seo/permisoBPages";

export type InternalLink = {
  href: string;
  label: string;
};

export type InternalLinksBlock = {
  heading: string;
  links: readonly InternalLink[];
};

export const PRACTICE_BOTTOM_LINKS: InternalLinksBlock = {
  heading: "También puedes preparar el permiso B así",
  links: [
    { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
    { href: "/test", label: "Hacer un simulacro" },
  ],
};

export const TEST_PREP_LINKS: InternalLinksBlock = {
  heading: "Antes del simulacro, si quieres repasar:",
  links: [
    { href: "/practice", label: "Practicar preguntas rápidas" },
    { href: "/temas", label: "Ver preguntas por temas" },
    { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
  ],
};

export const TEST_FINISH_LINKS: InternalLinksBlock = {
  heading: "Siguiente paso",
  links: [
    { href: "/mistakes", label: "Repasar fallos" },
    { href: "/practice", label: "Practicar preguntas" },
    { href: "/resumen-teorico-permiso-b", label: "Leer resumen teórico" },
  ],
};

export const TEMAS_RESOURCES_LINKS: InternalLinksBlock = {
  heading: "Recursos para preparar el teórico",
  links: [
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
    { href: "/test-permiso-b", label: "Test permiso B" },
  ],
};

export const MISTAKES_EMPTY_LINKS: InternalLinksBlock = {
  heading: "Empieza a practicar",
  links: [
    { href: "/practice", label: "Practicar preguntas" },
    { href: "/test", label: "Hacer simulacro" },
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
  ],
};

export const MISTAKES_BOTTOM_LINKS: InternalLinksBlock = {
  heading: "Más formas de prepararte",
  links: [
    { href: "/practice", label: "Practicar preguntas" },
    { href: "/test", label: "Hacer simulacro" },
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
  ],
};

export const TOPIC_PRACTICE_LINKS: InternalLinksBlock = {
  heading: "Seguir preparando el teórico",
  links: [
    { href: "/temas", label: "Ver todos los temas" },
    { href: "/practice", label: "Practicar preguntas" },
    { href: "/test", label: "Hacer simulacro" },
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
  ],
};

export const SEO_PAGE_RELATED_LINKS: Record<SeoPageSlug, InternalLinksBlock> = {
  "test-dgt-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "test-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "test-carnet-de-conducir": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "examen-teorico-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "preguntas-examen-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/temas", label: "Ver temas" },
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "resumen-teorico-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { href: "/temas", label: "Ver temas" },
      { href: "/temas", label: "Practicar por temas" },
    ],
  },
};

export function getSeoRelatedLinks(slug: SeoPageSlug): InternalLinksBlock {
  return SEO_PAGE_RELATED_LINKS[slug];
}

/** Short descriptions for llms.txt (no keyword stuffing). */
export const SEO_PAGE_LLM_DESCRIPTIONS: Record<SeoPageSlug, string> = {
  "test-dgt-permiso-b": "simulacro tipo DGT para el permiso B",
  "test-permiso-b": "práctica online para el teórico del carnet B",
  "test-carnet-de-conducir": "práctica para el teórico del carnet de conducir B",
  "examen-teorico-permiso-b": "qué esperar del teórico y cómo practicarlo",
  "preguntas-examen-permiso-b": "preguntas tipo examen organizadas por temas",
  "resumen-teorico-permiso-b": "repaso breve de temas clave del teórico",
};
