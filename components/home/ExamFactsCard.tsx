import type { ComponentType, SVGProps } from "react";
import {
  IconAlertTriangle,
  IconChecklist,
  IconClock,
} from "@/lib/ui/icons";
import { cardClass } from "@/lib/ui/layout";

type ExamFact = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  value: string;
  label: string;
};

const EXAM_FACTS: readonly ExamFact[] = [
  { icon: IconChecklist, value: "30", label: "preguntas" },
  { icon: IconClock, value: "30", label: "minutos" },
  { icon: IconAlertTriangle, value: "3", label: "fallos como máximo" },
];

export function ExamFactsCard() {
  return (
    <aside
      aria-labelledby="exam-facts-heading"
      className={`overflow-hidden ${cardClass}`}
    >
      <div aria-hidden className="road-stripes h-2" />
      <div className="p-5 sm:p-7">
        <h2
          id="exam-facts-heading"
          className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground"
        >
          Así es el examen teórico del permiso B
        </h2>

        <dl className="mt-5 grid grid-cols-3 divide-x divide-border">
          {EXAM_FACTS.map(({ icon: Icon, value, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1 px-2 text-center first:pl-0 last:pr-0 sm:items-start sm:px-6 sm:text-left"
            >
              <dt className="text-sm font-medium leading-snug text-muted-foreground">
                {label}
              </dt>
              <dd className="order-first flex flex-col items-center gap-3 sm:items-start">
                <Icon className="h-6 w-6 text-foreground sm:h-7 sm:w-7" />
                <span className="stat-number font-heading text-4xl font-extrabold leading-none tracking-tight text-foreground sm:text-5xl">
                  {value}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex items-center justify-between gap-5 border-t border-border pt-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            Apruebas con{" "}
            <strong className="font-bold text-foreground">
              27 aciertos o más
            </strong>
            . Nuestros simulacros siguen el mismo formato y te corrigen al
            final.
          </p>
          <ZeroFaultsSign />
        </div>
      </div>
    </aside>
  );
}

/** Direction-sign shape carrying the brand goal. Decorative. */
function ZeroFaultsSign() {
  return (
    <span
      aria-hidden
      className="relative hidden h-14 w-40 shrink-0 items-center pl-4 font-heading text-xl font-extrabold tracking-tight text-foreground sm:inline-flex"
    >
      <svg
        viewBox="0 0 160 56"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <path
          d="M8 3.5h112l34 24.5-34 24.5H8a4.5 4.5 0 0 1-4.5-4.5V8A4.5 4.5 0 0 1 8 3.5z"
          className="fill-primary stroke-foreground"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative">0 fallos</span>
    </span>
  );
}
