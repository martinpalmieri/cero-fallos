import type { Metadata } from "next";
import Link from "next/link";

const containerClass = "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Guías para preparar el teórico del permiso B",
  description:
    "Consejos prácticos para estudiar el examen teórico del permiso B, saber cuántos fallos se permiten y cuándo presentarte.",
  alternates: {
    canonical: "/guias",
  },
};

type GuideLink = {
  href: string;
  title: string;
  description: string;
};

const guides: GuideLink[] = [
  {
    href: "/guias/como-aprobar-teorico-permiso-b",
    title: "Cómo aprobar el teórico del permiso B",
    description:
      "Un plan realista basado en practicar tests, repasar fallos y reforzar los temas que más cuestan.",
  },
  {
    href: "/guias/cuantos-fallos-examen-teorico",
    title: "Cuántos fallos puedes tener en el examen teórico",
    description:
      "Cuántas preguntas hay, cuántos fallos se permiten para aprobar y por qué conviene apuntar a menos.",
  },
  {
    href: "/guias/cuanto-dura-examen-teorico",
    title: "Cuánto dura el examen teórico de conducir",
    description:
      "Cuánto tiempo tienes, cómo gestionar el ritmo y por qué los simulacros ayudan a llegar tranquilo.",
  },
];

export default function GuidesIndexPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className={`${containerClass} pb-8 pt-4 sm:pt-8`}>
        <div className="flex flex-col gap-4">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Guías para preparar el teórico del permiso B
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Resúmenes rápidos para entender el examen y aprobar antes: cuántos
            fallos se permiten, cuánto dura y cómo organizar el estudio.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/practice"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover"
            >
              Practicar preguntas
            </Link>
            <Link
              href="/test"
              className="inline-flex h-11 items-center justify-center rounded-full border border-border-strong bg-surface px-5 text-sm font-bold text-foreground transition-colors hover:border-foreground hover:bg-muted"
            >
              Hacer simulacro
            </Link>
          </div>
        </div>
      </section>

      <section className={`${containerClass} pb-12`}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => (
            <li key={guide.href}>
              <Link
                href={guide.href}
                className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-foreground/30"
              >
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {guide.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {guide.description}
                </p>
                <span className="mt-auto inline-flex w-fit items-center text-sm font-semibold text-primary">
                  Leer guía →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
