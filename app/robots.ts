import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

const publicDisallow = ["/mistakes", "/dev"];

export default function robots(): MetadataRoute.Robots {
  const crawlers = [
    "*",
    "OAI-SearchBot",
    "ChatGPT-User",
    "GPTBot",
    "PerplexityBot",
    "ClaudeBot",
    "anthropic-ai",
    "Googlebot",
    "Google-Extended",
    "Bingbot",
  ] as const;

  return {
    rules: crawlers.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: publicDisallow,
    })),
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
