import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { GuidePage } from "@/components/GuidePage";

const pageMeta = {
  title: "Fuentes y transparencia",
  description:
    "Cómo se elaboran las preguntas de Cero Fallos, qué fuentes se usan como referencia y cómo reportar contenido confuso o incorrecto.",
  path: "/fuentes",
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function FuentesPage() {
  return (
    <GuidePage
      title="Fuentes y transparencia"
      breadcrumb={null}
      intro="Las preguntas de Cero Fallos están redactadas para practicar el teórico del permiso B. Aquí explicamos de dónde sale el contenido, qué límites tiene y cómo puedes ayudar a mejorarlo."
      ctas={[
        { href: "/practice", label: "Practicar preguntas" },
        { href: "/test", label: "Hacer simulacro", variant: "secondary" },
      ]}
    >
      <h2>Cómo se elaboran las preguntas</h2>
      <p>
        Las preguntas se generan y redactan para la práctica. No copiamos bancos
        privados de competidores ni presentamos el contenido como base de datos
        oficial del examen. El objetivo es ofrecer ejercicios útiles con formato
        tipo examen, no reemplazar una autoescuela ni el material normativo
        completo.
      </p>

      <h2>Referencias conceptuales</h2>
      <p>
        Para mantener coherencia con la normativa de tráfico en España, usamos
        referencias públicas y materiales normativos como base conceptual. Entre
        ellas:
      </p>
      <ul>
        <li>Normativa de tráfico y circulación vigente en España.</li>
        <li>Manuales y materiales públicos sobre el permiso B.</li>
        <li>Preguntas de estilo tipo examen, redactadas de forma propia.</li>
        <li>
          Feedback y reportes de usuarias y usuarios que detectan errores o
          dudas.
        </li>
      </ul>
      <p>
        Algunas preguntas de referencia pública pueden existir internamente solo
        como guía para la redacción; no se sirven en los tests públicos de la
        app.
      </p>

      <h2>Lo que no afirmamos</h2>
      <p>
        Cero Fallos no está afiliado a la DGT ni a ninguna autoescuela. No
        decimos que nuestras preguntas sean las mismas que saldrán en tu examen
        ni que usar la app garantice aprobar. Ayuda a prepararte; la decisión de
        presentarte y el resultado dependen de tu estudio y de las condiciones
        reales del examen.
      </p>

      <h2>Reportar preguntas</h2>
      <p>
        Si una pregunta te parece incorrecta, confusa o desactualizada, puedes
        reportarla desde la propia app mientras practicas. Esos reportes nos
        ayudan a revisar y corregir el banco con el tiempo. No hace falta
        registrarse: basta con indicar el problema desde la pantalla de la
        pregunta.
      </p>

      <h2>Para qué sirve esta web</h2>
      <p>
        Cero Fallos existe para practicar, medir fallos y repasar temas antes
        del teórico. Complementa el estudio en autoescuela o por tu cuenta; no
        lo sustituye. Si quieres conocer mejor el producto, visita{" "}
        <Link href="/sobre">Sobre Cero Fallos</Link>.
      </p>
    </GuidePage>
  );
}
