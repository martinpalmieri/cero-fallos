import Link from "next/link";
import { TopicIconChip } from "@/lib/ui/icons";

type TopicChipProps = {
  label: string;
  count: number;
  href?: string;
  topicId?: string;
};

export function TopicChip({ label, count, href, topicId }: TopicChipProps) {
  const content = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        {topicId ? (
          <TopicIconChip
            topicId={topicId}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
          />
        ) : null}
        <span className="truncate text-sm font-medium text-foreground">
          {label}
        </span>
      </div>
      <span className="font-heading shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold tabular-nums text-muted-foreground">
        {count}
      </span>
    </>
  );

  const baseClass =
    "flex items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 shadow-soft transition-colors hover:border-border-strong hover:bg-muted/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

  if (href) {
    return (
      <Link href={href} className={baseClass}>
        {content}
      </Link>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
