import Link from "next/link";
import type { Locale } from "@/i18n/types";
import type { TrustPageContent } from "@/lib/trust-pages";

export function TrustPageView({
  locale,
  page,
}: {
  locale: Locale;
  page: TrustPageContent;
}) {
  return (
    <main id="main-content">
      <div className="in py-10">
        <p className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          / {page.title}
        </p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{page.title}</h1>
        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> {page.quickAnswer}
        </p>
      </div>

      <section className="sec lite" style={{ paddingBlock: "48px" }}>
        <div className="in max-w-3xl space-y-6">
          {page.sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-2xl mb-2">{s.heading}</h2>
              <p style={{ color: "#55575A" }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
