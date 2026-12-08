import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, LOCALES } from "@/i18n";
import {
  getCityRateDetail,
  isUrlRateType,
  URL_RATE_TYPES,
  type UrlRateType,
} from "@/lib/rates/queries";
import { RateChartSvg } from "@/components/RateChartSvg";
import { RateConverter } from "@/components/RateConverter";
import { OdometerDisplay } from "@/components/OdometerDisplay";

export const revalidate = 900;

const TOP_CITY_SLUGS = [
  "ahmedabad",
  "surat",
  "rajkot",
  "vadodara",
  "mumbai",
  "delhi",
  "bengaluru",
];

const TYPE_LABELS: Record<UrlRateType, string> = {
  gold: "Gold (24K)",
  silver: "Silver",
  petrol: "Petrol",
  diesel: "Diesel",
  cng: "CNG",
};

export function generateStaticParams() {
  const params: Array<{ locale: string; type: string; city: string }> = [];
  for (const locale of LOCALES) {
    for (const type of URL_RATE_TYPES) {
      for (const city of TOP_CITY_SLUGS) {
        params.push({ locale, type, city });
      }
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; type: string; city: string }>;
}): Promise<Metadata> {
  const { locale, type, city } = await params;
  if (!isLocale(locale) || !isUrlRateType(type)) return {};
  const detail = await getCityRateDetail(type, city);
  if (!detail) return {};

  const isFuel = type === "petrol" || type === "diesel" || type === "cng";
  const formattedRate = detail.latestValue.toLocaleString(
    "en-IN",
    isFuel ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined
  );
  const label = TYPE_LABELS[type];
  return {
    title: `${label} Rate Today in ${detail.city.name} (₹${detail.latestValue.toLocaleString("en-IN")}) | Sathi`,
    description: `Today's ${label.toLowerCase()} rate in ${detail.city.name} is ₹${detail.latestValue.toLocaleString("en-IN")} per ${detail.unit}. View 30-day history chart, weight converter and FAQs.`,
    alternates: {
      canonical: `/${locale}/rates/${type}/${city}`,
      languages: {
        en: `/en/rates/${type}/${city}`,
        gu: `/gu/rates/${type}/${city}`,
        hi: `/hi/rates/${type}/${city}`,
        "x-default": `/en/rates/${type}/${city}`,
      },
    },
  };
}

