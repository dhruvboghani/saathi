"use client";

import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client — import ONLY on /account and sign-in routes.
 */
export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    "";
  return createBrowserClient(url, key);
}
