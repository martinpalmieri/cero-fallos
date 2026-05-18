import topicsJson from "@/data/dgt/topics.json";

export type Topic = {
  id: string;
  label: string;
  description: string;
};

const topics = topicsJson as Topic[];
const topicById = new Map(topics.map((t) => [t.id, t]));

export function getTopics(): Topic[] {
  return topics;
}

export function getTopicLabel(id: string): string {
  return topicById.get(id)?.label ?? id;
}
