import Link from "next/link";
import { ModeIconChip, type ModeIconKey } from "@/lib/ui/icons";

type ModeCardProps = {
  title: string;
  description: string;
  href: string;
  variant?: "default" | "strong" | "primary";
  icon?: ModeIconKey;
};

const variantClasses = {
  default:
    "border-border bg-surface shadow-card hover:border-border-strong hover:bg-muted/50",
  strong:
    "border-surface-strong bg-surface-strong text-white shadow-card hover:opacity-95",
  primary:
    "border-primary bg-primary text-primary-foreground shadow-soft hover:bg-primary-hover",
};

export function ModeCard({
  title,
  description,
  href,
  variant = "default",
  icon,
}: ModeCardProps) {
  const isAccent = variant !== "default";

  return (
    <Link
      href={href}
      className={`flex flex-col gap-2 rounded-card border p-6 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${variantClasses[variant]}`}
    >
      {icon ? <ModeIconChip mode={icon} variant={variant} /> : null}
      <h3 className="font-heading text-lg font-bold tracking-tight text-inherit">
        {title}
      </h3>
      <p
        className={`text-sm leading-relaxed ${isAccent ? "text-white/85" : "text-muted-foreground"}`}
      >
        {description}
      </p>
    </Link>
  );
}
