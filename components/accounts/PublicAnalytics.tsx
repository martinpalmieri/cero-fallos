"use client";
import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { isAccountPath } from "@/lib/accounts/paths";
import { normalizePublicPath } from "@/lib/analytics/sanitize";
export function PublicAnalytics() {
  const pathname = usePathname();
  return (
    <Analytics
      beforeSend={(event) => {
        try {
          if (isAccountPath(pathname)) return null;
          const url = new URL(event.url);
          if (isAccountPath(url.pathname)) return null;
          // Same rules as PostHog: no query, no fragment, no challenge token.
          const path = normalizePublicPath(url.pathname);
          if (!path) return null;
          url.pathname = path;
          url.search = "";
          url.hash = "";
          return { ...event, url: url.toString() };
        } catch {
          return null;
        }
      }}
    />
  );
}
