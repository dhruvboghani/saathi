import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { TRUST_PAGES } from "@/lib/trust-pages";
import { TrustPageView } from "@/components/TrustPageView";

export const metadata = {
  title: "Editorial & Verification Policy | Sathi",
  description: TRUST_PAGES["editorial-policy"]!.quickAnswer,
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <TrustPageView locale={locale} page={TRUST_PAGES["editorial-policy"]!} />;
}
