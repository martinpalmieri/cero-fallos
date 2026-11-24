import type { Metadata } from "next";
import Link from "next/link";
import {
  FirstCarAdvisorClient,
  FirstCarProfilesGrid,
} from "@/components/FirstCarAdvisorClient";
import { FirstCarTrackedAnchor } from "@/components/FirstCarTrackedAnchor";
import { FirstCarReviewListingCta } from "@/components/FirstCarReviewListingCta";
import { BUYING_CHECKLIST, FAQ_ITEMS } from "@/lib/first-car/recommendations";

const containerClass = "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Primer coche - Cero Fallos",
  description:
    "Orientación rápida para pensar tu primer coche después del teórico.",
  alternates: {
    canonical: "/primer-coche",
  },
  openGraph: {
    title: "Primer coche - Cero Fallos",
    description:
      "Orientación rápida para pensar tu primer coche después del teórico.",
    url: "/primer-coche",
  },
  twitter: {
    card: "summary_large_image",
    title: "Primer coche - Cero Fallos",
    description:
      "Orientación rápida para pensar tu primer coche después del teórico.",
  },
};

export default function PrimerCochePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className={`${containerClass} pb-8 pt-4 sm:pt-8`}>
        <div className="flex flex-col gap-6">
          <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Tu primer coche sin jugártela
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Si estás sacándote el carnet o acabas de aprobar, te ayudamos a
            elegir un coche barato, fiable y sensato para empezar a conducir.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <FirstCarTrackedAnchor
              href="#recomendador"
              source="hero"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-primary-hover bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover sm:w-auto"
            >
              Encontrar mi primer coche
            </FirstCarTrackedAnchor>
            <a
              href="#checklist"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-foreground bg-surface px-6 text-sm font-bold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/30 sm:w-auto"
            >
              Ver checklist de compra
            </a>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <HeroCard
              title="Presupuesto realista"
              description="Costes de seguro, mantenimiento y combustible."
            />
            <HeroCard
              title="Modelos sensatos"
              description="Opciones fáciles de mantener y vender."
            />
            <HeroCard
              title="Menos sustos"
              description="Preguntas y comprobaciones antes de comprar."
            />
          </div>
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-semibold text-foreground">
            Por qué existe esta guía
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground">
            Los portales de coches te piden marca, modelo, kilómetros y
            provincia. Si es tu primer coche, lo que necesitas es otra cosa:
            qué te conviene, qué revisar, cuánto te costará de verdad y cómo no
            llevarte un susto la primera semana. Esta sección es una guía
            orientativa, no un comparador de anuncios ni asesoramiento
            profesional.
          </p>
        </div>
      </section>

      <section id="recomendador" className={`${containerClass} py-8`}>
        <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground">
          Recomendador de primer coche
        </h2>
        <FirstCarAdvisorClient />
      </section>

      <section className={`${containerClass} py-8`}>
        <h2 className="mb-2 font-heading text-2xl font-semibold text-foreground">
          Perfiles de primer coche
        </h2>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Modelos habituales en España como orientación. Los rangos de precio y
          coste mensual son aproximados, no cotizaciones en tiempo real.
        </p>
        <FirstCarProfilesGrid />
      </section>

      <section id="checklist" className={`${containerClass} py-8`}>
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Antes de comprar, revisa esto
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Si algo no está claro, no tengas prisa. Un primer coche tiene que
          darte tranquilidad, no problemas desde la primera semana.
        </p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {BUYING_CHECKLIST.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-foreground"
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-foreground"
                aria-hidden
              >
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section
        id="revisar-anuncio"
        className={`${containerClass} py-8`}
      >
        <div className="rounded-2xl border border-border bg-surface-strong p-6 text-white sm:p-8">
          <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/90">
            Próximamente
          </p>
          <h2 className="mt-3 font-heading text-xl font-semibold text-inherit sm:text-2xl">
            ¿Tienes un anuncio visto?
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">
            Estamos preparando la revisión rápida de anuncios. De momento, usa
            el recomendador y la checklist de compra.
          </p>
          <fieldset
            disabled
            aria-disabled="true"
            className="mt-6 flex max-w-xl flex-col gap-4 border-0 p-0 opacity-90"
          >
            <div>
              <label
                htmlFor="presupuesto"
                className="block text-sm font-medium text-white"
              >
                Tu presupuesto aproximado
              </label>
              <input
                id="presupuesto"
                name="presupuesto"
                type="text"
                disabled
                placeholder="Ej. 8.000 €"
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>
            <div>
              <label
                htmlFor="provincia"
                className="block text-sm font-medium text-white"
              >
                Provincia
              </label>
              <input
                id="provincia"
                name="provincia"
                type="text"
                disabled
                placeholder="Ej. Málaga"
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>
            <div>
              <label
                htmlFor="enlace"
                className="block text-sm font-medium text-white"
              >
                Enlace del anuncio
              </label>
              <input
                id="enlace"
                name="enlace"
                type="url"
                disabled
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm text-white placeholder:text-white/50 disabled:cursor-not-allowed disabled:opacity-70"
              />
            </div>
            <div>
              <FirstCarReviewListingCta />
              <p className="mt-2 text-xs text-white/70">
                Estamos preparando esta función. De momento, usa las
                recomendaciones y la checklist.
              </p>
            </div>
          </fieldset>
        </div>
      </section>

      <section className={`${containerClass} py-8 pb-12`}>
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          Preguntas frecuentes
        </h2>
        <dl className="mt-6 flex flex-col gap-6">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <dt className="font-heading text-lg font-semibold text-foreground">
                {item.question}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-muted-foreground">
          ¿Sigues con el teórico?{" "}
          <Link
            href="/practice"
            className="cursor-pointer font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            Practica preguntas
          </Link>{" "}
          o{" "}
          <Link
            href="/test"
            className="cursor-pointer font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground"
          >
            haz un simulacro
          </Link>
          .
        </p>
      </section>
    </main>
  );
}

function HeroCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
