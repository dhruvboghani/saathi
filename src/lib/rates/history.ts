import { unstable_cache } from "next/cache";

export interface RealGoldPoint {
  date: string; // YYYY-MM-DD
  label: string; // e.g. "8 Dec"
  close: number; // INR per 10g 24K
}

interface YahooChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{
          close?: Array<number | null>;
        }>;
      };
    }>;
  };
}

export const getRealGoldHistory = unstable_cache(
  async (): Promise<RealGoldPoint[]> => {
    try {
      const headers = { "User-Agent": "Mozilla/5.0" };
      const [gcRes, fxRes] = await Promise.all([
        fetch(
          "https://query1.finance.yahoo.com/v8/finance/chart/GC=F?range=1y&interval=1d",
          { headers }
        ),
        fetch(
          "https://query1.finance.yahoo.com/v8/finance/chart/INR=X?range=1y&interval=1d",
          { headers }
        ),
      ]);

      if (!gcRes.ok || !fxRes.ok) return [];

      const gcJson = (await gcRes.json()) as YahooChartResponse;
      const fxJson = (await fxRes.json()) as YahooChartResponse;

      const gcResult = gcJson.chart?.result?.[0];
      const fxResult = fxJson.chart?.result?.[0];
      if (!gcResult?.timestamp || !fxResult?.timestamp) return [];

      const fxByDate = new Map<string, number>();
      const fxCloses = fxResult.indicators?.quote?.[0]?.close ?? [];
      for (let i = 0; i < fxResult.timestamp.length; i++) {
        const ts = fxResult.timestamp[i];
        const val = fxCloses[i];
        if (ts && typeof val === "number" && val > 0) {
          const d = new Date(ts * 1000).toISOString().slice(0, 10);
          fxByDate.set(d, val);
        }
      }

      const out: RealGoldPoint[] = [];
      const gcCloses = gcResult.indicators?.quote?.[0]?.close ?? [];
      let lastFx = 92.5;

      for (let i = 0; i < gcResult.timestamp.length; i++) {
        const ts = gcResult.timestamp[i];
        const gcUsd = gcCloses[i];
        if (!ts || typeof gcUsd !== "number" || gcUsd <= 0) continue;

        const dtObj = new Date(ts * 1000);
        const dateStr = dtObj.toISOString().slice(0, 10);
        const fx = fxByDate.get(dateStr) ?? lastFx;
        lastFx = fx;

        // Indian landed retail 24K per 10g (~1.16x for import duty + GST + bullion premium)
        const closeInr = Math.round((gcUsd / 31.1034768) * 10 * fx * 1.16);
        const label = dtObj.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        });
        out.push({ date: dateStr, label, close: closeInr });
      }

      return out;
    } catch {
      return [];
    }
  },
  ["real-gold-history-1y-v1"],
  { revalidate: 3600 }
);
