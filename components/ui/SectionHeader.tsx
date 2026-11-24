import type { ReactNode } from "react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Eyebrow } from "@/components/ui/Eyebrow";

type SectionHeaderProps = {
  /** Heading id, so the parent section can use `aria-labelledby`. */
  id?: string;
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { href: string; label: string };
};

export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
      <div className="flex max-w-2xl flex-col gap-3">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <h2
          id={id}
          className="font-heading text-2xl font-extrabold leading-tight tracking-[-0.025em] text-foreground sm:text-[2rem]"
        >
          {title}
        </h2>
        {description ? (
          <p className="text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <ArrowLink href={action.href} className="shrink-0">
          {action.label}
        </ArrowLink>
      ) : null}
    </div>
  );
}
