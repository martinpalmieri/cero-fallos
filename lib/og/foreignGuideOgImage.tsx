import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { formatGuideDate, GUIDES_REVIEWED_AT } from "@/lib/foreign-licences/facts";
import { getEdition, requireEdition } from "@/lib/foreign-licences/registry";
import type { GuideId, GuideLocale } from "@/lib/foreign-licences/types";
import { GUIDE_UI } from "@/lib/foreign-licences/ui";

/**
 * Open Graph card for every foreign licence guide, in the guide's language.
 * One template, rendered at build time (see app/og/foreign-licence).
 *
 * Palette: the site's No. 313 tokens (app/globals.css): Yellow #FFF200 and
 * Black #111314 over the warm neutrals. Fonts are bundled OFL files
 * (notices in lib/og/fonts/OFL.txt): Inter for Latin and Cyrillic, IBM Plex
 * Sans Arabic for Arabic. next/og does not lay out Arabic text runs
 * reliably (word order and spacing), so the Arabic card shows one Arabic
 * word, the guide's short label, instead of the full title.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const COLORS = {
  background: "#f6f3ec",
  surface: "#fffdf8",
  text: "#111314",
  muted: "#5f5a53",
  border: "#d7d0c3",
  yellow: "#fff200",
} as const;

type Font = { name: string; data: Buffer; weight: 600 | 700 | 800; style: "normal" };

let fontsPromise: Promise<Font[]> | null = null;

function loadFonts(): Promise<Font[]> {
  fontsPromise ??= (async () => {
    const dir = join(process.cwd(), "lib/og/fonts");
    const [inter600, inter800, arabic] = await Promise.all([
      readFile(join(dir, "inter-600.woff")),
      readFile(join(dir, "inter-800.woff")),
      readFile(join(dir, "ibm-plex-sans-arabic-700.woff")),
    ]);
    return [
      { name: "Inter", data: inter600, weight: 600, style: "normal" },
      { name: "Inter", data: inter800, weight: 800, style: "normal" },
      { name: "Plex Arabic", data: arabic, weight: 700, style: "normal" },
    ];
  })();
  return fontsPromise;
}

/** Image alt text: the guide title in its own language. */
export function foreignGuideOgAlt(guide: GuideId, locale: GuideLocale): string {
  return requireEdition(guide, locale).title;
}

/** Section name above the title: the hub's short label where one exists in that language. */
function kicker(locale: GuideLocale): string | null {
  return getEdition("hub", locale)?.shortLabel ?? null;
}

function titleSize(title: string): number {
  if (title.length > 72) return 52;
  if (title.length > 52) return 58;
  return 66;
}

function Wordmark() {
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
      <svg width="28" height="56" viewBox="0 0 16 32" fill="none">
        <path d="M1 30 L10 2" stroke={COLORS.yellow} strokeWidth="3.5" strokeLinecap="square" />
        <path d="M6.5 30 L15.5 2" stroke={COLORS.yellow} strokeWidth="3.5" strokeLinecap="square" />
      </svg>
    </div>
  );
}

function Chip({ children, lang }: { children: string; lang: GuideLocale }) {
  return (
    <div
      style={{
        display: "flex",
        padding: "8px 18px",
        borderRadius: 999,
        background: COLORS.yellow,
        color: COLORS.text,
        fontSize: 24,
        fontWeight: lang === "ar" ? 700 : 800,
        fontFamily: lang === "ar" ? "Plex Arabic" : "Inter",
      }}
    >
      {children}
    </div>
  );
}

export async function renderForeignGuideOgImage(guide: GuideId, locale: GuideLocale): Promise<ImageResponse> {
  const edition = requireEdition(guide, locale);
  const ui = GUIDE_UI[locale];
  const fonts = await loadFonts();
  const isArabic = locale === "ar";
  const section = kicker(locale);
  const reviewed = isArabic ? null : `${ui.lastReviewed}: ${formatGuideDate(GUIDES_REVIEWED_AT, locale)}`;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: COLORS.background,
          fontFamily: "Inter",
          color: COLORS.text,
        }}
      >
        {/* Yellow road edge, as on the site's answer boxes. */}
        <div style={{ display: "flex", width: 18, height: "100%", background: COLORS.yellow }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "56px 72px 52px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Wordmark />
            <Chip lang={locale}>{ui.languageName}</Chip>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: isArabic ? "flex-end" : "flex-start",
              gap: 18,
            }}
          >
            {section ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 26,
                  fontWeight: 600,
                  color: COLORS.muted,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {section}
              </div>
            ) : null}
            {isArabic ? (
              <div style={{ display: "flex", fontFamily: "Plex Arabic", fontWeight: 700, fontSize: 112 }}>
                {edition.shortLabel}
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  maxWidth: 1040,
                  fontSize: titleSize(edition.title),
                  fontWeight: 800,
                  lineHeight: 1.08,
                  letterSpacing: "-0.03em",
                }}
              >
                {edition.title}
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: `2px solid ${COLORS.border}`,
              paddingTop: 22,
              fontSize: 24,
              fontWeight: 600,
              color: COLORS.muted,
            }}
          >
            <span style={{ display: "flex" }}>{reviewed ?? ""}</span>
            <span style={{ display: "flex", color: COLORS.text, fontWeight: 800 }}>cerofallos.es</span>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
