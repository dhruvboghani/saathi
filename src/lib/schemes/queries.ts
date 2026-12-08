import { createPublicClient } from "@/lib/supabase/server";
import type { SchemeRuleRow } from "@/lib/supabase/types";
import type { SchemeWithRule } from "./eligibility";

export async function getActiveSchemesWithRules(): Promise<SchemeWithRule[]> {
  const sb = createPublicClient();
  if (!sb) return [];

  const [{ data: schemes }, { data: rules }] = await Promise.all([
    sb
      .from("schemes")
      .select(
        "id, slug, state, title_en, title_gu, title_hi, summary, benefits, documents, apply_url, source_url, last_verified_at, status"
      )
      .eq("status", "active")
      .order("title_en"),
    sb.from("scheme_rules").select("*"),
  ]);

  const ruleMap = new Map<string, SchemeRuleRow>();
  for (const r of (rules ?? []) as SchemeRuleRow[]) {
    ruleMap.set(r.scheme_id, r);
  }

  return ((schemes ?? []) as SchemeWithRule[]).map((s) => ({
    ...s,
    rule: ruleMap.get(s.id) ?? null,
  }));
}

export async function getSchemeByStateAndSlug(
  state: string,
  slug: string
): Promise<SchemeWithRule | null> {
  const sb = createPublicClient();
  if (!sb) return null;

  const { data: scheme } = await sb
    .from("schemes")
    .select(
      "id, slug, state, title_en, title_gu, title_hi, summary, benefits, documents, apply_url, source_url, last_verified_at, status"
    )
    .eq("state", state)
    .eq("slug", slug)
    .maybeSingle();

  if (!scheme) return null;

  const { data: rule } = await sb
    .from("scheme_rules")
    .select("*")
    .eq("scheme_id", scheme.id)
    .maybeSingle();

  return {
    ...(scheme as SchemeWithRule),
    rule: (rule as SchemeRuleRow | null) ?? null,
  };
}
