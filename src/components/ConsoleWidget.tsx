"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/types";

export interface CityRateRow {
  slug: string;
  name: string;
  gold24k: number;
  gold22k: number;
  silver: number;
  petrol: number;
  diesel: number;
}

interface ConsoleWidgetProps {
  locale: Locale;
  dict: Dictionary["console"];
  cities: CityRateRow[];
  todayLabel: string;
}

const SAMPLE_SCHEMES = [
  {
    name: "PM Kisan Samman Nidhi",
    summary: "₹6,000 a year. Keep ready: Aadhaar, land record, passbook.",
    match: (occ: string) => occ === "farmer",
  },
  {
    name: "Mudra Loan",
    summary: "Loan up to ₹10 lakh, no collateral. Keep ready: Aadhaar, PAN, business plan.",
    match: (occ: string) => occ === "worker" || occ === "woman",
  },
  {
    name: "Mahila Udyam support",
    summary: "Credit and training to start a business. Keep ready: Aadhaar, income affidavit.",
    match: (occ: string) => occ === "woman",
  },
  {
    name: "Post-matric scholarship",
    summary: "Fee support for the course. Keep ready: income certificate, marksheet.",
    match: (occ: string, inc: number) => occ === "student" && inc <= 3,
  },
  {
    name: "Ayushman Bharat PM-JAY",
    summary: "Health cover up to ₹5 lakh a family. Keep ready: Aadhaar, ration card.",
    match: (_occ: string, inc: number) => inc <= 2,
  },
  {
    name: "PM Jan Dhan account",
    summary: "Zero-balance account with accident cover. Keep ready: Aadhaar, photo.",
    match: () => true,
  },
];

