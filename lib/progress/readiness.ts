import type { QuestionProgressMap } from "@/lib/progress/localProgress";
import type { Question } from "@/lib/questions/schema";

export type ReadinessLevel =
  | "no_data"
  | "starting"
  | "needs_review"
  | "keep_practicing"
  | "exam_ready";

export type TopicWeakness = {
  topic: string;
  label: string;
  attempts: number;
  wrong: number;
  accuracy: number;
};

export type ReadinessAction = {
  label: string;
  href: string;
};

export type ReadinessSummary = {
  level: ReadinessLevel;
  score: number;
  title: string;
  message: string;
  primaryAction: ReadinessAction;
  secondaryAction?: ReadinessAction;
  answeredQuestions: number;
  totalAttempts: number;
  totalCorrect: number;
  totalWrong: number;
  accuracy: number | null;
  mistakeQuestions: number;
  weakTopics: TopicWeakness[];
};

/** Readiness only needs each question's id and topic. */
export type ReadinessQuestion = Pick<Question, "id" | "topic">;

type GetReadinessSummaryArgs = {
  progress: QuestionProgressMap;
  questions: readonly ReadinessQuestion[];
  getTopicLabel: (topic: string) => string;
};

type TopicAccumulator = {
  topic: string;
  attempts: number;
  wrong: number;
  correct: number;
};

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function getReadinessSummary({
  progress,
  questions,
  getTopicLabel,
}: GetReadinessSummaryArgs): ReadinessSummary {
  const rows = Object.values(progress);
  const questionById = new Map(questions.map((q) => [q.id, q] as const));

  let totalCorrect = 0;
  let totalWrong = 0;
  let mistakeQuestions = 0;
  const topicMap = new Map<string, TopicAccumulator>();

  for (const row of rows) {
    totalCorrect += row.timesCorrect;
    totalWrong += row.timesWrong;
    if (row.timesWrong > 0) mistakeQuestions += 1;

    const question = questionById.get(row.questionId);
    if (!question) continue;

    const existing = topicMap.get(question.topic) ?? {
      topic: question.topic,
      attempts: 0,
      wrong: 0,
      correct: 0,
    };
    existing.attempts += row.timesCorrect + row.timesWrong;
    existing.wrong += row.timesWrong;
    existing.correct += row.timesCorrect;
    topicMap.set(question.topic, existing);
  }

  const totalAttempts = totalCorrect + totalWrong;
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const answeredQuestions = rows.length;

  const weakTopics: TopicWeakness[] = [];
  for (const acc of topicMap.values()) {
    if (acc.attempts < 2) continue;
    const topicAccuracy = Math.round((acc.correct / acc.attempts) * 100);
    if (topicAccuracy >= 75) continue;
    weakTopics.push({
      topic: acc.topic,
      label: getTopicLabel(acc.topic),
      attempts: acc.attempts,
      wrong: acc.wrong,
      accuracy: topicAccuracy,
    });
  }

  weakTopics.sort((a, b) => {
    if (a.accuracy !== b.accuracy) return a.accuracy - b.accuracy;
    return b.wrong - a.wrong;
  });
  const topWeakTopics = weakTopics.slice(0, 3);

  const base = accuracy ?? 0;
  const coverageBonus = Math.min(
    20,
    Math.round((answeredQuestions / 80) * 20),
  );
  const mistakePenalty = Math.min(25, mistakeQuestions * 2);
  const score = clamp(base + coverageBonus - mistakePenalty, 0, 100);

  let level: ReadinessLevel;
  if (totalAttempts === 0) {
    level = "no_data";
  } else if (totalAttempts < 20) {
    level = "starting";
  } else if (mistakeQuestions >= 10 || topWeakTopics.length > 0) {
    level = "needs_review";
  } else if (
    score >= 85 &&
    accuracy !== null &&
    accuracy >= 85 &&
    totalAttempts >= 40
  ) {
    level = "exam_ready";
  } else {
    level = "keep_practicing";
  }

  const copy = COPY_BY_LEVEL[level];

  return {
    level,
    score,
    title: copy.title,
    message: copy.message,
    primaryAction: copy.primaryAction,
    secondaryAction: copy.secondaryAction,
    answeredQuestions,
    totalAttempts,
    totalCorrect,
    totalWrong,
    accuracy,
    mistakeQuestions,
    weakTopics: topWeakTopics,
  };
}

type LevelCopy = {
  title: string;
  message: string;
  primaryAction: ReadinessAction;
  secondaryAction?: ReadinessAction;
};

const COPY_BY_LEVEL: Record<ReadinessLevel, LevelCopy> = {
  no_data: {
    title: "Todavía no sabemos tu nivel.",
    message:
      "Responde algunas preguntas para que Cero Fallos detecte qué temas te cuestan más.",
    primaryAction: { label: "Practicar preguntas", href: "/practice" },
    secondaryAction: { label: "Ver temas", href: "/temas" },
  },
  starting: {
    title: "Estás empezando.",
    message:
      "Todavía hay pocos datos. Haz algunas sesiones rápidas antes de medir tu nivel con un simulacro.",
    primaryAction: { label: "Practicar preguntas", href: "/practice" },
    secondaryAction: { label: "Practicar por temas", href: "/temas" },
  },
  needs_review: {
    title: "Primero conviene repasar fallos.",
    message:
      "Tienes preguntas y temas que se repiten en tus errores. Repásalos antes de hacer otro simulacro.",
    primaryAction: { label: "Repasar fallos", href: "/mistakes" },
    secondaryAction: { label: "Practicar por temas", href: "/temas" },
  },
  keep_practicing: {
    title: "Vas bien, pero todavía falta regularidad.",
    message:
      "Sigue practicando hasta sostener buenos resultados con menos fallos repetidos.",
    primaryAction: { label: "Practicar preguntas", href: "/practice" },
    secondaryAction: { label: "Hacer simulacro", href: "/test" },
  },
  exam_ready: {
    title: "Buen nivel. Prueba un simulacro completo.",
    message:
      "Tu precisión es sólida. Ahora mídete con 30 preguntas, 30 minutos y sin feedback hasta el final.",
    primaryAction: { label: "Hacer simulacro", href: "/test" },
    secondaryAction: { label: "Repasar fallos", href: "/mistakes" },
  },
};
