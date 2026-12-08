"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/types";

interface AiSchemeItem {
  title: string;
  benefits: string;
  documents: string[];
  official_url: string;
}

interface AiSchemeLookupProps {
  locale: Locale;
  state: string;
  age: number;
  income: number;
  occupation: string;
  category: string;
  query: string;
}

export function AiSchemeLookup({
  locale,
  state,
  age,
  income,
  occupation,
  category,
  query,
}: AiSchemeLookupProps) {
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<AiSchemeItem[]>([]);
  const [note, setNote] = useState<string | null>(null);

  async function askAi() {
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/schemes/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          state,
          age,
          income,
          occupation,
          category,
          query,
          language: locale,
        }),
      });
      const data = (await res.json()) as {
        schemes?: AiSchemeItem[];
        note?: string;
      };
      setItems(data.schemes ?? []);
      if (data.note) setNote(data.note);
    } catch {
      setNote("Could not fetch AI suggestions right now.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-8 pt-6 border-t" style={{ borderColor: "var(--ll)" }}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl">Want more options? Ask Sathi AI</h2>
          <p className="text-sm" style={{ color: "#55575A" }}>
            Uses AI to suggest additional schemes for your profile. Always verify
            on the official portal.
          </p>
        </div>
        <button
          type="button"
          onClick={askAi}
          disabled={busy}
          className="btn"
        >
          {busy ? "Searching with AI..." : "Find more with AI"}
        </button>
      </div>

      {note && (
        <p className="mt-3 text-sm" style={{ color: "var(--od)" }}>
          {note}
        </p>
      )}

      {items.length > 0 && (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-lg border bg-white"
              style={{ borderColor: "var(--ll)" }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg">{item.title}</h3>
                <span className="stp static">AI SUGGESTION</span>
              </div>
              <p className="mt-1 text-sm" style={{ color: "#55575A" }}>
                {item.benefits}
              </p>
              <p className="mt-2 text-xs" style={{ color: "#55575A" }}>
                <strong>Documents:</strong> {item.documents.join(", ")}
              </p>
              {item.official_url && (
                <a
                  href={item.official_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-2 text-sm font-semibold underline underline-offset-4"
                  style={{ color: "var(--od)" }}
                >
                  Official portal ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
