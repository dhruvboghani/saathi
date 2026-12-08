import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/en/account";

  if (code) {
    try {
      const sb = await createServerSupabaseClient();
      await sb.auth.exchangeCodeForSession(code);
    } catch {
      // Redirect to account with error flag
      return NextResponse.redirect(`${origin}/en/account?auth=error`);
    }
  }

  return NextResponse.redirect(`${origin}${next}`);
}
