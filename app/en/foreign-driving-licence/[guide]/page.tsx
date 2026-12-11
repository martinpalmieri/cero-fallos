import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ForeignLicenceGuide } from "@/components/foreign-licence/ForeignLicenceGuide";
import { buildGuideMetadata } from "@/lib/foreign-licences/metadata";
import { guideBySlug, guideSlugs } from "@/lib/foreign-licences/routes";

type PageProps = { params: Promise<{ guide: string }> };

/** Only the guides in the route manifest exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return guideSlugs("en").map((guide) => ({ guide }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const guide = guideBySlug("en", (await params).guide);
  return guide ? buildGuideMetadata(guide, "en") : {};
}

export default async function EnglishForeignLicenceGuidePage({ params }: PageProps) {
  const guide = guideBySlug("en", (await params).guide);
  if (!guide) notFound();
  return <ForeignLicenceGuide guide={guide} locale="en" />;
}
