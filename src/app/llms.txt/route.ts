import { NextResponse } from "next/server";

export async function GET() {
  const site = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const body = `# Sathi

> Sathi is a fast public-utility hub for Indian citizens in English, Gujarati, and Hindi. It provides daily city rates (gold, silver, petrol, diesel, CNG), deterministic government scheme eligibility checks, and citizen document drafting (RTI, rent agreements, consumer complaints, affidavits).

## Key Sections
- [Home (English)](${site}/en): Interactive console for rates, schemes, and documents.
- [Home (Gujarati)](${site}/gu): ગુજરાતી હોમપેજ.
- [Home (Hindi)](${site}/hi): हिन्दी होमपेज.
- [Daily City Rates](${site}/en/rates): Gold 24K/22K, silver, petrol, diesel, and CNG prices by city with 30-day CSV history.
- [Scheme Finder](${site}/en/schemes): Rule-based eligibility checker with official government portal links and verification dates.
- [Document Drafter](${site}/en/documents): Citizen templates with live preview and server-side PDF/DOCX export.
- [Editorial & Verification Policy](${site}/en/editorial-policy): How Sathi verifies scheme rules and cites primary sources.
`;

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
