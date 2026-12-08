import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/types";

interface HeaderProps {
  locale: Locale;
  dict: Dictionary;
  currentPath?: string;
}

const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  gu: "ગુજરાતી",
  hi: "हिन्दी",
};

export function Header({ locale, dict, currentPath = "" }: HeaderProps) {
  const cleanSuffix = currentPath.startsWith("/")
    ? currentPath
    : currentPath
      ? `/${currentPath}`
      : "";

  return (
    <header className="bar">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 btn"
      >
        {dict.nav.skipToContent}
      </a>

      <Link className="logo" href={`/${locale}`}>
        {dict.meta.siteName}
        <b>.</b>
      </Link>

      <nav aria-label="Main">
        <Link href={`/${locale}/rates`}>{dict.nav.rates}</Link>
        <Link href={`/${locale}/schemes`}>{dict.nav.schemes}</Link>
        <Link href={`/${locale}/documents`}>{dict.nav.documents}</Link>
        <Link href={`/${locale}/account`}>{dict.nav.account}</Link>
      </nav>

      <div className="right">
        <div
          className="lang"
          role="group"
          aria-label={dict.nav.languageLabel}
        >
          {(["en", "gu", "hi"] as const).map((loc) => (
            <Link
              key={loc}
              href={`/${loc}${cleanSuffix}`}
              hrefLang={loc}
              aria-current={loc === locale ? "true" : undefined}
            >
              {LOCALE_LABELS[loc]}
            </Link>
          ))}
        </div>
        <a className="btn" href="#console">
          {dict.nav.openSathi}
        </a>
      </div>
    </header>
  );
}
