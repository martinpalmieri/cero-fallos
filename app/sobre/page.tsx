import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";

const pageMeta = {
  title: "Sobre Cero Fallos",
  description:
    "Qué es Cero Fallos, para quién sirve y cómo ayuda a preparar el teórico del permiso B con práctica, simulacros y repaso de fallos.",
  path: "/sobre",
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function SobrePage() {
  return (
    <GuidePage
      title="Sobre Cero Fallos"
      breadcrumb={null}
      showPracticeCta={false}
      intro="Cero Fallos es una web para practicar el examen teórico del permiso B en España. Está pensada para quien quiere entrenar con preguntas tipo examen, medir su nivel y corregir fallos antes de presentarse."
      ctas={[
        { href: "/practice", label: "Practicar preguntas" },
        { href: "/test", label: "Hacer simulacro", variant: "secondary" },
      ]}
    >
      <h2>Para quién es</h2>
      <p>
        Para personas que están preparando el teórico del permiso B y quieren
        practicar fuera del aula, repasar temas concretos o comprobar si están
        listas para un simulacro completo. También sirve si ya has suspendido y
        quieres reforzar lo que más se repite.
      </p>

      <h2>Por qué existe</h2>
      <p>
        El teórico se aprueba practicando: reconocer señales, prioridades,
        velocidades y situaciones habituales. Leer el manual ayuda, pero responder
        preguntas con el mismo formato del examen es lo que más acerca al día
        de la prueba. Cero Fallos concentra esa práctica en un solo sitio, sin
        complicaciones.
      </p>

      <h2>Cómo ayuda</h2>
      <ul>
        <li>
          <strong>Práctica rápida:</strong> preguntas con feedback inmediato para
          aprender en el momento.
        </li>
        <li>
          <strong>Simulacros:</strong> 30 preguntas, temporizador y límite de
          fallos como en el examen real.
        </li>
        <li>
          <strong>Repaso de fallos:</strong> vuelve sobre lo que has fallado para
          no repetir los mismos errores.
        </li>
        <li>
          <strong>Práctica por temas:</strong> refuerza señales, prioridad,
          documentación u otros bloques concretos.
        </li>
        <li>
          <strong>Preparación:</strong> un indicador local de progreso para ver
          cómo evolucionas con el tiempo.
        </li>
      </ul>

      <h2>Lo que no es</h2>
      <p>
        Cero Fallos no es un servicio oficial de la DGT ni está vinculado a
        ninguna autoescuela. No garantiza aprobar el teórico ni reproduce el
        banco exacto de preguntas del examen. Es una herramienta de estudio y
        práctica. Si quieres saber más sobre las fuentes y límites del contenido,
        consulta la página de{" "}
        <Link href="/fuentes">fuentes y transparencia</Link>.
      </p>
    </GuidePage>
  );
}
