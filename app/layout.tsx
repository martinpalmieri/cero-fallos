import type { Metadata, Viewport } from "next";
import { PublicAnalytics } from "@/components/accounts/PublicAnalytics";
import { Inter } from "next/font/google";
import { AppFooter } from "@/components/AppFooter";
import { AnalyticsConsent } from "@/components/analytics/AnalyticsConsent";
import { AppHeader } from "@/components/AppHeader";
import { PostHogProvider } from "@/components/PostHogProvider";
import { PwaRegister } from "@/components/PwaRegister";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Cero Fallos - Practica el teórico del permiso B",
    template: "%s | Cero Fallos",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  verification: {
    google: "JF4OX_dw1vkGaIVZipbAyCCsm0lsgTK07Yl0G-uryHo",
  },
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [{ url: `${siteConfig.url}/llms.txt` }],
    },
  },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.ogDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.ogDescription,
  },
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#f6f3ec" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans text-foreground">
        <PostHogProvider>
          <PwaRegister />
          <AppHeader />
          <div
            id="contenido"
            tabIndex={-1}
            className="flex flex-1 flex-col outline-none"
          >
            {children}
          </div>
          <AppFooter />
          <AnalyticsConsent />
        </PostHogProvider>
        <PublicAnalytics />
      </body>
    </html>
  );
}
