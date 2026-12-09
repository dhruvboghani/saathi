import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { getDictionary, isLocale, LOCALES } from "@/i18n";
import { getFontVariables } from "@/lib/fonts";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SpeculationRules } from "@/components/SpeculationRules";
import { CustomCursor } from "@/components/CustomCursor";
import { ClarityScript } from "@/components/ClarityScript";

export const viewport: Viewport = {
  themeColor: "#1F2226",
  viewportFit: "cover",
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}


const siteUrl = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  return {
    metadataBase: new URL(siteUrl),
    title: dict.meta.homeTitle,
    description: dict.meta.homeDescription,
    alternates: {
      canonical: `/${locale}`,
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
      title: dict.meta.homeTitle,
      description: dict.meta.homeDescription,
      images: [{ url: "/favicon-192.png", width: 192, height: 192, alt: "Sathi" }],
    },
    twitter: {
      card: "summary",
      title: dict.meta.homeTitle,
      description: dict.meta.homeDescription,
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
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <html lang={locale} className={getFontVariables(locale)}>
      <body className="min-h-screen flex flex-col antialiased">
        <Header locale={locale} dict={dict} />
        <div className="flex-1">{children}</div>
        <Footer locale={locale} dict={dict} />
        <CustomCursor />
        <ClarityScript />
        <SpeculationRules />
      </body>
    </html>
  );
}
