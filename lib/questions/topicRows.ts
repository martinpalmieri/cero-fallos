import { getPublishedQuestions } from "./loadQuestions";
import { getTopics } from "./topics";

export type PublishedTopicRow = {
  id: string;
  label: string;
  description: string;
  count: number;
};

/** Topics with public questions, most questions first, then alphabetical. */
export function getPublishedTopicRows(): PublishedTopicRow[] {
  const counts = new Map<string, number>();
  for (const question of getPublishedQuestions()) {
    counts.set(question.topic, (counts.get(question.topic) ?? 0) + 1);
  }

  const topicById = new Map(getTopics().map((topic) => [topic.id, topic]));
  const rows: PublishedTopicRow[] = [];
  for (const [id, count] of counts) {
    const topic = topicById.get(id);
    rows.push({
      id,
      label: topic?.label ?? id,
      description: topic?.description ?? "",
      count,
    });
  }

  rows.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.label.localeCompare(b.label, "es");
  });

  return rows;
}
