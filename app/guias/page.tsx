import type { Metadata } from "next";
import Link from "next/link";
import { getAllGuides } from "@/lib/guides/catalog";

const containerClass = "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Guías para preparar el teórico del permiso B",
  description:
    "Consejos prácticos para estudiar el examen teórico del permiso B, saber cuántos fallos se permiten y cuándo presentarte.",
  alternates: {
    canonical: "/guias",
  },
};

export default function GuidesIndexPage() {
  const guides = getAllGuides();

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
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => {
            const Icon = guide.Icon;
            return (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className="flex h-full flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-heading rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                      {guide.badge}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      {guide.category}
                    </span>
                    <h2 className="font-heading text-lg font-semibold text-foreground">
                      {guide.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {guide.description}
                    </p>
                  </div>
                  <span className="mt-auto inline-flex w-fit items-center text-sm font-semibold text-primary">
                    Leer guía →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
