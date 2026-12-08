import { NextResponse } from "next/server";
import { z } from "zod";
import { getDocumentTemplateByType } from "@/lib/documents/queries";
import { fillTemplate, polishDraftWithAi } from "@/lib/documents/filler";
import { generateDocxBuffer, generatePdfBuffer } from "@/lib/documents/generators";
import { getSessionUser } from "@/lib/auth";

const DownloadSchema = z.object({
  type: z.string().min(2).max(50),
  format: z.enum(["pdf", "docx"]),
  language: z.enum(["en", "gu", "hi"]).default("en"),
  polish: z.boolean().optional(),
  customText: z.string().max(12000).optional(),
  answers: z.record(z.string(), z.string().max(2000)),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = DownloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid document request" }, { status: 400 });
  }

  const template = await getDocumentTemplateByType(parsed.data.type);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  // All features are free right now; premium templates require login/signup first
  if (template.is_premium) {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        {
          error: "Please log in or sign up (free) to download this premium document.",
          requiresAuth: true,
        },
        { status: 401 }
      );
    }
  }

  let text = parsed.data.customText?.trim()
    ? parsed.data.customText.trim()
    : fillTemplate(template.body_template, parsed.data.answers);
  if (parsed.data.polish && !parsed.data.customText) {
    const res = await polishDraftWithAi(text, parsed.data.language);
    text = res.text;
  }

  const title = parsed.data.type.replace(/-/g, " ").toUpperCase();

  if (parsed.data.format === "docx") {
    const buf = generateDocxBuffer(title, text);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="sathi-${parsed.data.type}.docx"`,
      },
    });
  }

  const pdfBuf = generatePdfBuffer(title, text);
  return new NextResponse(new Uint8Array(pdfBuf), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="sathi-${parsed.data.type}.pdf"`,
    },
  });
}
