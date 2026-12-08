import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getRatesProvider } from "@/lib/rates/provider";
import { createServiceRoleClient } from "@/lib/supabase/server";

async function handleCron(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  const cronHeader = request.headers.get("x-cron-secret");
  const token = authHeader?.replace(/^Bearer\s+/i, "") || cronHeader;

  if (!secret || token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const sb = createServiceRoleClient();
    const provider = getRatesProvider();
    const items = await provider.fetchCityRates();

    const { data: cities } = await sb.from("cities").select("id, slug");
    const slugToId = new Map<string, string>();
    for (const c of cities ?? []) {
      slugToId.set(c.slug, c.id);
    }

    const rateInserts = [];
    const today = new Date().toISOString().slice(0, 10);
    const dailyUpserts = [];

    for (const item of items) {
      const cityId = slugToId.get(item.citySlug);
      if (!cityId) continue;
      rateInserts.push({
        city_id: cityId,
        type: item.type,
        value: item.value,
        unit: item.unit,
        source: item.source,
        fetched_at: item.fetchedAt,
      });
      dailyUpserts.push({
        city_id: cityId,
        type: item.type,
        date: today,
        open: item.value,
        high: item.value,
        low: item.value,
        close: item.value,
      });
    }

    if (rateInserts.length > 0) {
      await sb.from("rates").insert(rateInserts);
      await sb
        .from("rate_daily")
        .upsert(dailyUpserts, { onConflict: "city_id,type,date" });
    }

    for (const loc of ["en", "gu", "hi"]) {
      revalidatePath(`/${loc}`);
      revalidatePath(`/${loc}/rates`);
    }

    return NextResponse.json({
      ok: true,
      provider: provider.name,
      updated: rateInserts.length,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron failed" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
