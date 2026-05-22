import Link from "next/link";
import type { GuideMeta } from "@/lib/guides/catalog";

type GuideRelatedGuidesProps = {
  guides: GuideMeta[];
};

export function GuideRelatedGuides({ guides }: GuideRelatedGuidesProps) {
  if (guides.length === 0) return null;

  return (
    <section className="mt-12 border-t border-border pt-10" aria-labelledby="related-guides">
      <h2
        id="related-guides"
        className="font-heading text-xl font-bold tracking-tight text-foreground"
      >
        Más guías
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {guides.map((guide) => (
          <li key={guide.href}>
            <Link
              href={guide.href}
              className="flex h-full flex-col gap-2 rounded-card border border-border bg-surface p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              <span className="inline-flex w-fit items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                {guide.badge}
              </span>
              <h3 className="font-heading text-base font-semibold text-foreground">
                {guide.title}
              </h3>
              <span className="mt-auto text-sm font-semibold text-primary">
                Leer guía →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
