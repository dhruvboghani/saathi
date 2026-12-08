import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";
import { AiRatesProvider, type ProviderRateInput } from "@/lib/rates/provider";
import { getRealGoldHistory } from "@/lib/rates/history";
import type { CityRow, RateDailyRow, RateType, SchemeRow } from "@/lib/supabase/types";

export const URL_RATE_TYPES = ["gold", "silver", "petrol", "diesel", "cng"] as const;
export type UrlRateType = (typeof URL_RATE_TYPES)[number];

export function isUrlRateType(value: string): value is UrlRateType {
  return (URL_RATE_TYPES as readonly string[]).includes(value);
}

export function urlTypeToDbType(urlType: UrlRateType): RateType {
  return urlType === "gold" ? "gold_24k" : urlType;
}

export interface CitySummaryRow {
  id: string;
  name: string;
  state: string;
  slug: string;
  gold_24k: number;
  gold_22k: number;
  silver: number;
  petrol: number;
  diesel: number;
  cng: number;
  source: string;
  fetchedAt: string;
}

const getCachedAiRates = unstable_cache(
  async (): Promise<ProviderRateInput[]> => {
    if (
      !process.env.FREEMODEL_API_KEY ||
      process.env.RATES_PROVIDER === "mock"
    ) {
      return [];
    }
    return new AiRatesProvider().fetchCityRates();
  },
  ["ai-city-rates-v3"],
  { revalidate: 900 }
);

export async function getAllCities(): Promise<CityRow[]> {
  const sb = createPublicClient();
  if (!sb) return [];
  const { data } = await sb
    .from("cities")
    .select("id, name, state, slug")
    .order("name");
  return (data ?? []) as CityRow[];
}

