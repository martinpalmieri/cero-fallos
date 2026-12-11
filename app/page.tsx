import type { Metadata } from "next";
import { AuthLinkCleanup } from "@/components/accounts/AuthLinkCleanup";
import { FinalCta } from "@/components/home/FinalCta";
import { HomeHero } from "@/components/home/HomeHero";
import { HomePreparation } from "@/components/home/HomePreparation";
import { HomeResources } from "@/components/home/HomeResources";
import { PracticeModes } from "@/components/home/PracticeModes";
import { QuestionBankFacts } from "@/components/home/QuestionBankFacts";
import { TopicsPreview } from "@/components/home/TopicsPreview";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getQuestionStats } from "@/lib/questions/stats";
import { getPublishedTopicRows } from "@/lib/questions/topicRows";
import type { ReadinessQuestion } from "@/lib/progress/readiness";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cero Fallos - Practica el teórico del permiso B",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.ogDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.ogDescription,
  },
};

export default function Home() {
  const stats = getQuestionStats();
  const topicRows = getPublishedTopicRows();
  // The progress widget only needs id → topic; sending full questions would
  // serialize the whole public bank into the page.
  const readinessQuestions: ReadinessQuestion[] = getPublishedQuestions().map(
    ({ id, topic }) => ({ id, topic }),
  );

  return (
    <main className="flex flex-1 flex-col">
      {/* Supabase email links land on the Site URL; send them to the OTP screen. */}
      <AuthLinkCleanup />
      <HomeHero />
      <HomePreparation questions={readinessQuestions} />
      <PracticeModes />
      <TopicsPreview topics={topicRows} />
      <QuestionBankFacts
        usableQuestions={stats.usableForTests}
        totalQuestions={stats.total}
        referenceQuestions={stats.byStatus.reference_only ?? 0}
        topicCount={topicRows.length}
      />
      <HomeResources />
      <FinalCta />
    </main>
  );
}
