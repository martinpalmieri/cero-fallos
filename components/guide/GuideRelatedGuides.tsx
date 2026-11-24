import Link from "next/link";
import type { GuideMeta } from "@/lib/guides/catalog";
import { cardClass, interactiveCardClass } from "@/lib/ui/layout";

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
              className={`flex h-full flex-col gap-2 p-5 ${cardClass} ${interactiveCardClass}`}
            >
              <span className="inline-flex w-fit items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                {guide.badge}
              </span>
              <h3 className="font-heading text-base font-semibold text-foreground">
                {guide.title}
              </h3>
              <span className="mt-auto text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4">
                Leer guía →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
