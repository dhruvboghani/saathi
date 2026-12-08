import { createPublicClient } from "@/lib/supabase/server";
import type { DocumentTemplateRow } from "@/lib/supabase/types";

export async function getDocumentTemplates(): Promise<DocumentTemplateRow[]> {
  const sb = createPublicClient();
  if (!sb) return [];

  const { data } = await sb
    .from("document_templates")
    .select("id, type, questions, body_template, language, is_premium")
    .eq("language", "en")
    .order("type");

  return (data ?? []) as DocumentTemplateRow[];
}

export async function getDocumentTemplateByType(
  type: string
): Promise<DocumentTemplateRow | null> {
  const sb = createPublicClient();
  if (!sb) return null;

  const { data } = await sb
    .from("document_templates")
    .select("id, type, questions, body_template, language, is_premium")
    .eq("type", type)
    .eq("language", "en")
    .maybeSingle();

  return (data as DocumentTemplateRow | null) ?? null;
}
