import { decodeChallenge } from "@/lib/challenges/token";
import { formatWrongLabel } from "@/lib/challenges/copy";
import examConfig from "@/data/dgt/exam.config.json";
import { renderShareImage } from "@/lib/og/shareImage";
import { SHARE_IMAGE_SIZE, SHARE_IMAGE_TYPE } from "@/lib/seo/shareMetadata";

export const size = SHARE_IMAGE_SIZE;
export const contentType = SHARE_IMAGE_TYPE;
export const alt = "Reto de Cero Fallos";

type ImageProps = {
  params: Promise<{ id: string }>;
};

export default async function ChallengeOpenGraphImage({ params }: ImageProps) {
  const { id } = await params;
  const challenge = decodeChallenge(id);

  if (!challenge) {
    return renderShareImage({
      title: "Reto de simulacro",
      description: "¿Me ganas?",
    });
  }

  return renderShareImage({
    label:
      challenge.wrong <= examConfig.realExam.maxErrors
        ? "SIMULACRO APROBADO"
        : "SIMULACRO NO APROBADO",
    title: formatWrongLabel(challenge.wrong),
    description: "¿Me ganas?",
  });
}
