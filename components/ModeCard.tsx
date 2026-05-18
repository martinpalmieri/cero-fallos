import Link from "next/link";

type ModeCardProps = {
  title: string;
  description: string;
  href: string;
  variant?: "default" | "strong" | "primary";
};

const variantClasses = {
  default:
    "border-border bg-surface hover:border-foreground/20",
  strong:
    "border-surface-strong bg-surface-strong text-white hover:opacity-95",
  primary:
    "border-primary bg-primary text-primary-foreground hover:opacity-95",
};

export function ModeCard({
  title,
  description,
  href,
  variant = "default",
}: ModeCardProps) {
  const isAccent = variant !== "default";

  return (
    <Link
      href={href}
      className={`flex flex-col gap-2 rounded-2xl border p-6 transition-colors ${variantClasses[variant]}`}
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      <p
        className={`text-sm leading-relaxed ${isAccent ? "text-white/85" : "text-muted-foreground"}`}
      >
        {description}
      </p>
    </Link>
  );
}
