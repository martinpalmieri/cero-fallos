// Settings-list pieces for Mi cuenta. Server components: no client JS.
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/mi-carnet/icons";

export function SettingsSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const id = `ajustes-${title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2
        id={id}
        className="mb-2 px-1 text-sm font-bold uppercase tracking-wider text-muted-foreground"
      >
        {title}
      </h2>
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
        {children}
      </div>
    </section>
  );
}

export function SettingsLink({
  icon,
  label,
  detail,
  href,
  download = false,
  tone = "default",
}: {
  icon: string;
  label: string;
  detail?: string;
  href: string;
  /** A file download (not a page): a plain link, never client navigation. */
  download?: boolean;
  tone?: "default" | "danger";
}) {
  const danger = tone === "danger";
  const className =
    "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground sm:px-5";
  const inner = (
    <>
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${danger ? "bg-danger-soft text-danger" : "bg-muted"}`}
      >
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block font-semibold ${danger ? "text-danger" : ""}`}
        >
          {label}
        </span>
        {detail && (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        )}
      </span>
      {!download && (
        <Icon name="right" className="h-4 w-4 text-muted-foreground" />
      )}
    </>
  );
  return download ? (
    <a href={href} download className={className}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}
