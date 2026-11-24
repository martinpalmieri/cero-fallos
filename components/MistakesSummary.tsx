import { StatItem } from "@/components/ui/StatItem";
import { cardClass } from "@/lib/ui/layout";

type MistakesSummaryProps = {
  pendingCount: number;
  topicCount: number;
  resolvedCount: number;
  repeatedCount?: number;
};

export function MistakesSummary({
  pendingCount,
  topicCount,
  resolvedCount,
  repeatedCount,
}: MistakesSummaryProps) {
  return (
    <div className="flex flex-col gap-3">
      <dl
        className={`grid grid-cols-3 divide-x divide-border overflow-hidden ${cardClass}`}
      >
        <StatItem
          className="p-4 sm:p-5"
          label="Para repasar"
          value={pendingCount}
        />
        <StatItem className="p-4 sm:p-5" label="Temas" value={topicCount} />
        <StatItem
          className="p-4 sm:p-5"
          label="Corregidas"
          value={resolvedCount}
        />
      </dl>
      {typeof repeatedCount === "number" && repeatedCount > 0 ? (
        <p className="text-sm text-muted-foreground">
          Fallos repetidos: {repeatedCount}
        </p>
      ) : null}
    </div>
  );
}
