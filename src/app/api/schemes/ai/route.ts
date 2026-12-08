import { NextResponse } from "next/server";
import { z } from "zod";
import { generateAiJson } from "@/lib/ai";

const SchemeAiQuerySchema = z.object({
  state: z.string().max(60).default("gujarat"),
  age: z.coerce.number().min(0).max(120).optional(),
  income: z.coerce.number().min(0).optional(),
  occupation: z.string().max(60).optional(),
  category: z.string().max(40).optional(),
  query: z.string().max(200).optional(),
  language: z.enum(["en", "gu", "hi"]).default("en"),
});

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

const LANG_LABEL: Record<"en" | "gu" | "hi", string> = {
  en: "English",
  gu: "Gujarati",
  hi: "Hindi",
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = SchemeAiQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  }

  const { state, age, income, occupation, category, query, language } =
    parsed.data;

  const prompt = `List up to 4 real Indian government schemes (central or ${state}) that a citizen with these details likely qualifies for.
Details: state=${state}, age=${age ?? "any"}, annual_income_inr=${income ?? "any"}, occupation=${occupation || "any"}, category=${category || "any"}, keyword=${query || "none"}.
Write title, benefits, and documents in ${LANG_LABEL[language]}.
Return JSON: {"schemes":[{"title":"...","benefits":"...","documents":["..."],"official_url":"https://..."}]}`;

  const raw = await generateAiJson<unknown>(prompt, 900);
  const validated = AiSchemesResponseSchema.safeParse(raw);

  if (!validated.success) {
    return NextResponse.json(
      {
        schemes: [],
        note: "AI suggestions unavailable right now (check FREEMODEL_API_KEY in .env).",
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    schemes: validated.data.schemes,
    source: "ai_freemodel",
  });
}
