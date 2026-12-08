import { getDictionary } from "@/i18n";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeView } from "@/components/HomeView";

export default function RootHomePage() {
  const locale = "en";
  const dict = getDictionary(locale);

  return (
    <>
      <Header locale={locale} dict={dict} />
      <HomeView locale={locale} dict={dict} />
      <Footer locale={locale} dict={dict} />
    </>
  );
}
