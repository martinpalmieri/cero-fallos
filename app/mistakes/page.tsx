import type { Metadata } from "next";
import { MistakesClient } from "@/components/MistakesClient";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Repasar fallos",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MistakesPage() {
  return <MistakesClient questions={getPublishedQuestions()} />;
}
