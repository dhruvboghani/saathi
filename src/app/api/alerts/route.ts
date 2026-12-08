import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const AlertSchema = z.object({
  city_id: z.string().uuid(),
  type: z.enum(["gold_24k", "gold_22k", "silver", "petrol", "diesel", "cng"]),
  threshold: z.coerce.number().positive(),
  channel: z.enum(["email", "whatsapp"]).default("email"),
});

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  let raw: Record<string, unknown> = {};

  if (contentType.includes("application/json")) {
    raw = await request.json();
  } else {
    const form = await request.formData();
    raw = Object.fromEntries(form.entries());
  }

  const parsed = AlertSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid alert input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (
    parsed.data.channel === "whatsapp" &&
    process.env.ENABLE_WHATSAPP_ALERTS !== "true"
  ) {
    return NextResponse.json(
      { error: "WhatsApp alerts are not enabled yet; please use email." },
      { status: 400 }
    );
  }

  try {
    const sb = await createServerSupabaseClient();
    const {
      data: { user },
    } = await sb.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Sign in to save price alerts." },
        { status: 401 }
      );
    }

    const { error } = await sb.from("alerts").insert({
      user_id: user.id,
      city_id: parsed.data.city_id,
      type: parsed.data.type,
      threshold: parsed.data.threshold,
      channel: parsed.data.channel,
      active: true,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to create alert" }, { status: 500 });
  }
}