export default async function CityRatePage({
  params,
}: {
  params: Promise<{ locale: string; type: string; city: string }>;
}) {
  const { locale, type, city } = await params;
  if (!isLocale(locale) || !isUrlRateType(type)) notFound();

  const detail = await getCityRateDetail(type, city);
  if (!detail) notFound();

  const isFuel = type === "petrol" || type === "diesel" || type === "cng";
  const formattedRate = detail.latestValue.toLocaleString(
    "en-IN",
    isFuel ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : undefined
  );
  const label = TYPE_LABELS[type];
  const diff = detail.latestValue - detail.previousValue;
  const diffSign = diff >= 0 ? "▲" : "▼";
  const updatedStr = new Date(detail.fetchedAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const faqs = [
    {
      q: `What is today's ${label.toLowerCase()} rate in ${detail.city.name}?`,
      a: `Today's ${label.toLowerCase()} rate in ${detail.city.name} is ₹${detail.latestValue.toLocaleString("en-IN")} per ${detail.unit}, last updated on ${updatedStr}.`,
    },
    {
      q: `How has the ${label.toLowerCase()} price in ${detail.city.name} changed in the last 30 days?`,
      a:
        detail.history.length > 0
          ? `Over the past 30 days in ${detail.city.name}, ${label.toLowerCase()} ranged between ₹${Math.min(...detail.history.map((h) => h.low)).toLocaleString("en-IN")} and ₹${Math.max(...detail.history.map((h) => h.high)).toLocaleString("en-IN")} per ${detail.unit}.`
          : `30-day daily history is updated automatically every day.`,
    },
  ];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name: "Rates", item: `${siteUrl}/${locale}/rates` },
          { "@type": "ListItem", position: 3, name: `${detail.city.name} ${label}`, item: `${siteUrl}/${locale}/rates/${type}/${city}` },
        ],
      },
      {
        "@type": "Dataset",
        name: `${detail.city.name} ${label} Daily Rate History`,
        description: `30-day daily ${label.toLowerCase()} prices in ${detail.city.name}, India.`,
        url: `${siteUrl}/${locale}/rates/${type}/${city}`,
        dateModified: detail.fetchedAt,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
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
          <Link href={`/${locale}/rates`} className="underline underline-offset-4">
            Rates
          </Link>{" "}
          / {detail.city.name} {label}
        </nav>

        <h1 className="mt-3 text-4xl sm:text-6xl">
          {label} Rate Today in {detail.city.name}
        </h1>

        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> Today&apos;s {label.toLowerCase()} price in{" "}
          {detail.city.name} is{" "}
          <strong style={{ color: "var(--b)" }}>
            ₹{formattedRate} per {detail.unit}
          </strong>{" "}
          (updated {updatedStr}).
        </p>

        {(detail.isSample || detail.isStale) && (
          <p
            className="mt-3 inline-block text-xs font-semibold px-3 py-1 rounded"
            style={{ background: "var(--g2)", color: "var(--o)", border: "1px solid var(--o)" }}
          >
            {detail.isSample
              ? "Sample figures for demonstration — verify before transacting."
              : "Stale data notice: rates have not refreshed in over 24 hours."}
          </p>
        )}
      </div>

      {/* Petrol-pump Odometer + Chart + Converter */}
      <section className="in mb-12">
        <div className="pump" style={{ marginBottom: 0 }}>
          <div className="pt">
            <span>
              {label}, per {detail.unit} in <b>{detail.city.name}</b>
            </span>
            <span>
              {diffSign} ₹{Math.abs(Math.round(diff * 100) / 100)} vs previous day · {updatedStr}
            </span>
          </div>

          <OdometerDisplay
            value={`₹${formattedRate}`}
            size="big"
            ariaLabel={`${label} rate in ${detail.city.name}: ₹${formattedRate}`}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 pt-6 border-t" style={{ borderColor: "var(--ld)" }}>
            <div className="lg:col-span-7">
              <RateChartSvg
                history={detail.history}
                label={`30-day ${label} price trend in ${detail.city.name}`}
              />
              <div className="mt-4 flex flex-wrap gap-4 items-center justify-between">
                <a
                  href={`/api/rates/csv?city=${detail.city.slug}&type=${detail.dbType}`}
                  className="text-sm font-semibold underline underline-offset-4"
                  style={{ color: "var(--o)" }}
                >
                  Download 30-day CSV data →
                </a>
                <div className="flex flex-wrap gap-2">
                  {URL_RATE_TYPES.map((t) => (
                    <Link
                      key={t}
                      href={`/${locale}/rates/${t}/${detail.city.slug}`}
                      className="px-3 py-1.5 text-sm font-semibold rounded border"
                      style={{
                        borderColor: t === type ? "var(--b)" : "var(--ld)",
                        background: t === type ? "var(--b)" : "transparent",
                        color: t === type ? "var(--g)" : "var(--bd)",
                      }}
                    >
                      {TYPE_LABELS[t]}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <RateConverter urlType={type} baseValue={detail.latestValue} />
            </div>
          </div>
        </div>
      </section>

      {/* Fixed-height AdSense-ready slot (prevents CLS) */}
      <div className="in mb-10">
        <div
          className="min-h-[100px] flex items-center justify-center text-xs border rounded"
          style={{ borderColor: "var(--ld)", color: "var(--bd)" }}
          aria-label="Advertisement slot"
        >
          Sponsored slot (fixed 100px height reserved)
        </div>
      </div>

      {/* FAQs + Cross-tool journeys */}
      <section className="sec lite" style={{ paddingBlock: "56px" }}>
        <div className="in grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl mb-6">
              Frequently asked questions
            </h2>
            <div className="space-y-6">
              {faqs.map((f) => (
                <div key={f.q} className="border-t pt-4" style={{ borderColor: "var(--ll)" }}>
                  <h3 className="text-lg">{f.q}</h3>
                  <p className="mt-2" style={{ color: "#55575A" }}>
                    {f.a}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div>
              <h2 className="text-xl mb-3">
                Schemes in {detail.city.state.replace("-", " ")}
              </h2>
              <ul className="space-y-2 list-disc pl-5">
                {detail.stateSchemes.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={`/${locale}/schemes/${s.state}/${s.slug}`}
                      className="underline underline-offset-4 font-medium"
                    >
                      {locale === "gu"
                        ? s.title_gu
                        : locale === "hi"
                          ? s.title_hi
                          : s.title_en}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-xl mb-3">Nearby cities</h2>
              <div className="flex flex-wrap gap-2">
                {detail.nearbyCities.map((nc) => (
                  <Link
                    key={nc.id}
                    href={`/${locale}/rates/${type}/${nc.slug}`}
                    className="px-3 py-2 text-sm border rounded bg-white"
                    style={{ borderColor: "var(--ll)" }}
                  >
                    {nc.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
