import { NextResponse } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/server";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

const SignupSchema = z.object({
  email: z.string().email(),
  first_name: z.string().min(1).max(80),
  last_name: z.string().min(1).max(80),
  phone: z.string().min(8).max(20),
  password: z.string().min(6).max(128),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = SignupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill all fields (password at least 6 characters)." },
      { status: 400 }
    );
  }

  const sb = createPublicClient();
  if (!sb) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const passwordHash = hashPassword(parsed.data.password);
  const { data, error } = await sb.rpc("signup_app_user", {
    p_email: parsed.data.email,
    p_first_name: parsed.data.first_name,
    p_last_name: parsed.data.last_name,
    p_phone: parsed.data.phone,
    p_password_hash: passwordHash,
  });

  if (error) {
    const isDuplicate = error.message.toLowerCase().includes("unique");
    return NextResponse.json(
      {
        error: isDuplicate
          ? "An account with this email already exists. Please log in."
          : error.message,
      },
      { status: isDuplicate ? 409 : 400 }
    );
  }

  const user = Array.isArray(data) ? data[0] : data;
  if (!user?.id) {
    return NextResponse.json({ error: "Signup failed" }, { status: 500 });
  }

  const token = createSessionToken(user.id);
  const res = NextResponse.json({ ok: true, user });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 24 * 60 * 60,
  });
  return res;
}
