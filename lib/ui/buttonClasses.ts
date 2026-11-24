export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

const focusRingClass =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const controlBaseClass = `inline-flex items-center justify-center gap-2 rounded-control font-heading font-bold leading-tight transition-colors ${focusRingClass}`;

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-13 px-6 text-base",
};

/** Primary CTA — yellow when enabled, neutral when disabled (never faded yellow). */
export const primaryButtonEnabledClass =
  "border border-primary-hover bg-primary text-primary-foreground hover:bg-primary-hover";

export const primaryButtonDisabledClass =
  "disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 hover:disabled:bg-muted";

const variantClasses: Record<ButtonVariant, string> = {
  primary: `${primaryButtonEnabledClass} ${primaryButtonDisabledClass}`,
  secondary:
    "border border-foreground bg-surface text-foreground hover:bg-muted",
  ghost:
    "text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth = false,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
} = {}): string {
  return [
    controlBaseClass,
    sizeClasses[size],
    variantClasses[variant],
    fullWidth ? "w-full" : "",
  ]
    .filter(Boolean)
    .join(" ");
}

export const primaryButtonBaseClass = buttonClass({ variant: "primary" });

/** Secondary outline control (links and buttons). */
export const secondaryControlClass = buttonClass({ variant: "secondary" });

export const secondaryLinkClass = `${secondaryControlClass} w-full sm:w-auto`;

/** Neutral navigation control (e.g. Anterior). */
export const outlineButtonClass = `inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-control border border-border-strong bg-surface px-5 font-heading text-sm font-semibold text-foreground transition-colors hover:border-foreground hover:bg-muted ${focusRingClass} disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 sm:w-auto`;
