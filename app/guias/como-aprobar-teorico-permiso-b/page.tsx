import type { Metadata } from "next";
import { buildShareMetadata, shareImages } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { GuideExamFacts } from "@/components/guide/GuideExamFacts";
import { GuidePage } from "@/components/GuidePage";
import { getRelatedGuides } from "@/lib/guides/catalog";

const pageMeta = {
  title: "Cómo aprobar el teórico del permiso B",
  description:
    "Estrategia práctica para aprobar el teórico del permiso B: tests, simulacros, repaso de fallos y refuerzo por temas débiles.",
  path: "/guias/como-aprobar-teorico-permiso-b",
  image: shareImages.guides,
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function ComoAprobarTeoricoPage() {
  return (
    <GuidePage
      title="Cómo aprobar el teórico del permiso B"
      intro="No hace falta memorizar el manual entero. Lo que más rinde es practicar tests, repasar los fallos y reforzar los temas en los que sueles dudar."
      metadata={
        <>
          <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            5 min
          </span>
          <span className="inline-flex rounded-full bg-muted px-3 py-1 text-xs font-bold text-muted-foreground">
            Teórico
          </span>
        </>
      }
      beforeContent={<GuideExamFacts />}
      ctas={[
        { href: "/temas/senales", label: "Practicar 10 preguntas de señales" },
        { href: "/test", label: "Hacer simulacro", variant: "secondary" },
      ]}
      analyticsSlug="como-aprobar-teorico-permiso-b"
      relatedGuides={getRelatedGuides("como-aprobar-teorico-permiso-b")}
    >
      <h2>La clave es practicar tests, no solo leer teoría</h2>
      <p>
        El examen no va de recitar el manual de memoria: va de reconocer
        situaciones y elegir la respuesta correcta entre tres opciones. Por eso,
        lo que mejor funciona es entrenar con el mismo formato. Haz preguntas
        tipo DGT, revisa la explicación cuando falles y sigue. Cada test es una
        mini-clase aplicada.
      </p>

      <h2>Haz simulacros de 30 preguntas</h2>
      <p>
        El simulacro reproduce las condiciones reales del examen: 30 preguntas,
        30 minutos y un máximo de 3 fallos. Hacerlo regularmente te ayuda a
        sostener la atención, descartar respuestas trampa y no quedarte atascado
        en una sola pregunta. Puedes empezar con un{" "}
        <Link href="/test">simulacro completo</Link> cuando quieras.
      </p>

      <h2>Repasa tus fallos</h2>
      <p>
        Los fallos repetidos son la mejor pista de qué te falta. Después de cada
        sesión, vuelve sobre las preguntas que has fallado y asegúrate de
        entender por qué la respuesta correcta lo es. Si una pregunta te ha
        confundido, una parecida puede volver a hacerlo si no cierras esa duda.
      </p>

      <h2>Estudia por temas débiles</h2>
      <p>
        En vez de repasar todo cada día, identifica los temas en los que más
        fallas: <Link href="/test-senales">señales</Link>,{" "}
        <Link href="/test-prioridad">prioridad</Link>,{" "}
        <Link href="/test-velocidad">velocidades</Link>, documentación,{" "}
        <Link href="/test-maniobras">maniobras</Link>,{" "}
        <Link href="/test-luces">luces</Link>, alcohol y drogas. Dedica sesiones
        cortas a esos temas concretos. Tienes{" "}
        <Link href="/temas">tests por tema</Link> para hacerlo de forma dirigida.
      </p>

      <h2>No te presentes por un solo buen resultado</h2>
      <p>
        Una buena señal para presentarte es hacer varios simulacros seguidos con
        pocos fallos. Si un día apruebas y al siguiente vuelves a suspender,
        todavía hay margen de mejora. Busca regularidad: resultados sólidos,
        fallos repetidos cada vez más bajos y sensación de seguridad con las
        preguntas más habituales.
      </p>

      <h2>Usa el repaso como parte del método</h2>
      <p>
        Practicar mucho ayuda, pero practicar sin revisar errores tiene menos
        valor. Lo ideal es combinar tres cosas: preguntas rápidas para ganar
        ritmo, simulacros para medir tu nivel y repaso de fallos para corregir
        lo que se repite. Así estudias menos a ciegas y aprovechas mejor cada
        sesión.
      </p>
    </GuidePage>
  );
}
