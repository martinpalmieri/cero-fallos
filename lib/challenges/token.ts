import { z } from "zod";

const CHALLENGE_VERSION = 1 as const;
const MIN_QUESTIONS = 10;
const MAX_QUESTIONS = 30;
const MAX_TOKEN_LENGTH = 4000;
const QUESTION_ID = /^[A-Za-z0-9_-]{1,80}$/;

const challengeSchema = z
  .object({
    v: z.literal(CHALLENGE_VERSION),
    ids: z.array(z.string().regex(QUESTION_ID)).min(MIN_QUESTIONS).max(MAX_QUESTIONS),
    wrong: z.number().int().min(0).max(MAX_QUESTIONS),
    seconds: z.number().int().min(0).max(60 * 30),
  })
  .strict();

export type ChallengePayload = z.infer<typeof challengeSchema>;

export type EncodeChallengeInput = {
  questionIds: readonly string[];
  wrong: number;
  seconds: number;
};

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const padded =
    value.replaceAll("-", "+").replaceAll("_", "/") +
    "=".repeat((4 - (value.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

export function encodeChallenge(input: EncodeChallengeInput): string | null {
  const ids = [...input.questionIds];
  const seconds = Math.round(input.seconds);
  const candidate = {
    v: CHALLENGE_VERSION,
    ids,
    wrong: input.wrong,
    seconds,
  };
  const parsed = challengeSchema.safeParse(candidate);
  if (!parsed.success) return null;
  if (new Set(parsed.data.ids).size !== parsed.data.ids.length) return null;
  if (parsed.data.wrong > parsed.data.ids.length) return null;

  const token = encodeBase64Url(JSON.stringify(parsed.data));
  if (token.length > MAX_TOKEN_LENGTH) return null;
  return token;
}

export function decodeChallenge(raw: string): ChallengePayload | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_TOKEN_LENGTH) return null;

  let token = trimmed;
  if (token.includes("%")) {
    try {
      token = decodeURIComponent(token);
    } catch {
      return null;
    }
  }
  if (token.length > MAX_TOKEN_LENGTH) return null;

  const json = decodeBase64Url(token);
  if (!json) return null;

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(json);
  } catch {
    return null;
  }

  const parsed = challengeSchema.safeParse(parsedJson);
  if (!parsed.success) return null;
  if (new Set(parsed.data.ids).size !== parsed.data.ids.length) return null;
  if (parsed.data.wrong > parsed.data.ids.length) return null;
  return parsed.data;
}
