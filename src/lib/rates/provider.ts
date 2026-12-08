import { z } from "zod";
import { generateAiJson } from "@/lib/ai";
import type { RateType } from "@/lib/supabase/types";

export interface ProviderRateInput {
  citySlug: string;
  type: RateType;
  value: number;
  unit: string;
  source: string;
  fetchedAt: string;
}

export interface RatesProvider {
  readonly name: string;
  fetchCityRates(): Promise<ProviderRateInput[]>;
}

const BASE_CITY_RATES: Record<
  string,
  { g24Offset: number; petrol: number; diesel: number; cng: number }
> = {
  ahmedabad: { g24Offset: 0, petrol: 94.65, diesel: 90.32, cng: 76.25 },
  surat: { g24Offset: -30, petrol: 94.39, diesel: 90.08, cng: 76.25 },
  rajkot: { g24Offset: 20, petrol: 94.6, diesel: 90.2, cng: 76.25 },
  vadodara: { g24Offset: -10, petrol: 94.4, diesel: 90.0, cng: 76.25 },
  mumbai: { g24Offset: 110, petrol: 103.5, diesel: 90.03, cng: 77.0 },
  pune: { g24Offset: 90, petrol: 104.04, diesel: 90.57, cng: 85.0 },
  delhi: { g24Offset: 150, petrol: 94.77, diesel: 87.67, cng: 75.09 },
  bengaluru: { g24Offset: 80, petrol: 102.92, diesel: 90.99, cng: 82.0 },
  jaipur: { g24Offset: 40, petrol: 104.72, diesel: 90.21, cng: 81.5 },
  chennai: { g24Offset: 180, petrol: 100.8, diesel: 92.39, cng: 80.0 },
  hyderabad: { g24Offset: 120, petrol: 107.46, diesel: 95.7, cng: 86.0 },
  kolkata: { g24Offset: 100, petrol: 105.01, diesel: 91.82, cng: 82.5 },
  lucknow: { g24Offset: 60, petrol: 94.69, diesel: 87.81, cng: 81.25 },
  kanpur: { g24Offset: 50, petrol: 94.52, diesel: 87.63, cng: 82.0 },
  noida: { g24Offset: 140, petrol: 94.87, diesel: 88.01, cng: 79.7 },
  indore: { g24Offset: 30, petrol: 106.48, diesel: 91.88, cng: 84.0 },
  bhopal: { g24Offset: 35, petrol: 106.52, diesel: 91.89, cng: 84.5 },
  kochi: { g24Offset: 130, petrol: 105.54, diesel: 94.55, cng: 85.0 },
  thiruvananthapuram: { g24Offset: 140, petrol: 107.3, diesel: 96.18, cng: 86.0 },
  chandigarh: { g24Offset: 70, petrol: 94.3, diesel: 82.45, cng: 80.0 },
  ludhiana: { g24Offset: 65, petrol: 97.6, diesel: 87.95, cng: 82.0 },
  gurugram: { g24Offset: 145, petrol: 95.19, diesel: 88.05, cng: 78.6 },
  patna: { g24Offset: 95, petrol: 105.23, diesel: 92.09, cng: 84.5 },
  bhubaneswar: { g24Offset: 85, petrol: 101.11, diesel: 92.69, cng: 83.0 },
  guwahati: { g24Offset: 110, petrol: 98.19, diesel: 89.42, cng: 85.0 },
  ranchi: { g24Offset: 75, petrol: 97.86, diesel: 92.62, cng: 83.5 },
  raipur: { g24Offset: 55, petrol: 100.39, diesel: 93.33, cng: 84.0 },
  dehradun: { g24Offset: 60, petrol: 93.45, diesel: 88.3, cng: 81.0 },
  panaji: { g24Offset: 45, petrol: 96.65, diesel: 88.41, cng: 82.0 },
  srinagar: { g24Offset: 160, petrol: 99.65, diesel: 84.74, cng: 84.0 },
};

async function fetchLiveBullionInrBase(): Promise<{
  gold24k10g: number;
  silver1kg: number;
} | null> {
  try {
    const [xauRes, xagRes, fxRes] = await Promise.all([
      fetch("https://api.gold-api.com/price/XAU", { next: { revalidate: 900 } }),
      fetch("https://api.gold-api.com/price/XAG", { next: { revalidate: 900 } }),
      fetch("https://open.er-api.com/v6/latest/USD", { next: { revalidate: 900 } }),
    ]);
    if (!xauRes.ok || !xagRes.ok || !fxRes.ok) return null;
    const xau = (await xauRes.json()) as { price?: number };
    const xag = (await xagRes.json()) as { price?: number };
    const fx = (await fxRes.json()) as { rates?: { INR?: number } };
    if (!xau.price || !xag.price || !fx.rates?.INR) return null;

    // Troy oz = 31.1034768g; Indian landed retail includes ~6% duty + 3% GST + local bullion premium (~1.16x)
    const gold24k10g = Math.round((xau.price / 31.1034768) * 10 * fx.rates.INR * 1.16);
    const silver1kg = Math.round((xag.price / 31.1034768) * 1000 * fx.rates.INR * 1.16);
    return { gold24k10g, silver1kg };
  } catch {
    return null;
  }
}

