import { ButtonLink } from "@/components/ui/ButtonLink";
import { IconPlay } from "@/lib/ui/icons";
import { pageContainerClass } from "@/lib/ui/layout";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-final-heading" className="pb-14 sm:pb-20">
      <div className={pageContainerClass}>
        <div className="relative overflow-hidden rounded-card bg-surface-strong px-6 py-9 pr-12 text-white sm:px-10 sm:py-12 sm:pr-20">
          <div
            aria-hidden
            className="road-stripes absolute inset-y-0 right-0 w-4 sm:w-8"
          />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="cta-final-heading"
                className="font-heading text-2xl font-extrabold leading-tight tracking-[-0.025em] text-white sm:text-3xl"
              >
                ¿Listo para el simulacro?
              </h2>
              <p className="mt-2 max-w-md text-base leading-relaxed text-white/80">
                30 preguntas en 30 minutos. Máximo 3 fallos para aprobar.
              </p>
            </div>
            <ButtonLink
              href="/test"
              size="lg"
              track={{ kind: "home_cta", section: "final_cta" }}
              className="shrink-0 focus-visible:outline-white!"
            >
              <IconPlay className="h-5 w-5" />
              Empezar simulacro
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
