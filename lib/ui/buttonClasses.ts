/** Primary CTA — yellow when enabled, neutral when disabled (never faded yellow). */
export const primaryButtonEnabledClass =
  "bg-primary text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover";

export const primaryButtonDisabledClass =
  "disabled:cursor-not-allowed disabled:border disabled:disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none hover:disabled:bg-muted";

export const primaryButtonBaseClass = `inline-flex min-h-11 items-center justify-center rounded-full px-6 font-heading text-sm font-extrabold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${primaryButtonEnabledClass} ${primaryButtonDisabledClass}`;

/** Secondary outline control (links and buttons). */
export const secondaryControlClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-border-strong bg-surface px-6 font-heading text-sm font-bold text-foreground transition-colors hover:border-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

export const secondaryLinkClass = `${secondaryControlClass} w-full sm:w-auto`;

/** Neutral navigation control (e.g. Anterior). */
export const outlineButtonClass = `inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border border-border bg-surface px-5 font-heading text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:cursor-not-allowed disabled:border-border disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 sm:w-auto`;
