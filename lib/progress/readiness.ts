import {
  hasAnyMistake,
  isPendingMistake,
  type QuestionProgressMap,
} from "@/lib/progress/localProgress";
import type { Question } from "@/lib/questions/schema";

export type ReadinessLevel =
  | "no_data"
  | "starting"
  | "needs_review"
  | "keep_practicing"
  | "try_mock_exam";

export const MIN_PREPARATION_QUESTIONS = 30;
export const MIN_PREPARATION_TOPICS = 5;
const EVIDENCE_DISCOUNT_QUESTIONS = 5;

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
  score: number | null;
  title: string;
  message: string;
  primaryAction: ReadinessAction;
  secondaryAction?: ReadinessAction;
  answeredQuestions: number;
  answeredTopics: number;
  bankQuestions: number;
  totalAttempts: number;
  totalCorrect: number;
  totalWrong: number;
  accuracy: number | null;
  mistakeQuestions: number;
  pendingMistakeQuestions: number;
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
  pendingMistakes: number;
};

export function getReadinessSummary({
  progress,
  questions,
  getTopicLabel,
}: GetReadinessSummaryArgs): ReadinessSummary {
  let totalCorrect = 0;
  let totalWrong = 0;
  let mistakeQuestions = 0;
  let pendingMistakeQuestions = 0;
  let preparedQuestions = 0;
  let answeredQuestions = 0;
  const topicMap = new Map<string, TopicAccumulator>();

  for (const { id, topic } of questions) {
    const row = progress[id];
    if (!row || row.questionId !== id) continue;

    const { timesCorrect, timesWrong } = row;
    const attempts = timesCorrect + timesWrong;
    if (attempts === 0) continue;

    answeredQuestions += 1;
    totalCorrect += timesCorrect;
    totalWrong += timesWrong;
    if (hasAnyMistake(row)) mistakeQuestions += 1;
    const pending = isPendingMistake(row);
    if (pending) pendingMistakeQuestions += 1;
    else preparedQuestions += 1;

    const existing = topicMap.get(topic) ?? {
      topic,
      attempts: 0,
      wrong: 0,
      correct: 0,
      pendingMistakes: 0,
    };
    existing.attempts += attempts;
    existing.wrong += timesWrong;
    existing.correct += timesCorrect;
    if (pending) existing.pendingMistakes += 1;
    topicMap.set(topic, existing);
  }

  const totalAttempts = totalCorrect + totalWrong;
  const accuracy =
    totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;
  const answeredTopics = topicMap.size;

  const weakTopics: TopicWeakness[] = [];
  let hasPendingWeakTopic = false;
  for (const acc of topicMap.values()) {
    if (acc.attempts < 2) continue;
    const topicAccuracy = Math.round((acc.correct / acc.attempts) * 100);
    if (topicAccuracy >= 75) continue;
    hasPendingWeakTopic ||= acc.pendingMistakes > 0;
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

  const hasEvidence =
    answeredQuestions >= MIN_PREPARATION_QUESTIONS &&
    answeredTopics >= MIN_PREPARATION_TOPICS;
  // Each answered question without a pending mistake contributes once.
  // Successful review restores its credit until a later miss reopens it.
  const score = hasEvidence
    ? Math.min(99, Math.round(100 * preparedQuestions / (answeredQuestions + EVIDENCE_DISCOUNT_QUESTIONS)))
    : null;

  let level: ReadinessLevel;
  if (totalAttempts === 0) {
    level = "no_data";
  } else if (answeredQuestions < 20) {
    level = "starting";
  } else if (pendingMistakeQuestions >= 10 || hasPendingWeakTopic) {
    level = "needs_review";
  } else if (score !== null && score >= 85) {
    level = "try_mock_exam";
  } else {
    level = "keep_practicing";
  }

  const copy = COPY_BY_LEVEL[level];
  const secondaryAction = copy.secondaryAction?.href === "/mistakes" && pendingMistakeQuestions === 0
    ? undefined
    : copy.secondaryAction;

  return {
    level,
    score,
    title: copy.title,
    message: copy.message,
    primaryAction: copy.primaryAction,
    secondaryAction,
    answeredQuestions,
    answeredTopics,
    bankQuestions: questions.length,
    totalAttempts,
    totalCorrect,
    totalWrong,
    accuracy,
    mistakeQuestions,
    pendingMistakeQuestions,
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
  try_mock_exam: {
    title: "Prueba un simulacro completo.",
    message:
      "Practica con 30 preguntas en 30 minutos y consulta la corrección al terminar.",
    primaryAction: { label: "Hacer simulacro", href: "/test" },
    secondaryAction: { label: "Repasar fallos", href: "/mistakes" },
  },
};
