import { MistakesClient } from "@/components/MistakesClient";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";

export const dynamic = "force-dynamic";

export default function MistakesPage() {
  return <MistakesClient questions={getPublishedQuestions()} />;
}
