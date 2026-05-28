import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = "Ruta de autoescuela - Cero Fallos";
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
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#061e33",
              letterSpacing: "-0.04em",
            }}
          >
            Ruta de autoescuela
          </p>

          <p
            style={{
              display: "flex",
              margin: 0,
              fontSize: 28,
              fontWeight: 650,
              color: "#3d4f5f",
              maxWidth: 980,
            }}
          >
            Llega a 10 correctas antes de 4 fallos.
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            {[
              { label: "10 correctas" },
              { label: "3 fallos permitidos" },
              { label: "45s por pregunta" },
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
                  fontWeight: 800,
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
                border: "2px solid #061e33",
                background: "#ffffff",
                width: 420,
              }}
            >
              <span
                style={{
                  display: "flex",
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#6b7c8a",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                Modo juego
              </span>
              <span
                style={{
                  display: "flex",
                  fontSize: 22,
                  fontWeight: 900,
                  color: "#061e33",
                }}
              >
                Responde y avanza por la ruta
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
                    width: "65%",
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
                fontWeight: 800,
                color: "#061e33",
              }}
            >
              cerofallos.es/jugar
            </span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

