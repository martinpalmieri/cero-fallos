import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Inter, Sora } from "next/font/google";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { PostHogProvider } from "@/components/PostHogProvider";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Cero Fallos — Test teórico permiso B",
    template: "%s | Cero Fallos",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  verification: {
    google: "JF4OX_dw1vkGaIVZipbAyCCsm0lsgTK07Yl0G-uryHo",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: "Cero Fallos — Test teórico permiso B",
    description:
      "Practica hasta llegar a cero fallos con tests, simulacros y repaso de errores.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cero Fallos — Test teórico permiso B",
    description:
      "Practica hasta llegar a cero fallos con tests, simulacros y repaso de errores.",
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/favicon-180.png",
    other: [
      {
        rel: "icon",
        url: "/favicon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "icon",
        url: "/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#fffdf7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${sora.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-foreground">
        <PostHogProvider>
          <AppHeader />
          {children}
          <AppFooter />
        </PostHogProvider>
        <Analytics />
      </body>
    </html>
  );
}
