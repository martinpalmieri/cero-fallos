import Link from "next/link";
import type { ReactNode } from "react";
import { GuideRelatedGuides } from "@/components/guide/GuideRelatedGuides";
import type { GuideMeta } from "@/lib/guides/catalog";

const containerClass = "mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8";

export type GuideCta = {
  href: string;
  label: string;
  variant?: "primary" | "secondary";
};

type GuidePageProps = {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  ctas?: GuideCta[];
  breadcrumb?: { href: string; label: string } | null;
  metadata?: ReactNode;
  beforeContent?: ReactNode;
  relatedGuides?: GuideMeta[];
};

export function GuidePage({
  title,
  intro,
  children,
  ctas,
  breadcrumb = { href: "/guias", label: "Guías" },
  metadata,
  beforeContent,
  relatedGuides,
}: GuidePageProps) {
  return (
    <main className="flex flex-1 flex-col">
      <article className={containerClass}>
        <nav
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link
            href="/"
            className="rounded-sm font-medium transition-colors hover:text-foreground"
          >
            Inicio
          </Link>
          {breadcrumb ? (
            <>
              <span aria-hidden className="text-border-strong">
                /
              </span>
              <Link
                href={breadcrumb.href}
                className="rounded-sm font-medium transition-colors hover:text-foreground"
              >
                {breadcrumb.label}
              </Link>
            </>
          ) : null}
        </nav>

        <header className="mb-8">
          <h1 className="font-heading text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          {intro ? (
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              {intro}
            </p>
          ) : null}
          {metadata ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {metadata}
            </div>
          ) : null}
        </header>

        {beforeContent ? <div className="mb-8">{beforeContent}</div> : null}

        <div className="guide-prose flex flex-col gap-5 text-base leading-relaxed text-foreground">
          {children}
        </div>

        {ctas && ctas.length > 0 ? (
          <div className="mt-10 rounded-card border border-border bg-accent-soft p-6 sm:p-8">
            <p className="font-heading text-xl font-bold tracking-tight text-foreground">
              Pasa de la teoría a la práctica
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Mejor que leer: responde preguntas y mide cuántos fallos cometes.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
              {ctas.map((cta) => (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={
                    cta.variant === "secondary"
                      ? "inline-flex h-12 items-center justify-center rounded-full border border-border-strong bg-surface px-6 text-sm font-bold text-foreground transition-colors hover:border-foreground hover:bg-muted"
                      : "inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover"
                  }
                >
                  {cta.label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}

        {relatedGuides && relatedGuides.length > 0 ? (
          <GuideRelatedGuides guides={relatedGuides} />
        ) : null}
      </article>
    </main>
  );
}
