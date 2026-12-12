import type { Metadata } from "next";
import { buildShareMetadata, shareImages } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { GuideExamFacts } from "@/components/guide/GuideExamFacts";
import { GuidePage } from "@/components/GuidePage";
import { getRelatedGuides } from "@/lib/guides/catalog";

const pageMeta = {
  title: "Cuántos fallos puedes tener en el examen teórico",
  description:
    "Cuántas preguntas tiene el examen teórico del permiso B, cuántos fallos se permiten para aprobar y por qué conviene apuntar a menos de tres.",
  path: "/guias/cuantos-fallos-examen-teorico",
  image: shareImages.guides,
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function CuantosFallosPage() {
  return (
    <GuidePage
      title="Cuántos fallos puedes tener en el examen teórico"
      intro="El teórico del permiso B tiene 30 preguntas y se aprueba con un máximo de 3 fallos. Con 4 o más, suspendido."
      metadata={
        <>
          <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            3 min
          </span>
          <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            Simulacro
          </span>
        </>
      }
      beforeContent={<GuideExamFacts />}
      ctas={[
        { href: "/test", label: "Hacer simulacro de 30 preguntas" },
        {
          href: "/temas/prioridad",
          label: "Practicar 10 preguntas de prioridad",
          variant: "secondary",
        },
      ]}
      analyticsSlug="cuantos-fallos-examen-teorico"
      relatedGuides={getRelatedGuides("cuantos-fallos-examen-teorico")}
    >
      <h2>30 preguntas, máximo 3 fallos</h2>
      <p>
        El examen consta de 30 preguntas tipo test con varias opciones. Para
        aprobar puedes tener como máximo 3 respuestas incorrectas. A partir de 4
        fallos el examen se considera suspendido, sin importar el resto.
      </p>

      <h2>Qué cuenta como fallo</h2>
      <p>
        Cuenta como fallo cualquier respuesta incorrecta. Las preguntas sin
        responder también cuentan como fallo, así que conviene contestar todas,
        aunque sea descartando opciones cuando dudes.
      </p>

      <h2>Por qué conviene practicar hasta tener 0-2 fallos</h2>
      <p>
        Aprobar con 3 fallos justos es arriesgado: el día del examen aparecen
        preguntas con matices y los nervios juegan en contra. Si en tus últimos
        simulacros sueles sacar 0, 1 o 2 fallos, tienes un margen real para que
        un mal momento no te tumbe el resultado.
      </p>

      <h2>Cómo bajar el número de fallos</h2>
      <p>
        Las dos palancas más útiles son repasar tus errores y reforzar los temas
        más flojos: <Link href="/test-senales">señales</Link>,{" "}
        <Link href="/test-prioridad">prioridad</Link>,{" "}
        <Link href="/test-velocidad">velocidades</Link> o{" "}
        <Link href="/test-maniobras">maniobras</Link>. Una buena rutina es
        alternar simulacros con sesiones cortas por tema en{" "}
        <Link href="/temas">tests por tema</Link>.
      </p>

      <h2>Mide tu progreso con simulacros</h2>
      <p>
        La forma más realista de saber si llegas es repetir simulacros de 30
        preguntas. Cuando varios seguidos te salgan con 0-2 fallos, vas bien
        encaminado. Puedes hacer uno ahora mismo en{" "}
        <Link href="/test">simulacro DGT</Link>.
      </p>
    </GuidePage>
  );
}
