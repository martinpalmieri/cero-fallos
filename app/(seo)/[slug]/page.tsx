import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PermisoBEligibilityPage } from "@/components/permiso-b/PermisoBEligibilityPage";
import { SeoLandingPage } from "@/components/SeoLandingPage";
import { StudyLandingPage } from "@/components/StudyLandingPage";
import {
  buildPermisoBEligibilityMetadata,
  isPermisoBEligibilitySlug,
} from "@/lib/permiso-b/metadata";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import {
  selectStudyQuestions,
  selectSummaryMiniTestQuestions,
} from "@/lib/seo/selectStudyQuestions";
import {
  buildSeoPageMetadata,
  getSeoPageConfig,
  SEO_PAGE_SLUGS,
} from "@/lib/seo/permisoBPages";
import {
  buildStudyPageMetadata,
  getStudyPage,
  getStudyPageSlugs,
} from "@/lib/seo/studyPages";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return [...SEO_PAGE_SLUGS, ...getStudyPageSlugs()].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // Dedicated reference page: owns its own metadata (title, canonical, OG).
  if (isPermisoBEligibilitySlug(slug)) {
    return buildPermisoBEligibilityMetadata();
  }

  const seoConfig = getSeoPageConfig(slug);
  if (seoConfig) return buildSeoPageMetadata(seoConfig);

  const studyConfig = getStudyPage(slug);
  if (studyConfig) return buildStudyPageMetadata(studyConfig);

  return {};
}

export default async function SeoPermisoBPage({ params }: PageProps) {
  const { slug } = await params;

  if (isPermisoBEligibilitySlug(slug)) {
    return <PermisoBEligibilityPage />;
  }

  const seoConfig = getSeoPageConfig(slug);
  if (seoConfig) {
    const miniTestQuestions = seoConfig.miniTest
      ? selectSummaryMiniTestQuestions(getPublishedQuestions(), seoConfig.summarySections ?? [])
      : undefined;
    return <SeoLandingPage config={seoConfig} miniTestQuestions={miniTestQuestions} />;
  }

  const studyConfig = getStudyPage(slug);
  if (!studyConfig) notFound();

  const questions = selectStudyQuestions(getPublishedQuestions(), {
    topicId: studyConfig.topicId,
    count: studyConfig.miniCount,
    match: studyConfig.match,
    minMatched: 3,
  });

  if (questions.length === 0) notFound();

  return <StudyLandingPage config={studyConfig} questions={questions} />;
}
