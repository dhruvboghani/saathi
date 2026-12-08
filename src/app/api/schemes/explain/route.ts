import { NextResponse } from "next/server";
import { z } from "zod";
import { generateAiText } from "@/lib/ai";

const ExplainSchema = z.object({
  title: z.string().min(2).max(200),
  summary: z.string().min(5).max(1000),
  benefits: z.string().min(5).max(1000),
  language: z.enum(["en", "gu", "hi"]).default("en"),
});

const LANG_NAME: Record<"en" | "gu" | "hi", string> = {
  en: "plain English",
  gu: "plain Gujarati",
  hi: "plain Hindi",
};

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = ExplainSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { title, summary, benefits, language } = parsed.data;
  const prompt = `Explain this Indian government scheme in 3 short sentences in ${LANG_NAME[language]} without adding any unverified facts:\nScheme: ${title}\nSummary: ${summary}\nBenefits: ${benefits}`;

  const aiText = await generateAiText(prompt, 220);
  if (aiText) {
    return NextResponse.json({ explanation: aiText, source: "freemodel" });
  }

  return NextResponse.json({
    explanation: `${title}: ${summary} Benefit: ${benefits}`,
    source: "deterministic_fallback",
  });
}
