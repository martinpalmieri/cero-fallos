import type { Metadata } from "next";
import { buildShareMetadata, shareImages } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { getAllGuides } from "@/lib/guides/catalog";
import { IconArrowRight } from "@/lib/ui/icons";
import { cardClass, interactiveCardClass, pageContainerClass } from "@/lib/ui/layout";

const pageMeta = {
  title: "Guías para preparar el teórico del permiso B",
  description:
    "Consejos prácticos para estudiar el examen teórico del permiso B, saber cuántos fallos se permiten y cuándo presentarte.",
  path: "/guias",
  image: shareImages.guides,
};

export const metadata: Metadata = {
  title: pageMeta.title,
  description: pageMeta.description,
  alternates: { canonical: pageMeta.path },
  ...buildShareMetadata(pageMeta),
};

export default function GuidesIndexPage() {
  const guides = getAllGuides();

  return (
    <main className="flex flex-1 flex-col">
      <section className="border-b border-border">
        <div
          className={`${pageContainerClass} flex flex-col gap-4 py-10 sm:py-14`}
        >
          <Eyebrow>Guías</Eyebrow>
          <h1 className="font-heading text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-5xl">
            Guías para preparar el teórico
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Resúmenes claros sobre el examen: cuántos fallos se permiten,
            cuánto dura y cómo organizar el estudio.
          </p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/practice">Practicar preguntas</ButtonLink>
            <ButtonLink href="/test" variant="secondary">
              Hacer simulacro
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className={`${pageContainerClass} py-10 sm:py-14`}>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide) => {
            const Icon = guide.Icon;
            return (
              <li key={guide.href}>
                <Link
                  href={guide.href}
                  className={`group flex h-full flex-col gap-4 p-6 ${cardClass} ${interactiveCardClass}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-bold text-muted-foreground">
                      {guide.badge}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
                      {guide.category}
                    </span>
                    <h2 className="font-heading text-lg font-extrabold tracking-tight text-foreground">
                      {guide.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {guide.description}
                    </p>
                  </div>
                  <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                    Leer guía
                    <IconArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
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
