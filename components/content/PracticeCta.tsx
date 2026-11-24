import { ButtonLink } from "@/components/ui/ButtonLink";
import { IconList, IconPlay } from "@/lib/ui/icons";
import { cardClass } from "@/lib/ui/layout";

type PracticeCtaVariant = "practice" | "exam";

type PracticeCtaProps = {
  variant?: PracticeCtaVariant;
  className?: string;
};

const COPY: Record<
  PracticeCtaVariant,
  {
    title: string;
    body: string;
    href: string;
    label: string;
    icon: "play" | "list";
  }
> = {
  practice: {
    title: "¿Quieres comprobarlo en un test?",
    body: "Practica 10 preguntas con corrección inmediata.",
    href: "/practice",
    label: "Practicar ahora",
    icon: "list",
  },
  exam: {
    title: "¿Listo para medir tu nivel?",
    body: "30 preguntas · 30 minutos · máximo 3 fallos",
    href: "/test",
    label: "Hacer simulacro",
    icon: "play",
  },
};

/** Compact reusable CTA for guides and SEO pages — not a giant marketing banner. */
export function PracticeCta({
  variant = "practice",
  className = "",
}: PracticeCtaProps) {
  const copy = COPY[variant];
  const Icon = copy.icon === "play" ? IconPlay : IconList;

  return (
    <aside
      className={`flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${cardClass} ${className}`.trim()}
    >
      <div className="flex flex-col gap-1">
        <p className="font-heading text-lg font-extrabold tracking-tight text-foreground">
          {copy.title}
        </p>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {copy.body}
        </p>
      </div>
      <ButtonLink href={copy.href} className="shrink-0 w-full sm:w-auto">
        <Icon className="h-4 w-4" />
        {copy.label}
      </ButtonLink>
    </aside>
  );
}
