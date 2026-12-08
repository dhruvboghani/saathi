import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { TRUST_PAGES } from "@/lib/trust-pages";
import { TrustPageView } from "@/components/TrustPageView";

export const metadata = {
  title: "Disclaimer | Sathi",
  description: TRUST_PAGES.disclaimer!.quickAnswer,
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <TrustPageView locale={locale} page={TRUST_PAGES.disclaimer!} />;
}
