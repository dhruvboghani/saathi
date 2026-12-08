import { unstable_cache } from "next/cache";
import { z } from "zod";
import { generateAiJson } from "@/lib/ai";
import type { Locale } from "@/i18n/types";

export interface AiSchemeResult {
  title: string;
  benefits: string;
  documents: string[];
  official_url: string;
}

const AiSchemesResponseSchema = z.object({
  schemes: z.array(
    z.object({
      title: z.string(),
      benefits: z.string(),
      documents: z.array(z.string()),
      official_url: z.string(),
    })
  ),
});

const LANG_LABEL: Record<Locale, string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

export const getCachedAiSchemes = unstable_cache(
  async (
    state: string,
    age: number,
    income: number,
    occupation: string,
    category: string,
    query: string,
    language: Locale
  ): Promise<AiSchemeResult[]> => {
    const prompt = `List up to 5 real Indian government schemes (central or ${state}) that a citizen with these details likely qualifies for.
Details: state=${state}, age=${age}, annual_income_inr=${income}, occupation=${occupation || "any"}, category=${category || "any"}, keyword=${query || "none"}.
Write title, benefits, and documents in ${LANG_LABEL[language]}.
Return JSON: {"schemes":[{"title":"...","benefits":"...","documents":["..."],"official_url":"https://..."}]}`;

    const raw = await generateAiJson<unknown>(prompt, 1000);
    const validated = AiSchemesResponseSchema.safeParse(raw);
    return validated.success ? validated.data.schemes : [];
  },
  ["ai-schemes-v1"],
  { revalidate: 3600 }
);
