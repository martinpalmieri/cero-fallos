export const pageContainerClass = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

export const cardClass = "rounded-card border border-border bg-surface";

/** Hover/focus treatment for cards that are a single link. */
export const interactiveCardClass =
  "transition-[border-color,box-shadow,translate] duration-200 hover:border-foreground hover:shadow-raised motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

/** Inline text link: dark text with a yellow underline (yellow text fails contrast). */
export const textLinkClass =
  "font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
