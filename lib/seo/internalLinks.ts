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
    { href: "/examen-dgt", label: "Examen DGT" },
    { href: "/test-dgt", label: "Test DGT" },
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
    { href: "/examen-dgt", label: "Examen DGT" },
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
    { href: "/test-senales", label: "Test de señales" },
    { href: "/test-prioridad", label: "Test de prioridad" },
    { href: "/test-velocidad", label: "Test de velocidad" },
    { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
    { href: "/examen-dgt", label: "Examen DGT" },
    { href: "/permiso-b", label: "Permiso B" },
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
    { href: "/test-dgt", label: "Test DGT" },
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
  "examen-dgt": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt", label: "Test DGT" },
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/test", label: "Hacer simulacro" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "test-dgt": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/examen-dgt", label: "Examen DGT" },
      { href: "/test", label: "Hacer simulacro" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/que-se-puede-conducir-con-el-permiso-b", label: "Qué se puede conducir con el permiso B" },
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { href: "/practice", label: "Practicar teórico" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "que-se-puede-conducir-con-el-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/permiso-b", label: "Permiso B" },
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "test-dgt-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt", label: "Test DGT" },
      { href: "/examen-dgt", label: "Examen DGT" },
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "test-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt", label: "Test DGT" },
      { href: "/permiso-b", label: "Permiso B" },
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "test-carnet-de-conducir": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/permiso-b", label: "Permiso B" },
      { href: "/test-permiso-b", label: "Test permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "examen-teorico-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/examen-dgt", label: "Examen DGT" },
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/test-dgt-permiso-b", label: "Test DGT permiso B" },
      { href: "/test", label: "Hacer simulacro" },
      { href: "/examen-teorico-por-libre", label: "Examen teórico por libre" },
    ],
  },
  "preguntas-examen-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/test-dgt", label: "Test DGT" },
      { href: "/temas", label: "Ver temas" },
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/practice", label: "Practicar preguntas" },
    ],
  },
  "resumen-teorico-permiso-b": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/examen-teorico-por-libre", label: "Examen teórico por libre" },
      { href: "/permiso-b", label: "Permiso B" },
      { href: "/preguntas-examen-permiso-b", label: "Preguntas examen permiso B" },
      { href: "/temas", label: "Ver temas" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
  "examen-teorico-por-libre": {
    heading: "Páginas relacionadas",
    links: [
      { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
      { href: "/examen-teorico-permiso-b", label: "Examen teórico permiso B" },
      { href: "/temas", label: "Practicar por temas" },
      { href: "/test", label: "Hacer simulacro" },
    ],
  },
};

export function getSeoRelatedLinks(slug: SeoPageSlug): InternalLinksBlock {
  return SEO_PAGE_RELATED_LINKS[slug];
}

/** Short descriptions for llms.txt (no keyword stuffing). */
export const SEO_PAGE_LLM_DESCRIPTIONS: Record<SeoPageSlug, string> = {
  "examen-dgt": "practicar el examen teórico del permiso B con simulacros tipo DGT",
  "test-dgt": "test online tipo DGT para el permiso B",
  "permiso-b": "información y práctica del teórico del carnet B",
  "que-se-puede-conducir-con-el-permiso-b":
    "qué vehículos autoriza el permiso B además de un turismo: MMA, plazas, ciclomotores, 125 cc y remolques",
  "test-dgt-permiso-b": "simulacro tipo DGT para el permiso B",
  "test-permiso-b": "práctica online para el teórico del carnet B",
  "test-carnet-de-conducir": "práctica para el teórico del carnet de conducir B",
  "examen-teorico-permiso-b": "qué esperar del teórico y cómo practicarlo",
  "preguntas-examen-permiso-b": "preguntas tipo examen organizadas por temas",
  "resumen-teorico-permiso-b": "repaso breve de temas clave del teórico",
  "examen-teorico-por-libre":
    "cómo presentarse al examen teórico del permiso B sin autoescuela: requisitos, tasa, solicitud y preparación, con fuentes de la DGT y el BOE",
};
