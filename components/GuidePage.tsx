import Link from "next/link";
import type { ReactNode } from "react";

const containerClass = "mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8";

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
};

export function GuidePage({
  title,
  intro,
  children,
  ctas,
  breadcrumb = { href: "/guias", label: "Guías" },
}: GuidePageProps) {
  return (
    <main className="flex flex-1 flex-col">
      <article className={`${containerClass} py-8 sm:py-12`}>
        <nav
          className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-foreground">
            Inicio
          </Link>
          {breadcrumb ? (
            <>
              <span aria-hidden>/</span>
              <Link href={breadcrumb.href} className="hover:text-foreground">
                {breadcrumb.label}
              </Link>
            </>
          ) : null}
        </nav>

        <header className="mb-8">
          <h1 className="font-serif text-2xl font-semibold leading-tight tracking-tight text-foreground sm:text-3xl lg:text-4xl">
            {title}
          </h1>
          {intro ? (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
              {intro}
            </p>
          ) : null}
        </header>

        <div className="flex flex-col gap-5 text-base leading-relaxed text-foreground/90 [&_h2]:mt-4 [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground sm:[&_h2]:text-2xl [&_p]:leading-relaxed [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-6 [&_a]:font-semibold [&_a]:text-primary hover:[&_a]:opacity-80">
          {children}
        </div>

        {ctas && ctas.length > 0 ? (
          <div className="mt-10 rounded-2xl border border-border bg-surface p-6 sm:p-8">
            <p className="font-serif text-xl font-semibold text-foreground">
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
                      ? "inline-flex h-12 items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30"
                      : "inline-flex h-12 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  }
                >
                  {cta.label}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </article>
    </main>
  );
}