export async function getCityRatesSummary(): Promise<CitySummaryRow[]> {
  const sb = createPublicClient();
  if (!sb) return [];

  const [{ data: cities }, { data: rates }, aiRates] = await Promise.all([
    sb.from("cities").select("id, name, state, slug").order("name"),
    sb
      .from("rates")
      .select("city_id, type, value, source, fetched_at")
      .order("fetched_at", { ascending: false })
      .limit(120),
    getCachedAiRates(),
  ]);

  const byCity = new Map<string, CitySummaryRow>();
  const slugToCity = new Map<string, CitySummaryRow>();
  for (const c of (cities ?? []) as CityRow[]) {
    const row: CitySummaryRow = {
      ...c,
      gold_24k: 0,
      gold_22k: 0,
      silver: 0,
      petrol: 0,
      diesel: 0,
      cng: 0,
      source: "sample_mock",
      fetchedAt: new Date().toISOString(),
    };
    byCity.set(c.id, row);
    slugToCity.set(c.slug, row);
  }

  const seen = new Set<string>();
  for (const r of rates ?? []) {
    const key = `${r.city_id}:${r.type}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const row = byCity.get(r.city_id);
    if (!row) continue;
    const t = r.type as RateType;
    row[t] = Number(r.value);
    row.source = r.source;
    row.fetchedAt = r.fetched_at;
  }

  // Overlay live AI rates when available and DB has only sample_mock
  for (const ar of aiRates) {
    const row = slugToCity.get(ar.citySlug);
    if (!row) continue;
    if (row.source === "sample_mock" || ar.source === "ai_freemodel") {
      row[ar.type] = ar.value;
      row.source = ar.source;
      row.fetchedAt = ar.fetchedAt;
    }
  }

  return Array.from(byCity.values());
}

export interface CityRateDetail {
  city: CityRow;
  urlType: UrlRateType;
  dbType: RateType;
  latestValue: number;
  previousValue: number;
  unit: string;
  source: string;
  fetchedAt: string;
  isSample: boolean;
  isStale: boolean;
  history: RateDailyRow[];
  nearbyCities: CityRow[];
  stateSchemes: SchemeRow[];
}

export async function getCityRateDetail(
  urlType: UrlRateType,
  citySlug: string
): Promise<CityRateDetail | null> {
  const sb = createPublicClient();
  if (!sb) return null;

  const { data: city } = await sb
    .from("cities")
    .select("id, name, state, slug")
    .eq("slug", citySlug)
    .maybeSingle();

  if (!city) return null;

  const dbType = urlTypeToDbType(urlType);

  const [
    { data: latestRates },
    { data: history },
    { data: nearby },
    { data: schemes },
    aiRates,
    realGoldHist,
  ] = await Promise.all([
    sb
      .from("rates")
      .select("value, unit, source, fetched_at")
      .eq("city_id", city.id)
      .eq("type", dbType)
      .order("fetched_at", { ascending: false })
      .limit(2),
    sb
      .from("rate_daily")
      .select("city_id, type, date, open, high, low, close")
      .eq("city_id", city.id)
      .eq("type", dbType)
      .order("date", { ascending: true })
      .limit(30),
    sb
      .from("cities")
      .select("id, name, state, slug")
      .neq("id", city.id)
      .order("state")
      .limit(6),
    sb
      .from("schemes")
      .select(
        "id, slug, state, title_en, title_gu, title_hi, summary, benefits, documents, apply_url, source_url, last_verified_at, status"
      )
      .in("state", [city.state, "central"])
      .eq("status", "active")
      .limit(4),
    getCachedAiRates(),
    urlType === "gold" ? getRealGoldHistory() : Promise.resolve([]),
  ]);

  const latest = latestRates?.[0];
  const aiMatch = aiRates.find(
    (r) => r.citySlug === citySlug && r.type === dbType
  );

  const rawHistRows = ((history ?? []) as RateDailyRow[]).map((h) => ({
    ...h,
    open: Number(h.open),
    high: Number(h.high),
    low: Number(h.low),
    close: Number(h.close),
  }));

  const latestValue = aiMatch
    ? aiMatch.value
    : latest
      ? Number(latest.value)
      : (rawHistRows.at(-1)?.close ?? 0);

  // Use real 30-day market history for gold when available
  const lastHistClose = rawHistRows.at(-1)?.close ?? 0;
  let histRows: RateDailyRow[];
  if (urlType === "gold" && realGoldHist.length >= 30) {
    const slice = realGoldHist.slice(-30);
    const offset = latestValue - slice[slice.length - 1]!.close;
    histRows = slice.map((pt) => {
      const val = Math.round(pt.close + offset);
      return {
        city_id: city.id,
        type: dbType,
        date: pt.date,
        open: val,
        high: val,
        low: val,
        close: val,
      };
    });
  } else {
    histRows =
      lastHistClose > 0 && Math.abs(latestValue - lastHistClose) / lastHistClose > 0.08
        ? rawHistRows.map((h) => {
            const factor = latestValue / lastHistClose;
            return {
              ...h,
              open: Math.round(h.open * factor * 100) / 100,
              high: Math.round(h.high * factor * 100) / 100,
              low: Math.round(h.low * factor * 100) / 100,
              close: Math.round(h.close * factor * 100) / 100,
            };
          })
        : rawHistRows;
  }

  const previousValue =
    histRows.length >= 2
      ? histRows[histRows.length - 2]!.close
      : latestValue;

  const source = aiMatch ? aiMatch.source : (latest?.source ?? "sample_mock");
  const fetchedAt = aiMatch
    ? aiMatch.fetchedAt
    : (latest?.fetched_at ?? new Date().toISOString());
  const ageMs = Date.now() - new Date(fetchedAt).getTime();

  return {
    city: city as CityRow,
    urlType,
    dbType,
    latestValue,
    previousValue,
    unit:
      latest?.unit ??
      (dbType === "petrol" || dbType === "diesel"
        ? "1L"
        : dbType === "silver" || dbType === "cng"
          ? "1kg"
          : "10g"),
    source,
    fetchedAt,
    isSample: source === "sample_mock",
    isStale: ageMs > 24 * 60 * 60 * 1000,
    history: histRows,
    nearbyCities: (nearby ?? []) as CityRow[],
    stateSchemes: (schemes ?? []) as SchemeRow[],
  };
}
