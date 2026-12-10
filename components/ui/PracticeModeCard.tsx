import Link from "next/link";
import { TrackedLink, type LinkTracking } from "@/components/analytics/TrackedLink";
import type { ReactNode } from "react";
import { IconArrowRight } from "@/lib/ui/icons";
import { interactiveCardClass } from "@/lib/ui/layout";

type PracticeModeCardProps = {
  href: string;
  title: string;
  description: string;
  meta?: string;
  ctaLabel: string;
  icon: ReactNode;
  /** Highlights the recommended mode with the soft brand yellow. */
  featured?: boolean;
  badge?: ReactNode;
  track?: LinkTracking;
};

export function PracticeModeCard({
  href,
  title,
  description,
  meta,
  ctaLabel,
  icon,
  featured = false,
  badge,
  track,
}: PracticeModeCardProps) {
  const surfaceClass = featured
    ? "border-primary-hover bg-primary-soft"
    : "border-border bg-surface";
  const iconClass = featured
    ? "border-primary-hover bg-primary"
    : "border-border bg-muted";

  const className = `group flex h-full flex-col gap-5 rounded-card border p-5 sm:p-6 ${surfaceClass} ${interactiveCardClass}`;
  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-foreground ${iconClass}`}
        >
          {icon}
        </span>
        {badge}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-heading text-xl font-extrabold leading-tight tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>
      {meta ? (
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
          {meta}
        </p>
      ) : null}
      <div className="mt-auto flex items-center gap-1.5 border-t border-foreground/10 pt-4 font-heading text-sm font-bold text-foreground">
        {ctaLabel}
        <IconArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
      </div>
    </>
  );

  if (track) {
    return (
      <TrackedLink href={href} track={track} className={className}>
        {content}
      </TrackedLink>
    );
  }
  return (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
