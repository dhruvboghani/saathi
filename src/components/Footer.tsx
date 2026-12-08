import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/types";

interface FooterProps {
  locale: Locale;
  dict: Dictionary;
}

export function Footer({ locale, dict }: FooterProps) {
  const links = [
    { href: `/${locale}/about`, label: dict.footer.about },
    { href: `/${locale}/editorial-policy`, label: dict.footer.editorial },
    { href: `/${locale}/corrections`, label: dict.footer.corrections },
    { href: `/${locale}/privacy`, label: dict.footer.privacy },
    { href: `/${locale}/disclaimer`, label: dict.footer.disclaimer },
    { href: `/${locale}/contact`, label: dict.footer.contact },
  ];

  return (
    <>
      <div className="wm" aria-hidden="true">
        {dict.meta.siteName}
        <b>.</b>
      </div>
      <footer className="site-footer">
        <div>{dict.footer.note}</div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 items-center">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:underline underline-offset-4"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </footer>
    </>
  );
}
