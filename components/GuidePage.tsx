import Link from "next/link";
import type { ReactNode } from "react";
import { PracticeCta } from "@/components/content/PracticeCta";
import { GuideRelatedGuides } from "@/components/guide/GuideRelatedGuides";
import type { GuideMeta } from "@/lib/guides/catalog";
import { buttonClass } from "@/lib/ui/buttonClasses";

const articleClass = "mx-auto w-full max-w-[48rem] px-4 py-10 sm:px-6 sm:py-14";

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
  /** When true, append the standard practice CTA after the article. */
  showPracticeCta?: boolean;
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
  showPracticeCta = true,
}: GuidePageProps) {
  return (
    <main className="flex flex-1 flex-col">
      <article className={articleClass}>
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
          <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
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
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            {ctas.map((cta) => (
              <Link
                key={cta.href}
                href={cta.href}
                className={buttonClass({
                  variant:
                    cta.variant === "secondary" ? "secondary" : "primary",
                  size: "lg",
                })}
              >
                {cta.label}
              </Link>
            ))}
          </div>
        ) : showPracticeCta ? (
          <div className="mt-10 flex flex-col gap-3">
            <PracticeCta variant="practice" />
            <PracticeCta variant="exam" />
          </div>
        ) : null}

        {relatedGuides && relatedGuides.length > 0 ? (
          <GuideRelatedGuides guides={relatedGuides} />
        ) : null}
      </article>
    </main>
  );
}
