/**
 * Server-only AI helper using OpenAI-compatible chat completions (freemodel.in).
 * Never import this module in client components.
 */
export async function generateAiText(
  prompt: string,
  maxTokens = 600
): Promise<string | null> {
  const apiKey = process.env.FREEMODEL_API_KEY;
  if (!apiKey) return null;

  const model = process.env.FREEMODEL_MODEL ?? "gpt-6.2-astra";

  try {
    const res = await fetch("https://freemodel.in/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() ?? null;
  } catch {
    return null;
  }
}

export async function generateAiJson<T>(
  prompt: string,
  maxTokens = 1200
): Promise<T | null> {
  const raw = await generateAiText(
    `${prompt}\n\nRespond with valid JSON only, no markdown fences or extra text.`,
    maxTokens
  );
  if (!raw) return null;

  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}