export class MockRatesProvider implements RatesProvider {
  readonly name = "sample_mock";

  async fetchCityRates(anchor?: { gold24k10g: number; silver1kg: number }): Promise<ProviderRateInput[]> {
    const now = new Date().toISOString();
    const out: ProviderRateInput[] = [];
    const baseGold = anchor?.gold24k10g ?? 131070;
    const baseSilver = anchor?.silver1kg ?? 149000;

    for (const [citySlug, base] of Object.entries(BASE_CITY_RATES)) {
      const g24 = baseGold + base.g24Offset;
      out.push(
        { citySlug, type: "gold_24k", value: g24, unit: "10g", source: this.name, fetchedAt: now },
        { citySlug, type: "gold_22k", value: Math.round(g24 * 0.9167), unit: "10g", source: this.name, fetchedAt: now },
        { citySlug, type: "silver", value: baseSilver + base.g24Offset * 2, unit: "1kg", source: this.name, fetchedAt: now },
        { citySlug, type: "petrol", value: base.petrol, unit: "1L", source: this.name, fetchedAt: now },
        { citySlug, type: "diesel", value: base.diesel, unit: "1L", source: this.name, fetchedAt: now },
        { citySlug, type: "cng", value: base.cng, unit: "1kg", source: this.name, fetchedAt: now }
      );
    }

    return out;
  }
}

const AiCityRateSchema = z.record(
  z.string(),
  z.object({
    gold_24k: z.number().positive(),
    gold_22k: z.number().positive(),
    silver: z.number().positive(),
    petrol: z.number().positive(),
    diesel: z.number().positive(),
    cng: z.number().positive(),
  })
);

export class AiRatesProvider implements RatesProvider {
  readonly name = "ai_freemodel";

  async fetchCityRates(): Promise<ProviderRateInput[]> {
    const cities = Object.keys(BASE_CITY_RATES);
    const liveSpot = await fetchLiveBullionInrBase();
    const g24Anchor = liveSpot?.gold24k10g ?? 131070;
    const silAnchor = liveSpot?.silver1kg ?? 149000;

    const prompt = `Using today's live Indian bullion anchor (Gold 24K ~ ₹${g24Anchor} per 10g, Gold 22K ~ ₹${Math.round(g24Anchor * 0.9167)} per 10g, Silver ~ ₹${silAnchor} per 1kg), provide realistic city-wise retail prices in INR for these city slugs: ${cities.join(", ")}.
Keep gold_24k within ±₹500 of ₹${g24Anchor}, gold_22k around 91.67% of gold_24k, silver within ±₹1000 of ₹${silAnchor}, and realistic Indian retail petrol/diesel/cng prices per city.
Return a JSON object keyed by city slug with numeric fields: gold_24k, gold_22k, silver, petrol, diesel, cng.`;

    const raw = await generateAiJson<unknown>(prompt, 1200);
    const parsed = AiCityRateSchema.safeParse(raw);

    if (!parsed.success) {
      return new MockRatesProvider().fetchCityRates(liveSpot ?? undefined);
    }

    const now = new Date().toISOString();
    const out: ProviderRateInput[] = [];

    for (const slug of cities) {
      const entry = parsed.data[slug];
      if (!entry) continue;
      // Sanity check against live spot anchor so AI never drifts wildly
      const g24 =
        Math.abs(entry.gold_24k - g24Anchor) > 15000
          ? g24Anchor + (BASE_CITY_RATES[slug]?.g24Offset ?? 0)
          : entry.gold_24k;
      const g22 =
        Math.abs(entry.gold_22k - g24 * 0.9167) > 10000
          ? Math.round(g24 * 0.9167)
          : entry.gold_22k;
      const sil =
        Math.abs(entry.silver - silAnchor) > 20000 ? silAnchor : entry.silver;

      out.push(
        { citySlug: slug, type: "gold_24k", value: g24, unit: "10g", source: this.name, fetchedAt: now },
        { citySlug: slug, type: "gold_22k", value: g22, unit: "10g", source: this.name, fetchedAt: now },
        { citySlug: slug, type: "silver", value: sil, unit: "1kg", source: this.name, fetchedAt: now },
        { citySlug: slug, type: "petrol", value: entry.petrol, unit: "1L", source: this.name, fetchedAt: now },
        { citySlug: slug, type: "diesel", value: entry.diesel, unit: "1L", source: this.name, fetchedAt: now },
        { citySlug: slug, type: "cng", value: entry.cng, unit: "1kg", source: this.name, fetchedAt: now }
      );
    }

    return out.length > 0
      ? out
      : new MockRatesProvider().fetchCityRates(liveSpot ?? undefined);
  }
}

export function getRatesProvider(): RatesProvider {
  if (
    process.env.RATES_PROVIDER === "ai" ||
    (process.env.FREEMODEL_API_KEY && process.env.RATES_PROVIDER !== "mock")
  ) {
    return new AiRatesProvider();
  }
  return new MockRatesProvider();
}
