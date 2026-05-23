import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import {
  buildSeoPageMetadata,
  getSeoPageConfig,
  SEO_PAGE_SLUGS,
} from "@/lib/seo/permisoBPages";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return SEO_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getSeoPageConfig(slug);

  if (!config) {
    return {};
  }

  return buildSeoPageMetadata(config);
}

export default async function SeoPermisoBPage({ params }: PageProps) {
  const { slug } = await params;
  const config = getSeoPageConfig(slug);

  if (!config) {
    notFound();
  }

  return <SeoLandingPage config={config} />;
}
