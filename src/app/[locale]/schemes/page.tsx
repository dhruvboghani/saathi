import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { getActiveSchemesWithRules } from "@/lib/schemes/queries";
import { evaluateSchemeEligibility } from "@/lib/schemes/eligibility";
import { getCachedAiSchemes } from "@/lib/schemes/ai";
import { INDIA_STATES } from "@/lib/india-states";
import { AiSchemeLookup } from "@/components/AiSchemeLookup";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: "Government Scheme Eligibility Finder | Sathi",
    description:
      "Find central and state government schemes you likely qualify for based on age, income, occupation, category and state. Official links and documents listed.",
    alternates: {
      canonical: `/${locale}/schemes`,
      languages: {
        en: "/en/schemes",
        gu: "/gu/schemes",
        hi: "/hi/schemes",
        "x-default": "/en/schemes",
      },
    },
  };
}

export default async function SchemesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const state = typeof sp.state === "string" ? sp.state : "gujarat";
  const age = typeof sp.age === "string" && sp.age ? Number(sp.age) : 34;
  const income =
    typeof sp.income === "string" && sp.income ? Number(sp.income) : 250000;
  const occupation =
    typeof sp.occupation === "string" && sp.occupation ? sp.occupation : "";
  const category =
    typeof sp.category === "string" && sp.category ? sp.category : "";

  const [allSchemes, aiSchemes] = await Promise.all([
    getActiveSchemesWithRules(),
    getCachedAiSchemes(
      state,
      Number.isFinite(age) ? age : 34,
      Number.isFinite(income) ? income : 250000,
      occupation,
      category,
      q,
      locale
    ),
  ]);
  let matches = evaluateSchemeEligibility(allSchemes, {
    state,
    age: Number.isFinite(age) ? age : undefined,
    income: Number.isFinite(income) ? income : undefined,
    occupation: occupation || undefined,
    category: category || undefined,
  });

  if (q) {
    matches = matches.filter(
      (m) =>
        m.scheme.title_en.toLowerCase().includes(q) ||
        m.scheme.summary.toLowerCase().includes(q) ||
        m.scheme.title_gu.includes(q) ||
        m.scheme.title_hi.includes(q)
    );
  }

  return (
    <main id="main-content">
      <div className="in py-10">
        <p className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          / Schemes
        </p>
        <h1 className="mt-3 text-4xl sm:text-6xl">
          Government Scheme Finder
        </h1>
        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> Answer up to five questions to see
          central and state schemes you <strong>likely qualify</strong> for,
          computed directly from published eligibility rules.
        </p>
      </div>

      <section className="sec lite" style={{ paddingBlock: "48px" }}>
        <div className="in">
          <form
            action={`/${locale}/schemes`}
            method="GET"
            className="p-6 rounded-xl border"
            style={{ background: "#fff", borderColor: "var(--ll)" }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="fld">
                <label htmlFor="s-q">Keyword</label>
                <input
                  id="s-q"
                  name="q"
                  type="search"
                  defaultValue={q}
                  placeholder="e.g. Kisan, loan"
                />
              </div>
              <div className="fld">
                <label htmlFor="s-state">State / UT</label>
                <select id="s-state" name="state" defaultValue={state}>
                  {INDIA_STATES.map((st) => (
                    <option key={st.slug} value={st.slug}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="fld">
                <label htmlFor="s-age">Age</label>
                <input
                  id="s-age"
                  name="age"
                  type="number"
                  min={0}
                  max={120}
                  defaultValue={age}
                />
              </div>
              <div className="fld">
                <label htmlFor="s-inc">Annual income (₹)</label>
                <input
                  id="s-inc"
                  name="income"
                  type="number"
                  min={0}
                  step={10000}
                  defaultValue={income}
                />
              </div>
              <div className="fld">
                <label htmlFor="s-occ">Occupation</label>
                <select id="s-occ" name="occupation" defaultValue={occupation}>
                  <option value="">Any</option>
                  <option value="farmer">Farmer</option>
                  <option value="student">Student</option>
                  <option value="worker">Worker / Self-employed</option>
                  <option value="woman">Woman entrepreneur</option>
                  <option value="homemaker">Homemaker</option>
                  <option value="senior">Senior citizen</option>
                </select>
              </div>
              <div className="fld">
                <label htmlFor="s-cat">Category</label>
                <select id="s-cat" name="category" defaultValue={category}>
                  <option value="">Any</option>
                  <option value="general">General</option>
                  <option value="obc">OBC</option>
                  <option value="sc">SC</option>
                  <option value="st">ST</option>
                  <option value="ews">EWS</option>
                </select>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <button type="submit" className="btn">
                Check likely eligibility
              </button>
              <span className="text-xs" style={{ color: "#55575A" }}>
                Showing {matches.length} scheme{matches.length === 1 ? "" : "s"}{" "}
                you likely qualify for.
              </span>
            </div>
          </form>

          {/* Ruled results table */}
          <div className="tw mt-8">
            <table>
              <thead>
                <tr style={{ borderColor: "var(--ll)" }}>
                  <th style={{ color: "#55575A" }}>Scheme</th>
                  <th style={{ color: "#55575A", textAlign: "left" }}>
                    What you get
                  </th>
                  <th style={{ color: "#55575A", textAlign: "left" }}>
                    Documents to keep ready
                  </th>
                  <th style={{ color: "#55575A" }}>Apply / Details</th>
                </tr>
              </thead>
              <tbody>
                {matches.map(({ scheme }) => {
                  const title =
                    locale === "gu"
                      ? scheme.title_gu
                      : locale === "hi"
                        ? scheme.title_hi
                        : scheme.title_en;
                  const verified = new Date(
                    scheme.last_verified_at
                  ).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  return (
                    <tr key={scheme.id} style={{ borderColor: "var(--ll)" }}>
                      <td style={{ borderColor: "var(--ll)", fontSize: "18px" }}>
                        <Link
                          href={`/${locale}/schemes/${scheme.state}/${scheme.slug}`}
                          className="underline underline-offset-4"
                        >
                          {title}
                        </Link>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="stp static">LIKELY</span>
                          <span
                            className="text-xs"
                            style={{
                              color: "#55575A",
                              fontFamily: "var(--font-body)",
                              fontWeight: 400,
                            }}
                          >
                            Verified {verified}
                          </span>
                        </div>
                      </td>
                      <td
                        style={{
                          borderColor: "var(--ll)",
                          textAlign: "left",
                          fontSize: "15px",
                          color: "#55575A",
                        }}
                      >
                        {scheme.benefits}
                      </td>
                      <td
                        style={{
                          borderColor: "var(--ll)",
                          textAlign: "left",
                          fontSize: "15px",
                        }}
                      >
                        {scheme.documents.join(", ")}
                      </td>
                      <td style={{ borderColor: "var(--ll)", fontSize: "15px" }}>
                        <a
                          href={scheme.apply_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold underline underline-offset-4"
                          style={{ color: "var(--od)" }}
                        >
                          Official portal ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
                {aiSchemes.map((s) => (
                  <tr key={`ai-${s.title}`} style={{ borderColor: "var(--ll)" }}>
                    <td style={{ borderColor: "var(--ll)", fontSize: "18px" }}>
                      <span>{s.title}</span>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="stp static">AI MATCH</span>
                      </div>
                    </td>
                    <td
                      style={{
                        borderColor: "var(--ll)",
                        textAlign: "left",
                        fontSize: "15px",
                        color: "#55575A",
                      }}
                    >
                      {s.benefits}
                    </td>
                    <td
                      style={{
                        borderColor: "var(--ll)",
                        textAlign: "left",
                        fontSize: "15px",
                      }}
                    >
                      {s.documents.join(", ")}
                    </td>
                    <td style={{ borderColor: "var(--ll)", fontSize: "15px" }}>
                      <a
                        href={s.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline underline-offset-4"
                        style={{ color: "var(--od)" }}
                      >
                        Official portal ↗
                      </a>
                    </td>
                  </tr>
                ))}
                {matches.length === 0 && aiSchemes.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      style={{ textAlign: "left", fontSize: "16px", color: "#55575A" }}
                    >
                      No schemes matched those exact filters. Try clearing the
                      occupation or keyword filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <AiSchemeLookup
            locale={locale}
            state={state}
            age={Number.isFinite(age) ? age : 34}
            income={Number.isFinite(income) ? income : 250000}
            occupation={occupation}
            category={category}
            query={q}
          />
        </div>
      </section>
    </main>
  );
}
