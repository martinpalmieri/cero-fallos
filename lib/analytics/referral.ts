/**
 * Feature-scoped referral identifier for challenge links.
 *
 * The challenge token is a public, unsigned description of a test (question
 * ids, fallos and seconds); it is not an account credential. Its question
 * selection (30 ordered ids from the public bank) gives it far more than
 * 128 bits of entropy, so a domain-separated SHA-256 digest truncated to 128
 * bits can correlate the origin result and the recipients of the same link
 * without sending the token. The digest cannot be turned back into a link.
 *
 * The digest is computed from the canonical re-encoding of a validated token,
 * so percent-encoding variants of the same link map to the same id, and an
 * arbitrary or invalid value never produces an id.
 */
import { decodeChallenge, encodeChallenge } from "@/lib/challenges/token";

const DOMAIN = "cero-fallos:challenge-referral:v1:";

export function canonicalChallengeToken(rawToken: string): string | null {
  const payload = decodeChallenge(rawToken);
  if (!payload) return null;
  return encodeChallenge({
    questionIds: payload.ids,
    wrong: payload.wrong,
    seconds: payload.seconds,
  });
}

export async function deriveReferralId(rawToken: string): Promise<string | null> {
  try {
    const canonical = canonicalChallengeToken(rawToken);
    const subtle = globalThis.crypto?.subtle;
    if (!canonical || !subtle) return null;
    const digest = await subtle.digest(
      "SHA-256",
      new TextEncoder().encode(DOMAIN + canonical),
    );
    return Array.from(new Uint8Array(digest).slice(0, 16), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  } catch {
    return null;
  }
}
