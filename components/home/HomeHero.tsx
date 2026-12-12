import { TrackedLink } from "@/components/analytics/TrackedLink";
import { ExamFactsCard } from "@/components/home/ExamFactsCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { IconList, IconPlay } from "@/lib/ui/icons";
import { pageContainerClass, textLinkClass } from "@/lib/ui/layout";

export function HomeHero() {
  return (
    <section aria-labelledby="hero-heading" className="border-b border-border">
      <div
        className={`${pageContainerClass} grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14 lg:py-20`}
      >
        <div className="flex flex-col">
          <Eyebrow>Tests tipo DGT · Permiso B</Eyebrow>
          <h1
            id="hero-heading"
            className="mt-4 font-heading text-[2.375rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.6rem]"
          >
            Prepárate para el examen teórico del{" "}
            <span className="text-marker whitespace-nowrap">permiso B</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Prepara el teórico a tu ritmo. Haz simulacros, practica por temas y
            aprende de tus fallos. Gratis y sin necesidad de registrarte.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-start">
            <ButtonLink
              href="/test"
              size="lg"
              fullWidth
              className="sm:w-auto"
              track={{ kind: "home_cta", section: "hero" }}
            >
              <IconPlay className="h-5 w-5" />
              Empezar simulacro
            </ButtonLink>
            <ButtonLink
              href="/temas"
              size="lg"
              variant="secondary"
              fullWidth
              className="sm:w-auto"
              track={{ kind: "home_cta", section: "hero" }}
            >
              <IconList className="h-5 w-5" />
              Practicar por temas
            </ButtonLink>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            ¿Poco tiempo?{" "}
            <TrackedLink
              href="/practice"
              className={textLinkClass}
              track={{ kind: "home_cta", section: "hero" }}
            >
              Haz 10 preguntas rápidas
            </TrackedLink>{" "}
            con la corrección al momento.
          </p>
        </div>

        <ExamFactsCard />
      </div>
    </section>
  );
}
