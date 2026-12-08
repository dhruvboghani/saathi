import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createPublicClient } from "@/lib/supabase/server";

export const SESSION_COOKIE_NAME = "sathi_session";

export interface AppUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string;
}

function getSecret(): string {
  return (
    process.env.AUTH_SECRET ??
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    "sathi-dev-secret"
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(userId: string): string {
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
  const payload = `${userId}.${exp}`;
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expStr, sig] = parts;
  if (!userId || !expStr || !sig) return null;
  if (Date.now() > Number(expStr)) return null;
  const payload = `${userId}.${expStr}`;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  if (expected.length !== sig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return null;
  }
  return userId;
}

export async function getSessionUser(): Promise<AppUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const userId = verifySessionToken(token);
    if (!userId) return null;

    const sb = createPublicClient();
    if (!sb) return null;

    const { data } = await sb.rpc("get_app_user_by_id", { p_id: userId });
    const row = Array.isArray(data) ? data[0] : data;
    return (row as AppUser | undefined) ?? null;
  } catch {
    return null;
  }
}
