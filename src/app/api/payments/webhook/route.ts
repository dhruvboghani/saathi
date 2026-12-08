import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createServiceRoleClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = request.headers.get("x-razorpay-signature");
  const rawBody = await request.text();

  if (!webhookSecret || !signature) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (
    expected.length !== signature.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          notes?: { user_id?: string; plan?: string };
        };
      };
    };
  };

  if (event.event === "payment.captured") {
    const entity = event.payload?.payment?.entity;
    const userId = entity?.notes?.user_id;
    const plan = entity?.notes?.plan === "per_doc" ? "per_doc" : "monthly";
    if (userId) {
      const sb = createServiceRoleClient();
      const renewsAt = new Date(
        Date.now() + 30 * 24 * 60 * 60 * 1000
      ).toISOString();
      await sb.from("subscriptions").upsert({
        user_id: userId,
        plan,
        razorpay_ids: {
          payment_id: entity?.id,
          order_id: entity?.order_id,
        },
        status: "active",
        renews_at: renewsAt,
      });
    }
  }

  return NextResponse.json({ ok: true });
}
