import Link from "next/link";
import { TrackedLink, type LinkTracking } from "@/components/analytics/TrackedLink";
import {
  IconArrowRight,
  IconChevronRight,
  TopicIconChip,
} from "@/lib/ui/icons";
import { cardClass, interactiveCardClass } from "@/lib/ui/layout";

type TopicCardProps = {
  href: string;
  topicId: string;
  label: string;
  count: number;
  description?: string;
  labelAs?: "span" | "h2" | "h3";
  track?: LinkTracking;
};

/** Row on mobile, tile from `sm` up. */
export function TopicCard({
  href,
  topicId,
  label,
  count,
  description,
  labelAs: Label = "span",
  track,
}: TopicCardProps) {
  const className = `group flex h-full items-center gap-4 p-4 sm:flex-col sm:items-stretch sm:gap-4 sm:p-5 ${cardClass} ${interactiveCardClass}`;
  const content = (
    <>
      <div className="flex shrink-0 items-start justify-between">
        <TopicIconChip topicId={topicId} />
        <IconArrowRight className="hidden h-5 w-5 text-muted-foreground transition-[color,translate] group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 sm:block" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Label className="font-heading text-base font-bold leading-snug tracking-tight text-foreground">
          {label}
        </Label>
        {description ? (
          <p className="hidden text-sm leading-relaxed text-muted-foreground sm:block">
            {description}
          </p>
        ) : null}
        <p className="text-sm text-muted-foreground sm:mt-auto">
          {count} {count === 1 ? "pregunta" : "preguntas"}
        </p>
      </div>
      <IconChevronRight className="h-5 w-5 shrink-0 text-muted-foreground sm:hidden" />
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
