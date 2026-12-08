import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";

const QuerySchema = z.object({
  city: z.string().min(1).max(60).regex(/^[a-z0-9-]+$/),
  type: z.enum(["gold_24k", "gold_22k", "silver", "petrol", "diesel", "cng"]),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    city: searchParams.get("city") ?? "ahmedabad",
    type: searchParams.get("type") ?? "gold_24k",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query parameters" }, { status: 400 });
  }

  const sb = createPublicClient();
  if (!sb) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const { data: city } = await sb
    .from("cities")
    .select("id, name, slug")
    .eq("slug", parsed.data.city)
    .maybeSingle();

  if (!city) {
    return NextResponse.json({ error: "City not found" }, { status: 404 });
  }

  const { data: rows } = await sb
    .from("rate_daily")
    .select("date, open, high, low, close")
    .eq("city_id", city.id)
    .eq("type", parsed.data.type)
    .order("date", { ascending: true })
    .limit(30);

  const lines = ["date,city,type,open,high,low,close"];
  for (const r of rows ?? []) {
    lines.push(`${r.date},${city.slug},${parsed.data.type},${r.open},${r.high},${r.low},${r.close}`);
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sathi-${city.slug}-${parsed.data.type}-30d.csv"`,
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
