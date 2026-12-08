"use client";

import { useEffect, useState } from "react";
import type { DocumentQuestion } from "@/lib/supabase/types";
import type { Locale } from "@/i18n/types";

interface DocumentDrafterClientProps {
  type: string;
  locale: Locale;
  questions: DocumentQuestion[];
  bodyTemplate: string;
  initialAiDraft: string;
  isPremium: boolean;
}

export function DocumentDrafterClient({
  type,
  locale,
  questions,
  bodyTemplate,
  initialAiDraft,
  isPremium,
}: DocumentDrafterClientProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [aiDraft, setAiDraft] = useState<string | null>(null);
  const [busy, setBusy] = useState<"pdf" | "docx" | "ai" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasAnyAnswer = Object.values(answers).some((v) => v.trim().length > 0);

  function buildFilledText(currentAnswers: Record<string, string>) {
    return bodyTemplate.replace(/\{\{(\w+)\}\}/g, (_m, key: string) => {
      const val = currentAnswers[key]?.trim();
      return val && val.length > 0 ? val : `[${key}]`;
    });
  }

  const activePreviewText =
    aiDraft ?? (hasAnyAnswer ? buildFilledText(answers) : initialAiDraft);

  useEffect(() => {
    if (!hasAnyAnswer) return;
    const filled = buildFilledText(answers);

    const timer = setTimeout(async () => {
      setBusy((prev) => prev ?? "ai");
      try {
        const res = await fetch("/api/documents/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ draft: filled, language: locale }),
        });
        const data = (await res.json()) as { text?: string };
        if (res.ok && data.text) {
          setAiDraft(data.text);
        }
      } catch {
        // Keep filled text on network hiccup
      } finally {
        setBusy((prev) => (prev === "ai" ? null : prev));
      }
    }, 900);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, locale, hasAnyAnswer]);

  async function polishWithAi() {
    setBusy("ai");
    setError(null);
    try {
      const res = await fetch("/api/documents/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draft: buildFilledText(answers),
          language: locale,
        }),
      });
      const data = (await res.json()) as { text?: string; error?: string };
      if (!res.ok || !data.text) {
        setError(data.error ?? "AI polish failed.");
        return;
      }
      setAiDraft(data.text);
    } catch {
      setError("AI polish failed.");
    } finally {
      setBusy(null);
    }
  }

  function renderPreviewParts() {
    const parts = bodyTemplate.split(/(\{\{\w+\}\})/g);
    return parts.map((part, idx) => {
      const m = part.match(/^\{\{(\w+)\}\}$/);
      if (!m) {
        return <span key={idx}>{part}</span>;
      }
      const key = m[1]!;
      const val = answers[key]?.trim();
      return <mark key={idx}>{val || `[${key}]`}</mark>;
    });
  }

  async function download(format: "pdf" | "docx") {
    setBusy(format);
    setError(null);
    try {
      const res = await fetch("/api/documents/download", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          format,
          language: locale,
          customText: activePreviewText,
          answers,
        }),
      });
      if (res.status === 401) {
        setError("AUTH_REQUIRED");
        return;
      }
      if (!res.ok) {
        throw new Error("Could not generate document");
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sathi-${type}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="panel-bone">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl">Answer the questions</h2>
            <span
              className="text-xs font-semibold px-2.5 py-1 rounded"
              style={{
                background: isPremium ? "var(--g)" : "var(--b2)",
                color: isPremium ? "var(--o)" : "var(--g)",
              }}
            >
              {isPremium ? "Premium (Free with login)" : "Free"}
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              download("pdf");
            }}
          >
            {questions.map((q) => (
              <div className="fld" key={q.key}>
                <label htmlFor={`doc-${q.key}`}>{q.label}</label>
                {q.type === "textarea" ? (
                  <textarea
                    id={`doc-${q.key}`}
                    rows={3}
                    required={q.required}
                    value={answers[q.key] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.key]: e.target.value,
                      }))
                    }
                  />
                ) : (
                  <input
                    id={`doc-${q.key}`}
                    type={q.type}
                    required={q.required}
                    value={answers[q.key] ?? ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.key]: e.target.value,
                      }))
                    }
                  />
                )}
              </div>
            ))}

            {error === "AUTH_REQUIRED" ? (
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--od)" }}>
                Login or sign up (free) is required for premium documents.{" "}
                <a
                  href={`/${locale}/account?next=/${locale}/documents/${type}`}
                  className="underline underline-offset-4"
                  style={{ color: "var(--g)" }}
                >
                  Log in / Sign up →
                </a>
              </p>
            ) : error ? (
              <p className="text-sm font-semibold mb-3" style={{ color: "var(--od)" }}>
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-3 mt-4">
              <button
                type="submit"
                disabled={busy !== null}
                className="btn"
              >
                {busy === "pdf" ? "Generating PDF..." : "Download PDF"}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => download("docx")}
                className="btn ghost"
                style={{ color: "var(--g)", boxShadow: "inset 0 0 0 1.5px var(--g)" }}
              >
                {busy === "docx" ? "Generating DOCX..." : "Download Word (.docx)"}
              </button>
              <button
                type="button"
                disabled={busy !== null}
                onClick={polishWithAi}
                className="btn ghost"
                style={{ color: "var(--od)", boxShadow: "inset 0 0 0 1.5px var(--od)" }}
              >
                {busy === "ai" ? "Polishing..." : "Polish with AI"}
              </button>
            </div>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="pp">
            <h4>{type.replace(/-/g, " ").toUpperCase()} · AI POLISHED</h4>
            <div style={{ whiteSpace: "pre-wrap" }}>
              {activePreviewText || renderPreviewParts()}
            </div>
            <span className="stp big static">READY</span>
          </div>
          <p className="mt-3 text-xs" style={{ color: "#55575A" }}>
            Template for general use, not legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}
