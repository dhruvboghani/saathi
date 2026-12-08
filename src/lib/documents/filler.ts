import { unstable_cache } from "next/cache";
import { generateAiText } from "@/lib/ai";

/**
 * Deterministic template filler: replaces {{key}} placeholders with user answers.
 * Never invents facts or alters numbers.
 */
export function fillTemplate(
  bodyTemplate: string,
  answers: Record<string, string>
): string {
  return bodyTemplate.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    const val = answers[key];
    return val && val.trim().length > 0 ? val.trim() : `[${key}]`;
  });
}

export async function polishDraftWithAi(
  draftText: string,
  language: "en" | "gu" | "hi"
): Promise<{ text: string; polished: boolean }> {
  const prompt = `Polish the grammar and formal Indian citizen formatting of this document (${language}) WITHOUT changing any names, dates, amounts, addresses, placeholders like [applicant_name], or legal facts:\n\n${draftText}`;
  const out = await generateAiText(prompt, 900);
  return out ? { text: out, polished: true } : { text: draftText, polished: false };
}

export const getCachedInitialAiDraft = unstable_cache(
  async (
    type: string,
    bodyTemplate: string,
    language: "en" | "gu" | "hi"
  ): Promise<string> => {
    const starter = fillTemplate(bodyTemplate, {});
    const res = await polishDraftWithAi(starter, language);
    return res.text;
  },
  ["ai-initial-doc-v1"],
  { revalidate: 86400 }
);
