"use client";
import { Analytics } from "@vercel/analytics/next";
import { usePathname } from "next/navigation";
import { isAccountPath } from "@/lib/accounts/paths";
export function PublicAnalytics() {
  const pathname = usePathname();
  return (
    <Analytics
      beforeSend={(event) => {
        if (
          isAccountPath(pathname) ||
          isAccountPath(new URL(event.url).pathname)
        )
          return null;
        const url = new URL(event.url);
        url.search = "";
        url.hash = "";
        return { ...event, url: url.toString() };
      }}
    />
  );
}
