import { z } from "zod";

export const topicIds = [
  "definiciones",
  "documentacion",
  "estado-conductor",
  "obligaciones",
  "seguridad",
  "vehiculo",
  "luces",
  "senales",
  "via",
  "velocidad-distancias",
  "maniobras",
  "prioridad",
  "personas-cargas",
  "conduccion-segura",
  "mecanica",
  "accidentes",
  "conduccion-preventiva",
  "puntos-sanciones",
  "movilidad-personal",
  "medio-ambiente",
] as const;

export const answerSchema = z.object({
  id: z.enum(["A", "B", "C"]),
  text: z.string().min(1),
});

const sourceSchema = z
  .object({
    title: z.string().optional(),
    url: z.string().optional(),
    page: z.number().int().optional(),
    article: z.string().optional(),
    note: z.string().optional(),
  })
  .optional();

export const questionSchema = z.object({
  id: z.string().min(1),
  license: z.literal("B"),
  status: z.enum(["draft", "reviewed", "published", "archived", "reference_only"]),
  topic: z.enum(topicIds),
  subtopic: z.string().optional(),
  question: z.string().min(1),
  imageUrl: z.string().optional(),
  answers: z.array(answerSchema).length(3),
  correctAnswerId: z.enum(["A", "B", "C"]),
  explanation: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  tags: z.array(z.string()),
  sourceType: z.enum([
    "law",
    "manual",
    "dgt_public",
    "public_reference",
    "own_generated",
  ]),
  source: sourceSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const questionsSchema = z.array(questionSchema);

export type Answer = z.infer<typeof answerSchema>;
export type Question = z.infer<typeof questionSchema>;
export type TopicId = (typeof topicIds)[number];
