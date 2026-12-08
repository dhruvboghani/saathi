import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { getCityRatesSummary } from "@/lib/rates/queries";

export const revalidate = 900;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: "Daily Gold, Silver & Fuel Rates by City in India | Sathi",
    description:
      "Check today's 24K gold, 22K gold, silver, petrol, diesel and CNG rates across major Indian cities with 30-day history and price alerts.",
    alternates: {
      canonical: `/${locale}/rates`,
      languages: {
        en: "/en/rates",
        gu: "/gu/rates",
        hi: "/hi/rates",
        "x-default": "/en/rates",
      },
    },
  };
}

export default async function RatesHubPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const selectedState =
    typeof sp.state === "string" ? sp.state.trim().toLowerCase() : "";

  const allCities = await getCityRatesSummary();
  const states = Array.from(new Set(allCities.map((c) => c.state))).sort();
  const cities = selectedState
    ? allCities.filter((c) => c.state === selectedState)
    : allCities;
  const isSample = cities.some((c) => c.source === "sample_mock");
  const updatedDate = cities[0]?.fetchedAt
    ? new Date(cities[0].fetchedAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "8 Dec 2026";

  return (
    <main id="main-content">
      <div className="in py-12">
        <p className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          / Rates
        </p>
        <h1 className="mt-3 text-4xl sm:text-6xl">
          Today&apos;s Gold, Silver &amp; Fuel Rates
        </h1>
        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> Gold 24K averages ₹
          {(cities[0]?.gold_24k ?? 74210).toLocaleString("en-IN")} per 10 g
          today ({updatedDate}) across major Indian cities.{" "}
          {isSample && "(Sample data for development)"}
        </p>
      </div>

      <section className="sec lite" style={{ paddingBlock: "48px" }}>
        <div className="in">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-3xl">
              Select a city &amp; rate ({cities.length} cities)
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <form action={`/${locale}/rates`} method="GET" className="flex items-center gap-2">
                <label htmlFor="r-state" className="text-sm font-semibold">
                  State:
                </label>
                <select
                  id="r-state"
                  name="state"
                  defaultValue={selectedState}
                  style={{ width: "auto", minWidth: "200px" }}
                >
                  <option value="">All States ({allCities.length})</option>
                  {states.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </option>
                  ))}
                </select>
                <button type="submit" className="btn" style={{ padding: "8px 16px" }}>
                  Filter
                </button>
              </form>
              <span className="text-sm" style={{ color: "#55575A" }}>
                Last updated: {updatedDate} {isSample ? "· Sample" : ""}
              </span>
            </div>
          </div>

          <div className="tw" style={{ marginTop: 0 }}>
            <table>
              <thead>
                <tr style={{ borderColor: "var(--ll)" }}>
                  <th style={{ color: "#55575A" }}>City</th>
                  <th style={{ color: "#55575A" }}>Gold 24K (10 g)</th>
                  <th style={{ color: "#55575A" }}>Silver (1 kg)</th>
                  <th style={{ color: "#55575A" }}>Petrol (1 L)</th>
                  <th style={{ color: "#55575A" }}>Diesel (1 L)</th>
                  <th style={{ color: "#55575A" }}>CNG (1 kg)</th>
                </tr>
              </thead>
              <tbody>
                {cities.map((c) => (
                  <tr key={c.slug} style={{ borderColor: "var(--ll)" }}>
                    <td style={{ borderColor: "var(--ll)" }}>
                      <Link
                        href={`/${locale}/rates/gold/${c.slug}`}
                        className="underline underline-offset-4"
                      >
                        {c.name}
                      </Link>
                    </td>
                    <td className="g" style={{ color: "var(--od)", borderColor: "var(--ll)" }}>
                      <Link href={`/${locale}/rates/gold/${c.slug}`}>
                        ₹{c.gold_24k.toLocaleString("en-IN")}
                      </Link>
                    </td>
                    <td style={{ borderColor: "var(--ll)" }}>
                      <Link href={`/${locale}/rates/silver/${c.slug}`}>
                        ₹{c.silver.toLocaleString("en-IN")}
                      </Link>
                    </td>
                    <td style={{ borderColor: "var(--ll)" }}>
                      <Link href={`/${locale}/rates/petrol/${c.slug}`}>
                        ₹{c.petrol.toFixed(2)}
                      </Link>
                    </td>
                    <td style={{ borderColor: "var(--ll)" }}>
                      <Link href={`/${locale}/rates/diesel/${c.slug}`}>
                        ₹{c.diesel.toFixed(2)}
                      </Link>
                    </td>
                    <td style={{ borderColor: "var(--ll)" }}>
                      <Link href={`/${locale}/rates/cng/${c.slug}`}>
                        ₹{c.cng.toFixed(2)}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Alert form (progressive enhancement) */}
      <section className="sec" style={{ paddingBlock: "56px" }}>
        <div className="in max-w-4xl">
          <h2 className="text-2xl sm:text-3xl">Set a price alert</h2>
          <p className="mt-2" style={{ color: "var(--bd)" }}>
            Get an email when gold or fuel crosses your target price in your
            city.
          </p>

          <form
            action="/api/alerts"
            method="POST"
            className="mt-6 p-6 rounded-xl"
            style={{ background: "var(--b)", color: "var(--g)" }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="fld">
                <label htmlFor="al-city">City</label>
                <select id="al-city" name="city_id" required>
                  {cities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="fld">
                <label htmlFor="al-type">Rate type</label>
                <select id="al-type" name="type" defaultValue="gold_24k">
                  <option value="gold_24k">Gold 24K (10 g)</option>
                  <option value="silver">Silver (1 kg)</option>
                  <option value="petrol">Petrol (1 L)</option>
                  <option value="diesel">Diesel (1 L)</option>
                  <option value="cng">CNG (1 kg)</option>
                </select>
              </div>
              <div className="fld">
                <label htmlFor="al-thresh">Target price (₹)</label>
                <input
                  id="al-thresh"
                  name="threshold"
                  type="number"
                  step="0.01"
                  defaultValue="73000"
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn mt-2">
              Save alert
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
