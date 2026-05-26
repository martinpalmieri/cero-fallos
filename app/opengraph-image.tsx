import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = "Cero Fallos — Practica el teórico del permiso B";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "64px 72px",
          background: "#fffdf7",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
              fontSize: 34,
              fontWeight: 800,
              color: "#061e33",
              letterSpacing: "-0.03em",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: "#ffc400",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 900,
                color: "#061e33",
              }}
            >
              0
            </div>
            <span style={{ display: "flex" }}>{siteConfig.name}</span>
          </div>
          <p
            style={{
              display: "flex",
              margin: 0,
              maxWidth: 980,
              fontSize: 52,
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#061e33",
              letterSpacing: "-0.03em",
            }}
          >
            Practica el teórico del permiso B
          </p>
          <p
            style={{
              display: "flex",
              margin: 0,
              fontSize: 28,
              fontWeight: 600,
              color: "#3d4f5f",
            }}
          >
            Tests tipo DGT, simulacros y fallos
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", gap: 14 }}>
            {[
              { label: "30 preguntas" },
              { label: "30 minutos" },
              { label: "máximo 3 fallos" },
            ].map((chip) => (
              <div
                key={chip.label}
                style={{
                  display: "flex",
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: "2px solid #e2e6ea",
                  background: "#ffffff",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#061e33",
                }}
              >
                {chip.label}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "row", gap: 24 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                padding: "20px 24px",
                borderRadius: 16,
                border: "2px solid #e2e6ea",
                background: "#ffffff",
                width: 320,
              }}
            >
              <span
                style={{
                  display: "flex",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#6b7c8a",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Simulacro tipo examen
              </span>
              <span
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#061e33",
                }}
              >
                24/30 correctas
              </span>
              <div
                style={{
                  display: "flex",
                  height: 8,
                  borderRadius: 999,
                  background: "#f6f3ea",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: "80%",
                    height: "100%",
                    background: "#ffc400",
                  }}
                />
              </div>
            </div>
            <span
              style={{
                display: "flex",
                alignSelf: "flex-end",
                fontSize: 26,
                fontWeight: 700,
                color: "#061e33",
              }}
            >
              cerofallos.es
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
