import type { Metadata } from "next";
import { ForeignLicenceGuide } from "@/components/foreign-licence/ForeignLicenceGuide";
import { buildGuideMetadata } from "@/lib/foreign-licences/metadata";

/** Arabic (RTL) edition of the Morocco guide. */
export const metadata: Metadata = buildGuideMetadata("morocco", "ar");

export default function ArabicMoroccoGuidePage() {
  return <ForeignLicenceGuide guide="morocco" locale="ar" />;
}
