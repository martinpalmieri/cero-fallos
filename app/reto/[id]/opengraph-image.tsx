import { ImageResponse } from "next/og";
import { decodeChallenge } from "@/lib/challenges/token";
import { formatWrongLabel } from "@/lib/challenges/copy";
import examConfig from "@/data/dgt/exam.config.json";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export const alt = "Reto de Cero Fallos";

type ImageProps = {
  params: Promise<{ id: string }>;
};

export default async function ChallengeOpenGraphImage({ params }: ImageProps) {
  const { id } = await params;
  const challenge = decodeChallenge(id);
  const passed = challenge
    ? challenge.wrong <= examConfig.realExam.maxErrors
    : false;
  const status = challenge ? (passed ? "APROBADO" : "TODAVÍA NO") : "RETO";
  const score = challenge
    ? formatWrongLabel(challenge.wrong).toUpperCase()
    : "¿ME GANAS?";

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "72px",
          background: "#fffdf7",
          color: "#061e33",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#ffc400",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              fontWeight: 900,
            }}
          >
            0
          </div>
          <div style={{ display: "flex", fontSize: 32, fontWeight: 800 }}>
            CERO FALLOS
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", fontSize: 42, fontWeight: 800 }}>
            {status}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 92,
              fontWeight: 800,
              letterSpacing: "-0.04em",
              lineHeight: 1,
            }}
          >
            {score}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 36,
            fontWeight: 800,
            background: "#ffc400",
            alignSelf: "flex-start",
            padding: "12px 22px",
            borderRadius: 12,
          }}
        >
          ¿ME GANAS?
        </div>
      </div>
    ),
    size,
  );
}
