import { notFound } from "next/navigation";
import { getDictionary, isLocale, LOCALES } from "@/i18n";
import { HomeView } from "@/components/HomeView";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  return <HomeView locale={locale} dict={dict} />;
}
