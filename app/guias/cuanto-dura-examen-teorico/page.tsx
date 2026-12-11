import type { Metadata } from "next";
import { buildShareMetadata, shareImages } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { GuideExamFacts } from "@/components/guide/GuideExamFacts";
import { GuidePage } from "@/components/GuidePage";
import { getRelatedGuides } from "@/lib/guides/catalog";

const pageMeta = {
  title: "Cuánto dura el examen teórico de conducir",
  description:
    "Cuánto tiempo dura el examen teórico del permiso B, cuántas preguntas hay y cómo gestionar el ritmo con simulacros.",
  path: "/guias/cuanto-dura-examen-teorico",
  image: shareImages.guides,
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function CuantoDuraPage() {
  return (
    <GuidePage
      title="Cuánto dura el examen teórico de conducir"
      intro="El examen teórico del permiso B dura 30 minutos y consta de 30 preguntas tipo test."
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
        { href: "/test", label: "Hacer simulacro de 30 minutos" },
        {
          href: "/test-senales",
          label: "Probar el test de señales",
          variant: "secondary",
        },
      ]}
      analyticsSlug="cuanto-dura-examen-teorico"
      relatedGuides={getRelatedGuides("cuanto-dura-examen-teorico")}
    >
      <h2>30 minutos para 30 preguntas</h2>
      <p>
        Tienes 30 minutos para responder las 30 preguntas, es decir, un minuto
        por pregunta de media. En la práctica sobra tiempo si conoces el
        temario, así que la duración rara vez es el problema principal.
      </p>

      <h2>No te obsesiones solo con el tiempo</h2>
      <p>
        Lo habitual es terminar antes de que se agote el reloj. Lo importante no
        es ir rápido, sino leer bien cada pregunta y descartar las trampas
        típicas: dobles negaciones, “siempre” o “nunca”, y matices entre
        opciones muy parecidas.
      </p>

      <h2>Cómo gestionar el ritmo</h2>
      <ul>
        <li>
          Si una pregunta se te atasca, márcala y sigue. Vuelves al final con la
          cabeza más fresca.
        </li>
        <li>
          Lee la pregunta entera antes de mirar las respuestas, especialmente
          cuando aparecen negaciones.
        </li>
        <li>
          Comprueba al final que no has dejado ninguna sin contestar: en
          blanco también cuenta como fallo.
        </li>
      </ul>

      <h2>Practicar con simulacros ayuda a medir el ritmo</h2>
      <p>
        Hacer simulacros cronometrados es la forma más fiel de prepararte para
        la sensación real del examen. Te ayudan a saber cuánto tardas, cuándo
        te bloqueas y si llegas con margen. Puedes hacer uno aquí:{" "}
        <Link href="/test">simulacro DGT</Link>.
      </p>
    </GuidePage>
  );
}
