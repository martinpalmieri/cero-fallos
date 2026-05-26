import { siteConfig } from "@/lib/site";

export const shareUrls = {
  home: siteConfig.url,
  practice: `${siteConfig.url}/practice`,
  test: `${siteConfig.url}/test`,
  game: `${siteConfig.url}/jugar`,
  mistakes: `${siteConfig.url}/practice`,
} as const;
