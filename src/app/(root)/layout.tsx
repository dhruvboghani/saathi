import type { Metadata, Viewport } from "next";
import "../globals.css";
import { getFontVariables } from "@/lib/fonts";
import { isLocale, DEFAULT_LOCALE } from "@/i18n";
import { SpeculationRules } from "@/components/SpeculationRules";
import { CustomCursor } from "@/components/CustomCursor";
import { ClarityScript } from "@/components/ClarityScript";

export const viewport: Viewport = {
  themeColor: "#1F2226",
  viewportFit: "cover",
};

const siteUrl =
  process.env.SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://sathi.dhruvboghani.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sathi – Your daily India desk",
  description:
    "Gold and fuel rates by state, the schemes you likely qualify for, and paperwork that writes itself. Free, in English, Gujarati and Hindi.",
  alternates: {
    canonical: "/en",
    languages: {
      en: "/en",
      gu: "/gu",
      hi: "/hi",
      "x-default": "/en",
    },
  },
  openGraph: {
    type: "website",
    siteName: "Sathi",
    title: "Sathi – Your daily India desk",
    description:
      "Gold and fuel rates by state, government schemes you likely qualify for, and citizen document drafter.",
    images: [{ url: "/favicon-192.png", width: 192, height: 192, alt: "Sathi" }],
  },
  twitter: {
    card: "summary",
    title: "Sathi – Your daily India desk",
    description:
      "Gold and fuel rates by state, government schemes you likely qualify for, and citizen document drafter.",
  },
  verification: {
    other: {
      "msvalidate.01": "FB5281CB6A82F7D54D3D10A6B0A20355",
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const envLocale = process.env.DEFAULT_LOCALE ?? process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "";
  const locale = isLocale(envLocale) ? envLocale : DEFAULT_LOCALE;
  return (
    <html lang={locale} className={getFontVariables(locale)}>
      <body className="min-h-screen flex flex-col antialiased">
        {children}
        <CustomCursor />
        <ClarityScript />
        <SpeculationRules />
      </body>
    </html>
  );
}
