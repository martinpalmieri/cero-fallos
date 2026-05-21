import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Fraunces, Inter } from "next/font/google";
import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { PostHogProvider } from "@/components/PostHogProvider";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Cero Fallos | Test teórico permiso B",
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
    title: "Cero Fallos | Test teórico permiso B",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: "Cero Fallos | Test teórico permiso B",
    description: siteConfig.description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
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
