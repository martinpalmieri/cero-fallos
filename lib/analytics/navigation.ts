import { isAccountPath } from "@/lib/accounts/paths";
import { setPendingEntry } from "@/lib/analytics/entryContext";
import { trackNavigationClicked } from "@/lib/analytics/events";

/**
 * Header and mobile-menu clicks to public destinations. Private account
 * destinations are not recorded at all, so navigation analytics never carry
 * account destinations or account status.
 */
export function recordNavigationClick(args: {
  source: "header" | "mobile_menu";
  placement: "primary" | "secondary";
  href: string;
}): void {
  const path = args.href.split("#")[0] || "/";
  if (isAccountPath(path)) return;
  trackNavigationClicked(args);
  setPendingEntry("navigation", args.href);
}
