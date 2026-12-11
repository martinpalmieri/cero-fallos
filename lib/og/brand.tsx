import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Render-side equivalents of the brand tokens in app/globals.css.
export const COLORS = {
  background: "#f6f3ec",
  text: "#111314",
  muted: "#5f5a53",
  border: "#d7d0c3",
  yellow: "#fff200",
} as const;

let interFonts: Promise<{ name: string; data: Buffer; weight: 600 | 800; style: "normal" }[]> | undefined;

export function loadInterFonts() {
  const dir = join(process.cwd(), "lib/og/fonts");
  interFonts ??= Promise.all([
    readFile(join(dir, "inter-600.woff")).then((data) => ({
      name: "Inter", data, weight: 600 as const, style: "normal" as const,
    })),
    readFile(join(dir, "inter-800.woff")).then((data) => ({
      name: "Inter", data, weight: 800 as const, style: "normal" as const,
    })),
  ]);
  return interFonts;
}

export function Wordmark({ strokeViewBox = "0 0 16 32" }: { strokeViewBox?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 30,
          fontWeight: 800,
          lineHeight: 0.9,
          letterSpacing: "-0.045em",
          color: COLORS.text,
        }}
      >
        <span>CERO</span>
        <span>FALLOS</span>
      </div>
      <svg width="28" height="56" viewBox={strokeViewBox} fill="none">
        <path d="M1 30 L10 2" stroke={COLORS.yellow} strokeWidth="3.5" strokeLinecap="square" />
        <path d="M6.5 30 L15.5 2" stroke={COLORS.yellow} strokeWidth="3.5" strokeLinecap="square" />
      </svg>
    </div>
  );
}
