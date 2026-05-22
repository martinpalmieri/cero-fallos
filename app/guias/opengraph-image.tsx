import { ImageResponse } from "next/og";

export const alt = "Guías para el teórico del permiso B — Cero Fallos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function GuidesOpenGraphImage() {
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
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <p
            style={{
              display: "flex",
              margin: 0,
              fontSize: 22,
              fontWeight: 700,
              color: "#627082",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Guías · Cero Fallos
          </p>
          <p
            style={{
              display: "flex",
              margin: 0,
              maxWidth: 900,
              fontSize: 48,
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#061e33",
              letterSpacing: "-0.03em",
            }}
          >
            Prepara el teórico del permiso B con guías claras
          </p>
        </div>
        <p style={{ display: "flex", margin: 0, fontSize: 26, color: "#627082" }}>
          Fallos permitidos, duración del examen y cómo estudiar
        </p>
      </div>
    ),
    { ...size },
  );
}
