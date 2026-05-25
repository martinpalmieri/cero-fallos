import Link from "next/link";
import type { SeoPageSlug } from "@/lib/seo/permisoBPages";
import { SEO_PAGE_LABELS } from "@/lib/seo/permisoBPages";
import { siteConfig } from "@/lib/site";

type SeoBreadcrumbsProps = {
  slug: SeoPageSlug;
  label?: string;
};

function buildBreadcrumbJsonLd(slug: SeoPageSlug, pageLabel: string) {
  const base = siteConfig.url.replace(/\/$/, "");

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Inicio",
        item: `${base}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Permiso B",
        item: `${base}/test-dgt-permiso-b`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: pageLabel,
        item: `${base}/${slug}`,
      },
    ],
  };
}

export function SeoBreadcrumbs({ slug, label }: SeoBreadcrumbsProps) {
  const pageLabel = label ?? SEO_PAGE_LABELS[slug];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildBreadcrumbJsonLd(slug, pageLabel)),
        }}
      />
      <nav
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        aria-label="Miga de pan"
      >
        <Link
          href="/"
          className="rounded-sm font-medium transition-colors hover:text-foreground"
        >
          Inicio
        </Link>
        <span aria-hidden className="text-border-strong">
          /
        </span>
        <Link
          href="/test-dgt-permiso-b"
          className="rounded-sm font-medium transition-colors hover:text-foreground"
        >
          Permiso B
        </Link>
        <span aria-hidden className="text-border-strong">
          /
        </span>
        <span className="font-medium text-foreground">{pageLabel}</span>
      </nav>
    </>
  );
}
