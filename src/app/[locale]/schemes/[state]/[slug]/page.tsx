import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, LOCALES } from "@/i18n";
import {
  getActiveSchemesWithRules,
  getSchemeByStateAndSlug,
} from "@/lib/schemes/queries";

export const revalidate = 86400;

export async function generateStaticParams() {
  const schemes = await getActiveSchemesWithRules();
  const params: Array<{ locale: string; state: string; slug: string }> = [];
  for (const locale of LOCALES) {
    for (const s of schemes) {
      params.push({ locale, state: s.state, slug: s.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; state: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, state, slug } = await params;
  if (!isLocale(locale)) return {};
  const scheme = await getSchemeByStateAndSlug(state, slug);
  if (!scheme) return {};

  const title =
    locale === "gu"
      ? scheme.title_gu
      : locale === "hi"
        ? scheme.title_hi
        : scheme.title_en;

  return {
    title: `${title} — Benefits, Eligibility & Apply Link | Sathi`,
    description: scheme.summary,
    alternates: {
      canonical: `/${locale}/schemes/${state}/${slug}`,
      languages: {
        en: `/en/schemes/${state}/${slug}`,
        gu: `/gu/schemes/${state}/${slug}`,
        hi: `/hi/schemes/${state}/${slug}`,
        "x-default": `/en/schemes/${state}/${slug}`,
      },
    },
  };
}

export default async function SchemeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; state: string; slug: string }>;
}) {
  const { locale, state, slug } = await params;
  if (!isLocale(locale)) notFound();

  const scheme = await getSchemeByStateAndSlug(state, slug);
  if (!scheme) notFound();

  const title =
    locale === "gu"
      ? scheme.title_gu
      : locale === "hi"
        ? scheme.title_hi
        : scheme.title_en;

  const verifiedDate = new Date(scheme.last_verified_at).toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "long", year: "numeric" }
  );

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name: "Schemes", item: `${siteUrl}/${locale}/schemes` },
          { "@type": "ListItem", position: 3, name: title, item: `${siteUrl}/${locale}/schemes/${state}/${slug}` },
        ],
      },
      {
        "@type": "GovernmentService",
        name: title,
        description: scheme.summary,
        url: scheme.apply_url,
        serviceType: "Government Welfare Scheme",
        areaServed: scheme.state === "central" ? "India" : scheme.state,
      },
    ],
  };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="in py-10">
        <nav aria-label="Breadcrumb" className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          /{" "}
          <Link href={`/${locale}/schemes`} className="underline underline-offset-4">
            Schemes
          </Link>{" "}
          / {title}
        </nav>

        <div className="mt-3 flex flex-wrap items-center gap-4">
          <h1 className="text-4xl sm:text-6xl">{title}</h1>
          <span className="stp static">LIKELY ELIGIBLE CHECK</span>
        </div>

        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> {scheme.summary}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm" style={{ color: "var(--bd)" }}>
          <span>Last verified: {verifiedDate}</span>
          <span>·</span>
          <span>Reviewed by: Sathi Editorial Desk</span>
          <span>·</span>
          <a
            href={scheme.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            Primary official source ↗
          </a>
        </div>
      </div>

      <section className="sec lite" style={{ paddingBlock: "48px" }}>
        <div className="in grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <h2 className="text-2xl mb-2">What do you get under {title}?</h2>
              <p className="text-base" style={{ color: "#55575A" }}>
                {scheme.benefits}
              </p>
            </div>

            <div>
              <h2 className="text-2xl mb-3">Who likely qualifies?</h2>
              {scheme.rule && (
                <ul className="list-disc pl-5 space-y-1.5" style={{ color: "#55575A" }}>
                  <li>
                    <strong>Region:</strong>{" "}
                    {scheme.rule.state === "central"
                      ? "All states & UTs of India"
                      : scheme.rule.state}
                  </li>
                  <li>
                    <strong>Age:</strong>{" "}
                    {scheme.rule.min_age ?? 0} years
                    {scheme.rule.max_age ? ` to ${scheme.rule.max_age} years` : " and above"}
                  </li>
                  <li>
                    <strong>Annual family income limit:</strong>{" "}
                    {scheme.rule.income_limit
                      ? `Up to ₹${Number(scheme.rule.income_limit).toLocaleString("en-IN")}`
                      : "No fixed income cap specified"}
                  </li>
                  {scheme.rule.occupations.length > 0 && (
                    <li>
                      <strong>Occupations:</strong>{" "}
                      {scheme.rule.occupations.join(", ")}
                    </li>
                  )}
                </ul>
              )}
            </div>

            <div>
              <h2 className="text-2xl mb-3">Documents to keep ready</h2>
              <ul className="list-disc pl-5 space-y-1.5" style={{ color: "#55575A" }}>
                {scheme.documents.map((doc) => (
                  <li key={doc}>{doc}</li>
                ))}
              </ul>
              <p className="mt-3 text-sm">
                Need an income or self-declaration affidavit?{" "}
                <Link
                  href={`/${locale}/documents/affidavit`}
                  className="font-semibold underline underline-offset-4"
                  style={{ color: "var(--od)" }}
                >
                  Draft an affidavit now →
                </Link>
              </p>
            </div>

            <div className="border-t pt-5" style={{ borderColor: "var(--ll)" }}>
              <h2 className="text-xl mb-2">Verification &amp; change log</h2>
              <p className="text-sm" style={{ color: "#55575A" }}>
                {verifiedDate}: Verified eligibility rules, required documents, and
                official application URL against{" "}
                <a
                  href={scheme.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {scheme.source_url}
                </a>
                .
              </p>
            </div>
          </div>

          {/* Inline 2-question quick check + Official apply box */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className="p-6 rounded-xl border"
              style={{ background: "#fff", borderColor: "var(--ll)" }}
            >
              <h2 className="text-xl mb-2">Quick 2-question check</h2>
              <p className="text-sm mb-4" style={{ color: "#55575A" }}>
                Check if you likely qualify before visiting the portal.
              </p>
              <form action={`/${locale}/schemes`} method="GET" className="space-y-3">
                <input type="hidden" name="state" value={scheme.state} />
                <div className="fld">
                  <label htmlFor="q-age">Your age</label>
                  <input id="q-age" name="age" type="number" defaultValue={34} />
                </div>
                <div className="fld">
                  <label htmlFor="q-inc">Annual family income (₹)</label>
                  <input
                    id="q-inc"
                    name="income"
                    type="number"
                    step={10000}
                    defaultValue={250000}
                  />
                </div>
                <button type="submit" className="btn w-full">
                  Check likely eligibility
                </button>
              </form>
            </div>

            <div
              className="p-6 rounded-xl"
              style={{ background: "var(--g)", color: "var(--b)" }}
            >
              <h2 className="text-xl mb-2">Ready to apply?</h2>
              <p className="text-sm mb-4" style={{ color: "var(--bd)" }}>
                Sathi never charges a fee for scheme applications. Apply directly
                on the official government website.
              </p>
              <a
                href={scheme.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn w-full"
              >
                Go to official portal ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
