import type { EligibilityStatus } from "@/lib/permiso-b/content";
import { STATUS_LABELS } from "@/lib/permiso-b/content";

const dotClass: Record<EligibilityStatus, string> = {
  yes: "bg-success",
  conditional: "bg-primary",
  no: "bg-danger",
};

type StatusPillProps = {
  status: EligibilityStatus;
};

/** "Sí / Con condiciones / No" with a colour dot; text stays black for contrast. */
export function StatusPill({ status }: StatusPillProps) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-1 text-xs font-bold text-foreground">
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dotClass[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}
