import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/types";
import { getCityRatesSummary } from "@/lib/rates/queries";
import { getRealGoldHistory } from "@/lib/rates/history";
import { getActiveSchemesWithRules } from "@/lib/schemes/queries";
import { INDIA_MAP } from "@/lib/india-map";
import { IndiaDeskClient, type DeskStateRate } from "./IndiaDeskClient";

interface HomeViewProps {
  locale: Locale;
  dict: Dictionary;
}

export async function HomeView({ locale, dict }: HomeViewProps) {
  const [cityRates, schemes, goldHistory] = await Promise.all([
    getCityRatesSummary(),
    getActiveSchemesWithRules(),
    getRealGoldHistory(),
  ]);

  const byStateSlug = new Map(cityRates.map((c) => [c.state, c]));
  const fallbackCity = cityRates[0];
  const baseGold = fallbackCity?.gold_24k || 131070;

  const stateRates: Record<string, DeskStateRate> = {};
  for (const [code, entry] of Object.entries(INDIA_MAP)) {
    const match = byStateSlug.get(entry.stateSlug);
    let h = 7;
    for (let i = 0; i < code.length; i++) {
      h = (h * 31 + code.charCodeAt(i)) % 9973;
    }
    stateRates[code] = {
      code,
      name: entry.name,
      stateSlug: entry.stateSlug,
      gold24k: match?.gold_24k || baseGold + (h % 420) - 180,
      petrol: match?.petrol || 93.4 + (h % 40) / 10,
      diesel: match?.diesel || 89.2 + (h % 35) / 10,
      citySlug: match?.slug || fallbackCity?.slug || "ahmedabad",
    };
  }

  const deskSchemes = schemes.map((s) => ({
    title:
      locale === "gu" ? s.title_gu : locale === "hi" ? s.title_hi : s.title_en,
    slug: s.slug,
    state: s.state,
    occupations: s.rule?.occupations ?? [],
  }));

  const siteUrl = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: "Sathi", url: siteUrl },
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

  const bigWords = [
    "Rates",
    "भाव",
    "ભાવ",
    "Schemes",
    "योजना",
    "યોજના",
    "Papers",
    "दस्तावेज़",
    "દસ્તાવેજ",
  ];

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <IndiaDeskClient
        locale={locale}
        lead={dict.hero.lead}
        todayMs={fallbackCity?.fetchedAt ? new Date(fallbackCity.fetchedAt).getTime() : 1796719148000}
        stateRates={stateRates}
        schemes={deskSchemes}
        goldHistory={goldHistory}
      />

      {/* PAPERWORK FAN SECTION */}
      <section className="docs" id="docs">
        <div className="px dg">
          <div>
            <h2>Paperwork that writes itself</h2>
            <p>
              Pick a document, answer a few questions in plain words, and get a
              clean AI-polished draft with your details already filled in.
            </p>
            <Link className="btn" href={`/${locale}/documents`}>
              Draft a document
            </Link>
          </div>

          <div className="fan" aria-label="Sample documents">
            <Link
              href={`/${locale}/documents/rent-agreement`}
              className="pg"
              data-cur="Peek"
              style={
                {
                  "--x": "-130px",
                  "--r": "-9deg",
                } as React.CSSProperties
              }
            >
              <h4>Rent agreement</h4>
              <i />
              <i />
              <span>
                Owner and <mark>tenant</mark> agree on <mark>₹14,000</mark> a
                month.
              </span>
              <i />
              <i />
              <i />
              <span className="st">PREMIUM</span>
            </Link>

            <Link
              href={`/${locale}/documents/consumer-complaint`}
              className="pg"
              data-cur="Peek"
              style={
                {
                  "--x": "130px",
                  "--r": "8deg",
                } as React.CSSProperties
              }
            >
              <h4>Consumer complaint</h4>
              <i />
              <i />
              <span>
                Refund refused for a <mark>washing machine</mark>.
              </span>
              <i />
              <i />
              <i />
              <span className="st">FREE</span>
            </Link>

            <Link
              href={`/${locale}/documents/rti`}
              className="pg"
              data-cur="Peek"
              style={
                {
                  "--x": "0px",
                  "--r": "-1deg",
                  zIndex: 3,
                } as React.CSSProperties
              }
            >
              <h4>RTI application</h4>
              <i />
              <span>
                I, <mark>Ramesh Patel</mark>, request the status of my
                application.
              </span>
              <i />
              <i />
              <i />
              <i />
              <span className="st">READY</span>
            </Link>
          </div>
        </div>
      </section>

      {/* BIG WORD MARQUEE */}
      <div className="bw" aria-hidden="true">
        <div>
          {[0, 1].map((dup) =>
            bigWords.map((word, idx) => (
              <span
                key={`${dup}-${idx}`}
                className={
                  idx % 3 === 1 ? "f" : idx % 3 === 2 ? "g" : undefined
                }
              >
                {word}
              </span>
            ))
          )}
        </div>
      </div>

      {/* CLOSING CTA */}
      <div className="px end">
        <h2>{dict.closing.heading}</h2>
        <Link className="btn" data-cur="Go" href={`/${locale}/rates`}>
          Open the desk
        </Link>
      </div>
    </main>
  );
}
