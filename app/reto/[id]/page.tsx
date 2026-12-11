import type { Metadata } from "next";
import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChallengeExperience } from "@/components/ChallengeExperience";
import { deriveReferralId } from "@/lib/analytics/referral";
import { decodeChallenge } from "@/lib/challenges/token";
import { resolveChallengeQuestions } from "@/lib/challenges/resolveChallenge";
import {
  challengeLandingCopy,
  formatWrongLabel,
} from "@/lib/challenges/copy";
import { primaryButtonBaseClass } from "@/lib/ui/buttonClasses";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const challenge = decodeChallenge(id);
  const description = challenge
    ? `${challengeLandingCopy(challenge.wrong).lead} ¿Puedes hacerlo mejor?`
    : "Reto de simulacro del permiso B en Cero Fallos.";
  const title = challenge
    ? `Reto: ${formatWrongLabel(challenge.wrong)}`
    : "Reto no disponible";

  const path = `/reto/${encodeURIComponent(id)}`;

  return {
    title,
    description,
    robots: { index: false, follow: false },
    ...buildShareMetadata({
      title,
      description,
      path,
      image: { path: `${path}/opengraph-image`, alt: `${title} — Cero Fallos` },
    }),
  };
}

export default async function ChallengePage({ params }: PageProps) {
  const { id } = await params;
  const challenge = decodeChallenge(id);
  if (!challenge) notFound();

  const questions = resolveChallengeQuestions(challenge.ids);
  if (!questions) {
    return (
      <main className="mx-auto flex w-full max-w-[40rem] flex-1 flex-col gap-4 px-4 py-14 sm:px-6">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Este reto ya no está disponible
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Alguna pregunta de ese simulacro ya no forma parte de la práctica
          pública. Puedes hacer un simulacro nuevo.
        </p>
        <Link href="/test" className={`${primaryButtonBaseClass} w-full sm:w-auto`}>
          Hacer simulacro
        </Link>
      </main>
    );
  }

  const referralId = await deriveReferralId(id);

  return (
    <ChallengeExperience
      referralId={referralId ?? undefined}
      questions={questions}
      challengerWrong={challenge.wrong}
      challengerSeconds={challenge.seconds}
    />
  );
}
