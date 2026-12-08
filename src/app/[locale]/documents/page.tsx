import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n";
import { getDocumentTemplates } from "@/lib/documents/queries";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    title: "Citizen Document Drafter — RTI, Rent Agreement, Affidavit | Sathi",
    description:
      "Draft RTI applications, 11-month rent agreements, consumer complaints and self-declaration affidavits online. Preview live and download PDF or Word (.docx).",
    alternates: {
      canonical: `/${locale}/documents`,
      languages: {
        en: "/en/documents",
        gu: "/gu/documents",
        hi: "/hi/documents",
        "x-default": "/en/documents",
      },
    },
  };
}

const DOC_TITLES: Record<string, { title: string; desc: string }> = {
  rti: {
    title: "RTI Application (Section 6(1))",
    desc: "Request information from any central or state government department.",
  },
  "rent-agreement": {
    title: "Residential Rent Agreement (11 Months)",
    desc: "Standard landlord-tenant agreement ready for stamp paper.",
  },
  "consumer-complaint": {
    title: "Consumer Complaint Notice",
    desc: "Formal 15-day notice for defective goods or refused refunds.",
  },
  affidavit: {
    title: "General Self-Declaration Affidavit",
    desc: "Sworn statement for income, address, or name declarations.",
  },
};

export default async function DocumentsHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const templates = await getDocumentTemplates();

  return (
    <main id="main-content">
      <div className="in py-10">
        <p className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          / Documents
        </p>
        <h1 className="mt-3 text-4xl sm:text-6xl">
          Citizen Document Drafter
        </h1>
        <p className="mt-4 text-lg max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> Pick a template below, fill in the
          simple questions, preview on a formatted paper sheet, and download
          PDF or Word (.docx).
        </p>
      </div>

      <section className="sec lite" style={{ paddingBlock: "48px" }}>
        <div className="in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {templates.map((t) => {
              const meta = DOC_TITLES[t.type] ?? {
                title: t.type,
                desc: "Citizen document template.",
              };
              return (
                <Link
                  key={t.id}
                  href={`/${locale}/documents/${t.type}`}
                  className="p-6 rounded-xl border bg-white block no-underline hover:border-black"
                  style={{ borderColor: "var(--ll)" }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-xl">{meta.title}</h2>
                    <span
                      className="text-xs font-semibold px-2.5 py-1 rounded"
                      style={{
                        background: t.is_premium ? "var(--g)" : "var(--b2)",
                        color: t.is_premium ? "var(--o)" : "var(--g)",
                      }}
                    >
                      {t.is_premium ? "Premium" : "Free"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm" style={{ color: "#55575A" }}>
                    {meta.desc}
                  </p>
                </Link>
              );
            })}
          </div>

          <p className="mt-6 text-xs" style={{ color: "#55575A" }}>
            Template for general use, not legal advice. Top templates reviewed
            for structure and plain wording.
          </p>
        </div>
      </section>
    </main>
  );
}
