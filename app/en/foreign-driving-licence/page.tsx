import type { Metadata } from "next";
import { ForeignLicenceGuide } from "@/components/foreign-licence/ForeignLicenceGuide";
import { buildGuideMetadata } from "@/lib/foreign-licences/metadata";

export const metadata: Metadata = buildGuideMetadata("hub", "en");

export default function EnglishForeignLicenceHubPage() {
  return <ForeignLicenceGuide guide="hub" locale="en" />;
}
