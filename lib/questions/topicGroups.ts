import type { PublishedTopicRow } from "./topicRows";

export type TopicGroup = {
  id: string;
  label: string;
  topicIds: readonly string[];
};

/** Soft thematic groups for the temas index — comprehension aid, not a new taxonomy. */
export const TOPIC_GROUPS: readonly TopicGroup[] = [
  {
    id: "circulacion",
    label: "Circulación",
    topicIds: [
      "senales",
      "prioridad",
      "maniobras",
      "via",
      "velocidad-distancias",
    ],
  },
  {
    id: "conductor",
    label: "Conductor y seguridad",
    topicIds: [
      "estado-conductor",
      "seguridad",
      "accidentes",
      "conduccion-segura",
      "conduccion-preventiva",
      "obligaciones",
    ],
  },
  {
    id: "vehiculo",
    label: "Vehículo",
    topicIds: ["vehiculo", "mecanica", "luces", "documentacion"],
  },
  {
    id: "otros",
    label: "Otros temas",
    topicIds: [
      "definiciones",
      "personas-cargas",
      "movilidad-personal",
      "medio-ambiente",
      "puntos-sanciones",
    ],
  },
] as const;

export type GroupedTopics = {
  group: TopicGroup;
  topics: PublishedTopicRow[];
};

export function groupPublishedTopics(
  topics: readonly PublishedTopicRow[],
): GroupedTopics[] {
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const used = new Set<string>();
  const groups: GroupedTopics[] = [];

  for (const group of TOPIC_GROUPS) {
    const rows: PublishedTopicRow[] = [];
    for (const id of group.topicIds) {
      const row = byId.get(id);
      if (!row) continue;
      rows.push(row);
      used.add(id);
    }
    if (rows.length > 0) {
      groups.push({ group, topics: rows });
    }
  }

  const leftovers = topics.filter((topic) => !used.has(topic.id));
  if (leftovers.length > 0) {
    groups.push({
      group: {
        id: "mas",
        label: "Más temas",
        topicIds: leftovers.map((t) => t.id),
      },
      topics: leftovers,
    });
  }

  return groups;
}
