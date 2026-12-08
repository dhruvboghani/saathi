import { NextResponse } from "next/server";
import { z } from "zod";
import { generateAiText } from "@/lib/ai";

const DocAiSchema = z.object({
  draft: z.string().min(5).max(5000),
  language: z.enum(["en", "gu", "hi"]).default("en"),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = DocAiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draft input" }, { status: 400 });
  }

  const prompt = `Improve the clarity and formal Indian citizen formatting of this document in ${parsed.data.language} WITHOUT changing any names, dates, amounts, addresses, or legal facts:\n\n${parsed.data.draft}`;

  const text = await generateAiText(prompt, 900);
  if (!text) {
    return NextResponse.json(
      { error: "AI polish unavailable (check FREEMODEL_API_KEY in .env)." },
      { status: 503 }
    );
  }

  return NextResponse.json({ text });
}
