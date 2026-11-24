import Link from "next/link";
import { siteConfig } from "@/lib/site";

export type BreadcrumbItem = {
  href?: string;
  label: string;
};

type ContentBreadcrumbsProps = {
  items: readonly BreadcrumbItem[];
};

function buildJsonLd(items: readonly BreadcrumbItem[]) {
  const base = siteConfig.url.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${base}${item.href}` } : {}),
    })),
  };
}

export function ContentBreadcrumbs({ items }: ContentBreadcrumbsProps) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(items)) }}
      />
      <nav
        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        aria-label="Miga de pan"
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <span key={`${item.label}-${index}`} className="inline-flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden className="text-border-strong">
                  /
                </span>
              ) : null}
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="rounded-sm font-medium transition-colors hover:text-foreground"
                >
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? "font-medium text-foreground" : "font-medium"}>
                  {item.label}
                </span>
              )}
            </span>
          );
        })}
      </nav>
    </>
  );
}
