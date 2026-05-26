"use client";

import { ShareButton } from "@/components/ShareButton";
import type { ShareSource, ShareTarget } from "@/lib/analytics/events";
import { siteConfig } from "@/lib/site";

type CopyResultButtonProps = {
  text: string;
  context?: "practice" | "exam" | "topic" | "mistakes" | "game";
};

const contextToShare: Record<
  NonNullable<CopyResultButtonProps["context"]>,
  { source: ShareSource; target: ShareTarget }
> = {
  practice: { source: "practice", target: "practice" },
  exam: { source: "exam", target: "exam" },
  topic: { source: "practice", target: "practice" },
  mistakes: { source: "mistakes", target: "practice" },
  game: { source: "game", target: "game" },
};

/** @deprecated Prefer ShareButton or ShareResultCard */
export function CopyResultButton({ text, context }: CopyResultButtonProps) {
  const mapping = context ? contextToShare[context] : null;

  return (
    <ShareButton
      shareText={text}
      shareUrl={siteConfig.url}
      source={mapping?.source ?? "homepage"}
      target={mapping?.target ?? "homepage"}
      variant="secondary"
    />
  );
}
