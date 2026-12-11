import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import { notFound } from "next/navigation";
import { TopicPracticeClient } from "@/components/TopicPracticeClient";
import { createExamQuestions, orderAttemptAnswers } from "@/lib/questions/createExam";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getTopicLabel } from "@/lib/questions/topics";

export const dynamic = "force-dynamic";

const TOPIC_PRACTICE_COUNT = 10;

type TopicPageParams = Promise<{ topic: string }>;

function getQuestionsForTopic(topic: string) {
  return getPublishedQuestions().filter((question) => question.topic === topic);
}

export async function generateMetadata({
  params,
}: {
  params: TopicPageParams;
}): Promise<Metadata> {
  const { topic } = await params;
  const topicQuestions = getQuestionsForTopic(topic);

  if (topicQuestions.length === 0) {
    return {
      title: "Tema no encontrado",
    };
  }

  const topicLabel = getTopicLabel(topic);
  const title = `Test de ${topicLabel} para el permiso B`;
  const description = `Practica preguntas de ${topicLabel} para preparar el examen teórico del permiso B.`;
  const path = `/temas/${topic}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    ...buildShareMetadata({ title, description, path }),
  };
}

export default async function TopicPracticePage({
  params,
}: {
  params: TopicPageParams;
}) {
  const { topic } = await params;
  const topicQuestions = getQuestionsForTopic(topic);

  if (topicQuestions.length === 0) {
    notFound();
  }

  const questions = createExamQuestions(topicQuestions, {
    count: TOPIC_PRACTICE_COUNT,
  });

  if (questions.length === 0) {
    notFound();
  }

  return (
    <TopicPracticeClient
      topic={topic}
      topicLabel={getTopicLabel(topic)}
      questions={orderAttemptAnswers(questions)}
    />
  );
}
