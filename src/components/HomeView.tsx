import Link from "next/link";
import type { CSSProperties } from "react";
import type { Dictionary, Locale } from "@/i18n/types";
import { getCityRatesSummary } from "@/lib/rates/queries";
import { PumpOdometer, type PumpCityRow } from "./PumpOdometer";
import { StorySection } from "./StorySection";

interface HomeViewProps {
  locale: Locale;
  dict: Dictionary;
}

const FALLBACK_CITIES: PumpCityRow[] = [
  { slug: "ahmedabad", name: "Ahmedabad", gold24k: 74210, gold22k: 68020, silver: 92400, petrol: 94.5, diesel: 90.1 },
  { slug: "surat", name: "Surat", gold24k: 74180, gold22k: 67990, silver: 92350, petrol: 94.7, diesel: 90.3 },
  { slug: "rajkot", name: "Rajkot", gold24k: 74240, gold22k: 68050, silver: 92450, petrol: 94.6, diesel: 90.2 },
  { slug: "vadodara", name: "Vadodara", gold24k: 74200, gold22k: 68010, silver: 92380, petrol: 94.4, diesel: 90.0 },
  { slug: "mumbai", name: "Mumbai", gold24k: 74320, gold22k: 68120, silver: 92600, petrol: 103.5, diesel: 90.0 },
  { slug: "delhi", name: "Delhi", gold24k: 74150, gold22k: 67960, silver: 92300, petrol: 94.7, diesel: 87.6 },
];

function fm(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function fl(n: number): string {
  return "₹" + n.toFixed(2);
}

export async function HomeView({ locale, dict }: HomeViewProps) {
  const dbCities = await getCityRatesSummary();
  const cities: PumpCityRow[] =
    dbCities.length > 0
      ? dbCities.slice(0, 6).map((c) => ({
          slug: c.slug,
          name: c.name,
          gold24k: c.gold_24k,
          gold22k: c.gold_22k,
          silver: c.silver,
          petrol: c.petrol,
          diesel: c.diesel,
        }))
      : FALLBACK_CITIES;

  const dateLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.in";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Sathi",
        url: siteUrl,
      },
      {
        "@type": "WebSite",
        name: "Sathi",
        url: `${siteUrl}/${locale}`,
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/${locale}/schemes?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* HERO WITH ROTATING WORD + MASKED LINES */}
      <div className="in hero">
        {locale === "en" ? (
          <h1 aria-label="Today’s rates, schemes and paperwork.">
            <span className="mask" aria-hidden="true">
              <span style={{ "--w": ".05s" } as CSSProperties}>
                Today’s{" "}
                <span className="wheel">
                  <div>
                    <b>rates</b>
                    <b>भाव</b>
                    <b>ભાવ</b>
                    <b>rates</b>
                  </div>
                </span>
                ,
              </span>
            </span>
            <span className="mask" aria-hidden="true">
              <span style={{ "--w": ".17s" } as CSSProperties}>schemes and</span>
            </span>
            <span className="mask" aria-hidden="true">
              <span style={{ "--w": ".29s" } as CSSProperties}>paperwork.</span>
            </span>
          </h1>
        ) : (
          <h1>{dict.hero.headline}</h1>
        )}

        <div>
          <p>{dict.hero.lead}</p>
          <div className="acts">
            <Link className="btn" href={`/${locale}/rates`}>
              Check today’s rate
            </Link>
            <a className="btn ghost" href="#story">
              See how it works
            </a>
          </div>
        </div>
      </div>

      {/* PETROL-PUMP ODOMETER */}
      <PumpOdometer cities={cities} dateLabel={dateLabel} />

      {/* STICKY SCROLL STORY */}
      <StorySection />

      {/* RATES IN EVERY CITY */}
      <section className="sec" id="cities">
        <div className="in">
          <div className="sh">
            <h2>{dict.citiesSection.heading}</h2>
            <p>{dict.citiesSection.subheading}</p>
          </div>
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>{dict.citiesSection.cityCol}</th>
                  <th>{dict.citiesSection.goldCol}</th>
                  <th>{dict.citiesSection.silverCol}</th>
                  <th>{dict.citiesSection.petrolCol}</th>
                  <th>{dict.citiesSection.dieselCol}</th>
                </tr>
              </thead>
              <tbody>
                {cities.map((row) => (
                  <tr key={row.slug}>
                    <td>
                      <Link
                        href={`/${locale}/rates/gold/${row.slug}`}
                        className="no-underline hover:underline underline-offset-4"
                      >
                        {row.name}
                      </Link>
                    </td>
                    <td className="g">{fm(row.gold24k)}</td>
                    <td>{fm(row.silver)}</td>
                    <td>{fl(row.petrol)}</td>
                    <td>{fl(row.diesel)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SPEAKS YOUR LANGUAGE */}
      <section className="sec lite">
        <div className="in">
          <div className="sh">
            <h2>{dict.speaks.heading}</h2>
          </div>
          <div className="spec" style={{ marginTop: "clamp(28px, 4vw, 48px)" }}>
            <div>
              <small>English</small>Gold, schemes and paperwork, in your language.
            </div>
            <div>
              <small>ગુજરાતી</small>સોનું, યોજનાઓ અને દસ્તાવેજ, તમારી ભાષામાં.
            </div>
            <div>
              <small>हिन्दी</small>सोना, योजनाएँ और दस्तावेज़, आपकी भाषा में।
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="sec" style={{ paddingBottom: 0 }}>
        <div className="in end">
          <h2>{dict.closing.heading}</h2>
          <Link className="btn" href={`/${locale}/rates`}>
            Open Sathi
          </Link>
        </div>
      </section>
    </main>
  );
}
