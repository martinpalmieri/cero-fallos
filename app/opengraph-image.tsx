import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = "Cero Fallos — Test teórico permiso B";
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
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
              fontSize: 36,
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
              maxWidth: 900,
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#061e33",
              letterSpacing: "-0.03em",
            }}
          >
            Aprueba el teórico practicando hasta llegar a cero fallos
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", gap: 16 }}>
            {[
              { label: "30 preguntas" },
              { label: "30 minutos" },
              { label: "máximo 3 fallos" },
            ].map((chip) => (
              <div
                key={chip.label}
                style={{
                  display: "flex",
                  padding: "12px 20px",
                  borderRadius: 999,
                  border: "2px solid #e2e6ea",
                  background: "#ffffff",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "#061e33",
                }}
              >
                {chip.label}
              </div>
            ))}
          </div>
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
                width: "72%",
                height: "100%",
                background: "#ffc400",
                borderRadius: 999,
              }}
            >
              <span style={{ display: "flex" }} />
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
