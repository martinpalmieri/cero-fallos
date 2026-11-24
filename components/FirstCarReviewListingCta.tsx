"use client";

import { trackFirstCarCtaClicked } from "@/lib/analytics/events";

export function FirstCarReviewListingCta() {
  return (
    <button
      type="button"
      aria-disabled="true"
      onClick={() =>
        trackFirstCarCtaClicked({ source: "review_listing_placeholder" })
      }
      className="inline-flex h-11 cursor-not-allowed items-center justify-center rounded-control border border-primary-hover bg-primary px-5 text-sm font-bold text-primary-foreground opacity-80"
    >
      Próximamente
    </button>
  );
}
