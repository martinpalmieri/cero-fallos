import { ImageResponse } from "next/og";
import { SHARE_IMAGE_SIZE } from "@/lib/seo/shareMetadata";
import { COLORS, loadInterFonts, Wordmark } from "./brand";

export async function renderShareImage({
  title,
  description,
  label,
}: {
  title: string;
  description: string;
  label?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: COLORS.background,
          color: COLORS.text,
          fontFamily: "Inter",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18, background: COLORS.yellow }} />
        {/* Center the copy so it fits a square thumbnail crop as well. */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 590, padding: "56px 0 52px" }}>
          <Wordmark strokeViewBox="-1.25 -0.25 19 32.5" />
          <div
            style={{
              display: "flex",
              flex: 1,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
              textAlign: "center",
            }}
          >
            {label ? (
              <span style={{ padding: "7px 17px", background: COLORS.yellow, borderRadius: 999, fontSize: 24, fontWeight: 800 }}>
                {label}
              </span>
            ) : null}
            <span style={{ fontSize: title.length > 29 ? 62 : 70, lineHeight: 1.06, fontWeight: 800, letterSpacing: "-0.03em" }}>
              {title}
            </span>
            <span style={{ fontSize: 32, lineHeight: 1.16, fontWeight: 600, color: COLORS.muted }}>
              {description}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "center", borderTop: `2px solid ${COLORS.border}`, width: "100%", paddingTop: 20, fontSize: 24, fontWeight: 800 }}>
            cerofallos.es
          </div>
        </div>
      </div>
    ),
    { ...SHARE_IMAGE_SIZE, fonts: await loadInterFonts() },
  );
}
