import type { ComponentType, SVGProps } from "react";
import {
  IconBook,
  IconTimer,
  IconAlertTriangle,
  IconDocument,
} from "@/lib/ui/icons";

type IconProps = SVGProps<SVGSVGElement>;

export type GuideMeta = {
  href: string;
  title: string;
  description: string;
  badge: string;
  category: string;
  Icon: ComponentType<IconProps>;
  relatedSlugs: string[];
};

const GUIDES: GuideMeta[] = [
  {
    href: "/guias/como-aprobar-teorico-permiso-b",
    title: "Cómo aprobar el teórico del permiso B",
    description:
      "Un plan realista basado en practicar tests, repasar fallos y reforzar los temas que más cuestan.",
    badge: "5 min",
    category: "Teórico",
    Icon: IconBook,
    relatedSlugs: [
      "cuantos-fallos-examen-teorico",
      "cuanto-dura-examen-teorico",
    ],
  },
  {
    href: "/guias/cuantos-fallos-examen-teorico",
    title: "Cuántos fallos puedes tener en el examen teórico",
    description:
      "Cuántas preguntas hay, cuántos fallos se permiten para aprobar y por qué conviene apuntar a menos.",
    badge: "3 min",
    category: "Simulacro",
    Icon: IconAlertTriangle,
    relatedSlugs: [
      "cuanto-dura-examen-teorico",
      "como-aprobar-teorico-permiso-b",
    ],
  },
  {
    href: "/guias/cuanto-dura-examen-teorico",
    title: "Cuánto dura el examen teórico de conducir",
    description:
      "Cuánto tiempo tienes, cómo gestionar el ritmo y por qué los simulacros ayudan a llegar tranquilo.",
    badge: "3 min",
    category: "Simulacro",
    Icon: IconTimer,
    relatedSlugs: [
      "cuantos-fallos-examen-teorico",
      "como-aprobar-teorico-permiso-b",
    ],
  },
  {
    href: "/carnet-extranjero",
    title: "Conducir en España con un carnet extranjero",
    description:
      "Si puedes usar tu permiso extranjero, durante cuánto tiempo y qué necesitas para canjearlo por uno español.",
    badge: "ES · EN",
    category: "Carnet extranjero",
    Icon: IconDocument,
    relatedSlugs: [],
  },
];

function slugFromHref(href: string): string {
  return href.replace("/guias/", "");
}

const bySlug = new Map(GUIDES.map((g) => [slugFromHref(g.href), g]));

export function getAllGuides(): GuideMeta[] {
  return GUIDES;
}

export function getGuideBySlug(slug: string): GuideMeta | undefined {
  return bySlug.get(slug);
}

export function getRelatedGuides(slug: string, limit = 3): GuideMeta[] {
  const guide = bySlug.get(slug);
  if (!guide) return [];
  return guide.relatedSlugs
    .map((s) => bySlug.get(s))
    .filter((g): g is GuideMeta => g !== undefined)
    .slice(0, limit);
}
