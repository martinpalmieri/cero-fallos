/** Primary CTA — yellow when enabled, neutral when disabled (never faded yellow). */
export const primaryButtonEnabledClass =
  "bg-primary text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover";

export const primaryButtonDisabledClass =
  "disabled:cursor-not-allowed disabled:border disabled:disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none hover:disabled:bg-muted";

export const primaryButtonBaseClass = `inline-flex min-h-11 items-center justify-center rounded-full px-6 font-heading text-sm font-extrabold ${primaryButtonEnabledClass} ${primaryButtonDisabledClass}`;
