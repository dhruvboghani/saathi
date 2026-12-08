import { getDictionary, isLocale, DEFAULT_LOCALE } from "@/i18n";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeView } from "@/components/HomeView";

export default function RootHomePage() {
  const envLocale = process.env.DEFAULT_LOCALE ?? process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "";
  const locale = isLocale(envLocale) ? envLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  return (
    <>
      <Header locale={locale} dict={dict} />
      <HomeView locale={locale} dict={dict} />
      <Footer locale={locale} dict={dict} />
    </>
  );
}
