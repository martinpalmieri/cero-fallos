# Open Graph image fonts

Used only by `lib/og/foreignGuideOgImage.tsx` at build time (next/og needs
font files; it cannot use next/font). Not served to visitors.

| File | Family | Weight | Scripts | Licence |
|---|---|---|---|---|
| `inter-600.woff`, `inter-800.woff` | Inter (Rasmus Andersson) | 600, 800 | Latin, Cyrillic | SIL Open Font License 1.1 |
| `ibm-plex-sans-arabic-700.woff` | IBM Plex Sans Arabic (IBM) | 700 | Arabic | SIL Open Font License 1.1 |

Downloaded from Google Fonts (fonts.gstatic.com), December 2026. Noto Sans
Arabic and Noto Naskh Arabic were tried first and fail in next/og
(unsupported GSUB lookup type 5, format 3).
