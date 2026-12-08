import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const OrderSchema = z.object({
  plan: z.enum(["monthly", "per_doc"]),
});

export async function POST(request: Request) {
  const keyId = process.env.RAZORPAY_KEY_ID ?? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return NextResponse.json(
      { error: "Razorpay keys are not configured in environment variables." },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = OrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
  }

  const sb = await createServerSupabaseClient();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  const amountPaise = parsed.data.plan === "monthly" ? 9900 : 2900;
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `sathi_${user.id.slice(0, 8)}_${Date.now()}`,
      notes: { user_id: user.id, plan: parsed.data.plan },
    }),
  });

  if (!rzpRes.ok) {
    return NextResponse.json(
      { error: "Failed to create Razorpay order" },
      { status: 502 }
    );
  }

  const order = (await rzpRes.json()) as { id: string; amount: number };
  return NextResponse.json({
    orderId: order.id,
    amount: order.amount,
    keyId,
  });
}