function formatInr(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function formatFuel(n: number): string {
  return "₹" + n.toFixed(2);
}

function buildSparkPaths(base: number): { line: string; area: string } {
  const pts: number[] = [];
  let min = 1e9;
  let max = -1e9;
  for (let i = 0; i < 30; i++) {
    const v =
      base -
      900 +
      i * 30 +
      Math.sin(i * 1.3 + (base % 7)) * 140 +
      Math.cos(i * 0.7) * 90;
    pts.push(v);
    if (v < min) min = v;
    if (v > max) max = v;
  }
  const span = max - min || 1;
  const line = pts
    .map(
      (y, i) =>
        `${i ? "L" : "M"}${((i * 400) / 29).toFixed(1)} ${(
          88 -
          ((y - min) / span) * 76
        ).toFixed(1)}`
    )
    .join(" ");
  return { line, area: `${line} L400 96 L0 96Z` };
}

export function ConsoleWidget({
  locale,
  dict,
  cities,
  todayLabel,
}: ConsoleWidgetProps) {
  const [tab, setTab] = useState<0 | 1 | 2>(0);

  // Rates state
  const [citySlug, setCitySlug] = useState(cities[0]?.slug ?? "ahmedabad");
  const [qty, setQty] = useState("10");
  const [unitFactor, setUnitFactor] = useState("1");

  // Schemes state
  const [age, setAge] = useState("34");
  const [incomeBand, setIncomeBand] = useState("2");
  const [occupation, setOccupation] = useState("worker");
  const [schemeState, setSchemeState] = useState("Gujarat");

  // Documents state
  const [docIndex, setDocIndex] = useState(0);
  const [personName, setPersonName] = useState("Ramesh Patel");
  const [personCity, setPersonCity] = useState("Ahmedabad");

  const activeCity = useMemo(
    () => cities.find((c) => c.slug === citySlug) ?? cities[0]!,
    [cities, citySlug]
  );

  const spark = useMemo(
    () => buildSparkPaths(activeCity.gold24k),
    [activeCity.gold24k]
  );

  const convertedPrice = useMemo(() => {
    const q = parseFloat(qty) || 0;
    const u = parseFloat(unitFactor) || 1;
    return formatInr((activeCity.gold24k / 10) * q * u);
  }, [activeCity.gold24k, qty, unitFactor]);

  const matchedSchemes = useMemo(() => {
    const inc = parseInt(incomeBand, 10) || 2;
    return SAMPLE_SCHEMES.filter((s) => s.match(occupation, inc));
  }, [occupation, incomeBand]);

  const docs = [
    {
      name: "RTI application",
      slug: "rti",
      tier: dict.documents.freeLabel,
      heading: "To the Public Information Officer",
    },
    {
      name: "Rent agreement",
      slug: "rent-agreement",
      tier: dict.documents.premiumLabel,
      heading: "Rent agreement for 11 months",
    },
    {
      name: "Consumer complaint",
      slug: "consumer-complaint",
      tier: dict.documents.freeLabel,
      heading: "Complaint for a refused refund",
    },
  ];

  const activeDoc = docs[docIndex] ?? docs[0]!;
  const safeName = personName.trim() || "Your name";
  const safeCity = personCity.trim() || "Your city";

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (delta) {
      e.preventDefault();
      setTab(((idx + delta + 3) % 3) as 0 | 1 | 2);
    }
  }

  return (
    <div className="con">
      <div className="tabs" role="tablist" aria-label="Tools">
        {[dict.tabs.rates, dict.tabs.schemes, dict.tabs.documents].map(
          (label, idx) => (
            <button
              key={label}
              type="button"
              role="tab"
              id={`t${idx}`}
              aria-selected={tab === idx}
              aria-controls={`p${idx}`}
              onClick={() => setTab(idx as 0 | 1 | 2)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {label}
            </button>
          )
        )}
      </div>

      {/* TAB 0: RATES */}
      <div className="pn" id="p0" role="tabpanel" aria-labelledby="t0" hidden={tab !== 0}>
        <div className="pl">
          <select
            className="sel"
            aria-label={dict.rates.cityLabel}
            value={citySlug}
            onChange={(e) => setCitySlug(e.target.value)}
          >
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>

          <p className="lab" style={{ marginTop: 14 }}>
            {dict.rates.gold24kSub} · {todayLabel}
          </p>

          <div className="big">{formatInr(activeCity.gold24k)}</div>
          <div className="chg">{dict.rates.todayChange}</div>

          <svg
            className="sp"
            viewBox="0 0 400 96"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d={spark.area} fill="rgba(255,90,31,.14)" />
            <path
              d={spark.line}
              fill="none"
              stroke="#FF5A1F"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>

          <p className="lab">{dict.rates.sparkNote}</p>
        </div>

        <div className="pr">
          <div className="rw">
            <span>{dict.rates.gold22k}</span>
            <b>{formatInr(activeCity.gold22k)}</b>
          </div>
          <div className="rw">
            <span>{dict.rates.silver}</span>
            <b>{formatInr(activeCity.silver)}</b>
          </div>
          <div className="rw">
            <span>{dict.rates.petrol}</span>
            <b>{formatFuel(activeCity.petrol)}</b>
          </div>
          <div className="rw">
            <span>{dict.rates.diesel}</span>
            <b>{formatFuel(activeCity.diesel)}</b>
          </div>

          <div className="cv">
            <label
              htmlFor="qty"
              className="lab"
              style={{ color: "var(--bd)" }}
            >
              {dict.rates.converterLabel}
            </label>
            <div className="row">
              <input
                id="qty"
                type="number"
                min="0"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                aria-label={dict.rates.amountLabel}
              />
              <select
                value={unitFactor}
                onChange={(e) => setUnitFactor(e.target.value)}
                aria-label={dict.rates.unitLabel}
              >
                <option value="1">{dict.rates.units.gram}</option>
                <option value="11.6638">{dict.rates.units.tola}</option>
                <option value="1000">{dict.rates.units.kg}</option>
              </select>
            </div>
            <div className="o">{convertedPrice}</div>
          </div>
        </div>
      </div>

      {/* TAB 1: SCHEMES */}
      <div className="pn" id="p1" role="tabpanel" aria-labelledby="t1" hidden={tab !== 1}>
        <div className="pl">
          <div className="fld">
            <label htmlFor="c-age">{dict.schemes.ageLabel}</label>
            <input
              id="c-age"
              type="number"
              min={1}
              max={100}
              value={age}
              onChange={(e) => setAge(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="c-inc">{dict.schemes.incomeLabel}</label>
            <select
              id="c-inc"
              value={incomeBand}
              onChange={(e) => setIncomeBand(e.target.value)}
            >
              {dict.schemes.incomeBands.map((label, idx) => (
                <option key={label} value={String(idx + 1)}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="fld">
            <label htmlFor="c-occ">{dict.schemes.occupationLabel}</label>
            <select
              id="c-occ"
              value={occupation}
              onChange={(e) => setOccupation(e.target.value)}
            >
              <option value="farmer">{dict.schemes.occupations.farmer}</option>
              <option value="woman">{dict.schemes.occupations.woman}</option>
              <option value="student">{dict.schemes.occupations.student}</option>
              <option value="worker">{dict.schemes.occupations.worker}</option>
            </select>
          </div>
          <div className="fld">
            <label htmlFor="c-st">{dict.schemes.stateLabel}</label>
            <select
              id="c-st"
              value={schemeState}
              onChange={(e) => setSchemeState(e.target.value)}
            >
              <option>Gujarat</option>
              <option>Maharashtra</option>
              <option>Rajasthan</option>
            </select>
          </div>
        </div>

        <div className="pr" aria-live="polite">
          <div>
            {matchedSchemes.map((s) => (
              <div className="hit" key={s.name}>
                <h3>{s.name}</h3>
                <i>{dict.schemes.likelyBadge}</i>
                <p>{s.summary}</p>
              </div>
            ))}
          </div>
          <p className="cnt">
            {matchedSchemes.length} schemes may fit you in {schemeState} (age {age}).{" "}
            {dict.schemes.countSuffix}
          </p>
        </div>
      </div>

      {/* TAB 2: DOCUMENTS */}
      <div className="pn" id="p2" role="tabpanel" aria-labelledby="t2" hidden={tab !== 2}>
        <div className="pl">
          <div className="dl">
            {docs.map((d, idx) => (
              <button
                key={d.slug}
                type="button"
                aria-pressed={docIndex === idx}
                onClick={() => setDocIndex(idx)}
              >
                <span>{d.name}</span>
                <small>{d.tier}</small>
              </button>
            ))}
          </div>

          <div className="fld" style={{ marginTop: 18 }}>
            <label htmlFor="c-nm">{dict.documents.nameLabel}</label>
            <input
              id="c-nm"
              type="text"
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
            />
          </div>
          <div className="fld">
            <label htmlFor="c-ct">{dict.documents.cityLabel}</label>
            <input
              id="c-ct"
              type="text"
              value={personCity}
              onChange={(e) => setPersonCity(e.target.value)}
            />
          </div>
        </div>

        <div className="pr">
          <div className="sheet">
            <h3>{activeDoc.heading}</h3>
            <div>
              {docIndex === 0 && (
                <>
                  Under the Right to Information Act, 2005, I,{" "}
                  <mark>{safeName}</mark> of <mark>{safeCity}</mark>, request the
                  status of my road repair application filed on{" "}
                  <mark>12 October 2026</mark>.
                </>
              )}
              {docIndex === 1 && (
                <>
                  This agreement is made on <mark>{todayLabel}</mark> at{" "}
                  <mark>{safeCity}</mark> between the owner and{" "}
                  <mark>{safeName}</mark> (tenant). Monthly rent is{" "}
                  <mark>₹14,000</mark> with a deposit of <mark>₹42,000</mark>.
                </>
              )}
              {docIndex === 2 && (
                <>
                  I, <mark>{safeName}</mark> of <mark>{safeCity}</mark>, bought a{" "}
                  <mark>washing machine</mark> for <mark>₹28,500</mark>. It
                  failed within a week and the seller refused a refund. I request
                  a full refund.
                </>
              )}
            </div>
            <div className="sg">
              {docIndex === 1
                ? "Print on stamp paper. Both parties sign."
                : `${safeName}, ${safeCity}`}
            </div>
          </div>

          <div className="mt-4">
            <Link
              href={`/${locale}/documents/${activeDoc.slug}`}
              className="font-semibold underline underline-offset-4 text-sm"
            >
              {dict.documents.openFull}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
