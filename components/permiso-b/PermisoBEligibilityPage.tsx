import type { ReactNode } from "react";
import Link from "next/link";
import { InternalLinksSection } from "@/components/InternalLinksSection";
import { PracticeCta } from "@/components/content/PracticeCta";
import { SeoBreadcrumbs } from "@/components/SeoBreadcrumbs";
import { SeoTrackedLink } from "@/components/SeoTrackedLink";
import { TrailerEligibilitySection } from "@/components/permiso-b/TrailerEligibilitySection";
import { VehicleEligibilityTables } from "@/components/permiso-b/VehicleEligibilityTables";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { getSeoRelatedLinks } from "@/lib/seo/internalLinks";
import {
  CONTENT_VERIFIED_AT,
  FAQS,
  MYTHS,
  PERMISO_B_ELIGIBILITY_SLUG,
  SOURCES,
} from "@/lib/permiso-b/content";
import {
  primaryButtonBaseClass,
  secondaryLinkClass,
} from "@/lib/ui/buttonClasses";
import { textLinkClass } from "@/lib/ui/layout";

const containerClass = "mx-auto w-full max-w-[48rem] px-4 py-10 sm:px-6 sm:py-14";

const h2Class =
  "font-heading text-2xl font-extrabold leading-tight tracking-[-0.025em] text-foreground sm:text-[1.75rem]";

const h3Class =
  "font-heading text-lg font-bold leading-snug tracking-tight text-foreground";

function buildFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titulo`}
      className="flex scroll-mt-20 flex-col gap-4"
    >
      <h2 id={`${id}-titulo`} className={h2Class}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function QuickFact({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-t border-border pt-3 first:border-t-0 first:pt-0 sm:border-t-0 sm:pt-0">
      <dt className="font-heading text-xl font-extrabold tabular-nums tracking-tight text-foreground">
        {value}
      </dt>
      <dd className="mt-0.5 text-sm leading-snug text-muted-foreground">
        {label}
      </dd>
    </div>
  );
}

export function PermisoBEligibilityPage() {
  const relatedLinks = getSeoRelatedLinks(PERMISO_B_ELIGIBILITY_SLUG);
  const page = PERMISO_B_ELIGIBILITY_SLUG;

  return (
    <main className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqJsonLd()) }}
      />

      <article className={containerClass}>
        <SeoBreadcrumbs slug={page} />

        <header className="flex flex-col gap-4">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
            <span aria-hidden className="h-1 w-5 rounded-full bg-primary" />
            Permiso B · Guía de referencia
          </p>
          <h1 className="font-heading text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]">
            Qué se puede conducir con el permiso B
          </h1>
          <p className="text-lg leading-relaxed text-muted-foreground">
            El B no es solo el carnet del coche. También cubre furgonetas
            ligeras, ciclomotores, triciclos, cuatriciclos y algunos conjuntos
            con remolque. Casi todo se decide con dos datos: la masa máxima
            autorizada (MMA) y el número de plazas.
          </p>
          <p className="text-sm text-muted-foreground">
            Contenido verificado el {CONTENT_VERIFIED_AT.label} con el texto
            consolidado del BOE y las páginas de la DGT.{" "}
            <a href="#fuentes" className="font-semibold underline decoration-primary decoration-2 underline-offset-4">
              Ver fuentes
            </a>
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SeoTrackedLink
              href="/temas/definiciones"
              page={page}
              position="hero"
              className={`${primaryButtonBaseClass} w-full sm:w-auto`}
            >
              Practicar tipos de vehículo
            </SeoTrackedLink>
            <SeoTrackedLink
              href="/test"
              page={page}
              position="hero"
              className={secondaryLinkClass}
            >
              Hacer un simulacro
            </SeoTrackedLink>
          </div>
        </header>

        <aside
          aria-labelledby="respuesta-corta"
          className="mt-10 rounded-card border border-border border-l-4 border-l-primary bg-surface p-5 sm:p-6"
        >
          <h2
            id="respuesta-corta"
            className="font-heading text-xl font-extrabold tracking-tight text-foreground"
          >
            La respuesta corta
          </h2>
          <p className="mt-3 text-base leading-relaxed text-foreground">
            Con el permiso B puedes conducir un automóvil de hasta{" "}
            <strong>3.500 kg de MMA</strong> diseñado para no más de{" "}
            <strong>8 pasajeros además del conductor</strong>. Eso incluye
            turismos y muchas furgonetas. También ciclomotores, triciclos y
            cuatriciclos de motor, remolques de hasta 750 kg y, solo en España,
            motos de 125 cc si el B tiene más de tres años.
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3">
            <QuickFact value="3.500 kg" label="MMA máxima del coche" />
            <QuickFact value="9 plazas" label="Conductor incluido" />
            <QuickFact value="750 kg" label="Remolque sin trámite" />
            <QuickFact value="4.250 kg" label="Conjunto con código 96" />
            <QuickFact value="3 años" label="Para la moto de 125 cc" />
          </dl>
          <p className="mt-5">
            <a
              href="#calculadora"
              className="inline-flex min-h-11 items-center text-sm font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground"
            >
              Ir a la calculadora de remolque
            </a>
          </p>
        </aside>

        <div className="mt-12 flex flex-col gap-12">
          <Section id="coches" title="Coches y furgonetas: 3.500 kg y 9 plazas">
            <p>
              La regla general es la misma para un turismo y para una furgoneta:
              hasta 3.500 kg de MMA y hasta ocho pasajeros además de quien
              conduce. No importa el tamaño aparente ni la marca: manda la ficha
              técnica.
            </p>
            <p>
              Una furgoneta de reparto de 3.500 kg entra sin problema: el límite
              es «no exceder» 3.500 kg, así que justo 3.500 kg está dentro. Un
              chasis-cabina de 4.500 kg, aunque se conduzca casi igual, queda
              fuera y exige el C1. Con las plazas pasa lo mismo: nueve contando
              al conductor es el máximo, y un vehículo de diez necesita el D1
              si no pasa de 16 pasajeros ni de 8 metros de longitud; si supera
              cualquiera de las dos cosas, necesita el D.
            </p>
            <p className="rounded-card border border-border bg-surface p-4 text-sm leading-relaxed text-foreground">
              <strong className="font-bold">Ojo con la MMA.</strong> Es el peso
              máximo con el que el vehículo puede circular, no el que pesa en el
              momento de la compra. Cargarlo por encima de su MMA es una
              infracción, aunque el carnet te lo permita.
            </p>
          </Section>

          <Section id="tabla" title="La tabla completa">
            <p>
              Si solo quieres comprobar un caso concreto, esta es la referencia
              rápida. Cada fila indica el límite que de verdad importa.
            </p>
            <p>
              Los límites legales son inclusivos: 3.500, 750 y 4.250 kg entran
              dentro. Se sale del límite con un kilo de más, no con la misma
              cifra.
            </p>
            <VehicleEligibilityTables />
          </Section>

          <Section
            id="ciclomotores"
            title="Ciclomotores, triciclos y cuatriciclos"
          >
            <p>
              El B incluye los ciclomotores de dos y tres ruedas, con su
              cuatriciclo ligero correspondiente: hasta 50 cm³ y 45 km/h de
              velocidad máxima por construcción. Se conducen sin examen
              adicional, con casco y con el seguro en regla.
            </p>
            <p>
              Los triciclos y cuatriciclos de motor también entran en el B. Hay
              una única limitación de edad: hasta los 21 años cumplidos no
              autoriza a conducir triciclos de más de 15 kW. Un cuatriciclo
              pesado, en cambio, no tiene ese límite por potencia.
            </p>
          </Section>

          <Section id="motos" title="Motos de 125 cc: tres condiciones y un límite">
            <p>
              La equivalencia con la moto de 125 cc es la duda que más se repite
              en el examen y en la vida real. No es un permiso A1: es una
              autorización nacional que depende de tu B. Se cumplen todas estas
              condiciones o no se aplica:
            </p>
            <ul className="flex flex-col gap-2 pl-5 [list-style:disc]">
              <li>
                El permiso B está en vigor y tiene <strong>más de tres años</strong>{" "}
                de antigüedad.
              </li>
              <li>
                La moto entra en la categoría A1:{" "}
                <strong>125 cm³, 11 kW y 0,1 kW/kg</strong> como máximo.
              </li>
              <li>
                Circulas por <strong>territorio nacional</strong>. Fuera de
                España necesitas el A1.
              </li>
            </ul>
            <p>
              Si tu permiso B tiene adaptaciones o restricciones, la Jefatura
              Provincial de Tráfico debe anotarlas antes de que puedas conducir
              la moto. Y el B no autoriza motocicletas con sidecar —el artículo
              5.7 lo excluye expresamente para las clases B, B+E, C1, C1+E, C,
              C+E, D1, D1+E, D y D+E— ni motos A2 o A.
            </p>
          </Section>

          <Section id="remolques" title="Remolques y caravanas">
            <TrailerEligibilitySection />
          </Section>

          <Section
            id="alternativos"
            title="Furgonetas de combustibles alternativos: la excepción de los 4.250 kg"
          >
            <p>
              Existe una autorización específica para furgones de mercancías
              impulsados por combustibles alternativos que superan los 3.500 kg
              y no pasan de 4.250 kg. No es un permiso C1 encubierto ni sirve
              para cualquier vehículo: solo se aplica si se cumplen todas las
              condiciones a la vez.
            </p>
            <ul className="flex flex-col gap-2 pl-5 [list-style:disc]">
              <li>El permiso B tiene más de dos años de antigüedad.</li>
              <li>Es un automóvil destinado al transporte de mercancías, sin remolque.</li>
              <li>
                El exceso sobre 3.500 kg viene únicamente de la mayor masa del
                sistema de propulsión frente a un vehículo equivalente de
                combustión.
              </li>
              <li>No se ha ganado capacidad de carga respecto a ese vehículo equivalente.</li>
              <li>Solo vale dentro del territorio nacional.</li>
            </ul>
            <p>
              Si falta una sola condición, el vehículo requiere el C1. En la
              ficha técnica suele figurar la masa del sistema de propulsión, pero
              la comprobación definitiva corresponde a la Jefatura de Tráfico.
            </p>
          </Section>

          <Section id="autocaravanas" title="Autocaravanas y vehículos especiales">
            <p>
              Una autocaravana es un automóvil a efectos de permiso. Si su MMA no
              pasa de 3.500 kg y tiene nueve plazas o menos, se conduce con el B.
              Por encima de 3.500 kg la categoría depende de la masa: el C1 llega
              hasta 7.500 kg y, por encima, se aplica el permiso que corresponda
              a su MMA. Con más de nueve plazas entra el D1 si no pasa de 16
              pasajeros ni de 8 metros de longitud; si supera cualquiera de los
              dos límites, hace falta el D.
            </p>
            <p>
              Los vehículos especiales no agrícolas —grúas pequeñas, maquinaria
              de obra— entran en el B cuando no superan 3.500 kg de MMA ni
              40 km/h; si se usan para transportar personas, lo que decide es el
              número de personas transportadas. Los agrícolas autopropulsados
              también se conducen con el B según los límites de masa y velocidad
              del reglamento; confirma el caso concreto antes de circular.
            </p>
          </Section>

          <Section id="no" title="Qué no puedes conducir con el B">
            <ul className="flex flex-col gap-2 pl-5 [list-style:disc]">
              <li>
                Motocicletas que no sean las A1 de la equivalencia de tres años,
                y en ningún caso motos con sidecar: ningún permiso que no sea
                específico de moto autoriza motocicletas con sidecar.
              </li>
              <li>
                Camiones y furgones de más de 3.500 kg, salvo la excepción de
                los combustibles alternativos (hasta 4.250 kg, solo mercancías,
                sin remolque y en España).
              </li>
              <li>
                Vehículos de más de nueve plazas contando al conductor: el D1
                cubre hasta 16 pasajeros y 8 metros; por encima, el D.
              </li>
              <li>
                Conjuntos de más de 4.250 kg con un remolque de hasta 3.500 kg:
                para eso está el B+E.
              </li>
              <li>
                Remolques o semirremolques de más de 3.500 kg con un coche del B:
                C1+E hasta 12.000 kg de conjunto. Por encima de esa cifra el
                conjunto queda fuera de esta guía y necesita verificación
                especializada.
              </li>
            </ul>
            <p>
              Tampoco cambia las normas de circulación: los límites de velocidad
              y las obligaciones de documentación son los mismos con un B recién
              sacado que con uno de veinte años. Con el alcohol no pasa lo
              mismo: los conductores noveles tienen un límite más bajo que el
              resto.
            </p>
          </Section>

          <Section id="mitos" title="Cinco frases que conviene desmontar">
            <dl className="flex flex-col gap-4">
              {MYTHS.map((myth) => (
                <div
                  key={myth.claim}
                  className="rounded-card border border-border bg-surface p-4 sm:p-5"
                >
                  <dt className={`${h3Class} text-base`}>{myth.claim}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {myth.reality}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="cambios" title="Qué puede cambiar y qué no">
            <p>
              El Reglamento General de Conductores es la norma que fija estas
              categorías. Su texto consolidado en el BOE se actualizó por última
              vez el 6 de diciembre de 2023, y los límites del B que se explican
              aquí siguen siendo esos.
            </p>
            <p>
              Hay dos cambios anunciados que <strong>todavía no puedes usar</strong>:
            </p>
            <ul className="flex flex-col gap-2 pl-5 [list-style:disc]">
              <li>
                <strong>Conducir a los 17 años con acompañante.</strong> La
                Directiva (UE) 2025/2205 lo permite con un código 98.02 en el
                permiso. España tiene de plazo hasta el 26 de noviembre de 2028
                para trasponerla y la DGT ya trabaja en ello. Hasta entonces, la
                edad mínima del B siguen siendo los 18 años.
              </li>
              <li>
                <strong>Un permiso B1 para cuatriciclos pesados a los 16.</strong>{" "}
                Se ha anunciado dentro de la reforma del Reglamento, pero no está
                aprobado ni existe hoy como categoría en España.
              </li>
            </ul>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Cuando alguno de estos cambios entre en vigor, actualizaremos esta
              página y su fecha de verificación.
            </p>
          </Section>

          <PracticeCta variant="practice" />

          <Section id="faq" title="Preguntas frecuentes">
            <dl className="flex flex-col gap-6">
              {FAQS.map((faq) => (
                <div key={faq.question}>
                  <dt className={h3Class}>{faq.question}</dt>
                  <dd className="mt-2 text-base leading-relaxed text-foreground">
                    {faq.answer}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="practicar" title="Practicar lo que acabas de leer">
            <p>
              En el teórico estas reglas aparecen casi siempre en forma de
              supuesto: una furgoneta de 4.200 kg, un remolque de 800 kg, una
              moto de 125 cc con un carnet de dos años. Practicar con preguntas
              reales es la forma más rápida de fijar los umbrales.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <SeoTrackedLink
                href="/temas/definiciones"
                page={page}
                position="body"
                className={textLinkClass}
              >
                10 preguntas de definiciones
              </SeoTrackedLink>
              <SeoTrackedLink
                href="/temas/vehiculo"
                page={page}
                position="body"
                className={textLinkClass}
              >
                Preguntas de vehículo y remolques
              </SeoTrackedLink>
              <SeoTrackedLink
                href="/temas/documentacion"
                page={page}
                position="body"
                className={textLinkClass}
              >
                Documentación del conductor
              </SeoTrackedLink>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Cada enlace abre una sesión corta con corrección al momento. Si
              prefieres medirte, haz un{" "}
              <SeoTrackedLink href="/test" page={page} position="body" className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4">
                simulacro de 30 preguntas
              </SeoTrackedLink>
              .
            </p>
          </Section>

          <InternalLinksSection
            {...relatedLinks}
            sourcePage={`/${page}`}
            position="related_links_bottom"
            className="!mt-0"
          />

          <section id="fuentes" aria-labelledby="fuentes-titulo" className="flex flex-col gap-4">
            <h2 id="fuentes-titulo" className={h2Class}>
              Fuentes y fecha de verificación
            </h2>
            <p>
              Esta página se apoya en el texto consolidado del Reglamento General
              de Conductores y en las páginas divulgativas de la DGT. Ninguna de
              ellas sustituye a tu ficha técnica ni al criterio de la Jefatura de
              Tráfico.
            </p>
            <ul className="flex flex-col gap-4">
              {SOURCES.map((source) => (
                <li key={source.href} className="flex flex-col gap-1">
                  <ExternalLink
                    href={source.href}
                    className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground"
                  >
                    {source.label}
                  </ExternalLink>
                  <span className="text-sm leading-relaxed text-muted-foreground">
                    {source.detail}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">
              Última verificación: {CONTENT_VERIFIED_AT.label}. La normativa
              puede cambiar; si detectas un error, escríbenos desde la página de{" "}
              <Link
                href="/sobre"
                className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4"
              >
                sobre Cero Fallos
              </Link>
              .
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Cero Fallos no es una web oficial de la DGT ni está afiliada a la
              DGT. Esta guía es material de estudio y no asesoramiento jurídico.
            </p>
          </section>
        </div>
      </article>
    </main>
  );
}
