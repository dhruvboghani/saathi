import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, LOCALES } from "@/i18n";
import {
  getDocumentTemplateByType,
  getDocumentTemplates,
} from "@/lib/documents/queries";
import { getCachedInitialAiDraft } from "@/lib/documents/filler";
import { DocumentDrafterClient } from "@/components/DocumentDrafterClient";

export const revalidate = 86400;

export async function generateStaticParams() {
  const templates = await getDocumentTemplates();
  const params: Array<{ locale: string; type: string }> = [];
  for (const locale of LOCALES) {
    for (const t of templates) {
      params.push({ locale, type: t.type });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; type: string }>;
}): Promise<Metadata> {
  const { locale, type } = await params;
  if (!isLocale(locale)) return {};
  const label = type.replace(/-/g, " ").toUpperCase();
  return {
    title: `${label} Online Drafter — Live Preview, PDF & DOCX | Sathi`,
    description: `Draft your ${label.toLowerCase()} in minutes with plain questions, live paper preview, and instant PDF or Word (.docx) download.`,
    alternates: {
      canonical: `/${locale}/documents/${type}`,
      languages: {
        en: `/en/documents/${type}`,
        gu: `/gu/documents/${type}`,
        hi: `/hi/documents/${type}`,
        "x-default": `/en/documents/${type}`,
      },
    },
  };
}

export default async function DocumentTypePage({
  params,
}: {
  params: Promise<{ locale: string; type: string }>;
}) {
  const { locale, type } = await params;
  if (!isLocale(locale)) notFound();

  const template = await getDocumentTemplateByType(type);
  if (!template) notFound();

  const initialAiDraft = await getCachedInitialAiDraft(
    template.type,
    template.body_template,
    locale
  );

  const label = type.replace(/-/g, " ").toUpperCase();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/${locale}` },
          { "@type": "ListItem", position: 2, name: "Documents", item: `${siteUrl}/${locale}/documents` },
          { "@type": "ListItem", position: 3, name: label, item: `${siteUrl}/${locale}/documents/${type}` },
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: `Sathi ${label} Drafter`,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
      },
    ],
  };

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="in py-10">
        <nav aria-label="Breadcrumb" className="text-sm" style={{ color: "var(--bd)" }}>
          <Link href={`/${locale}`} className="underline underline-offset-4">
            Home
          </Link>{" "}
          /{" "}
          <Link href={`/${locale}/documents`} className="underline underline-offset-4">
            Documents
          </Link>{" "}
          / {label}
        </nav>

        <h1 className="mt-3 text-4xl sm:text-5xl">Draft {label}</h1>
        <p className="mt-3 text-base max-w-2xl" style={{ color: "var(--bd)" }}>
          <strong>Quick answer:</strong> Fill in the fields on the left to
          update the paper sheet on the right, then download PDF or Word
          (.docx).
        </p>
      </div>

      <section className="in -mt-2 mb-12">
        <DocumentDrafterClient
          type={template.type}
          locale={locale}
          questions={template.questions}
          bodyTemplate={template.body_template}
          initialAiDraft={initialAiDraft}
          isPremium={template.is_premium}
        />
      </section>

      <section className="sec lite" style={{ paddingBlock: "40px" }}>
        <div className="in flex flex-wrap justify-between gap-4 text-sm" style={{ color: "#55575A" }}>
          <p>
            <strong>Note:</strong> Template for general use, not legal advice.
            Reviewed for structure and plain citizen wording.
          </p>
          <Link
            href={`/${locale}/schemes`}
            className="font-semibold underline underline-offset-4"
            style={{ color: "var(--g)" }}
          >
            Find schemes that need this document →
          </Link>
        </div>
      </section>
    </main>
  );
}
