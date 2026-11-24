"use client";

import { useEffect, useRef } from "react";
import {
  trackSeoLandingViewed,
  type SeoLandingPageType,
} from "@/lib/analytics/events";

type TrackSeoLandingProps = {
  pageType: SeoLandingPageType;
  slug: string;
  topic?: string;
};

export function TrackSeoLanding({ pageType, slug, topic }: TrackSeoLandingProps) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;
    trackSeoLandingViewed({ page_type: pageType, slug, topic });
  }, [pageType, slug, topic]);

  return null;
}
