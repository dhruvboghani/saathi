import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n";
import { getAllCities, URL_RATE_TYPES } from "@/lib/rates/queries";
import { getActiveSchemesWithRules } from "@/lib/schemes/queries";
import { getDocumentTemplates } from "@/lib/documents/queries";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://sathi.dhruvboghani.com";
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  function addLocalized(pathSuffix: string, priority: number) {
    const languages: Record<string, string> = {};
    for (const loc of LOCALES) {
      languages[loc] = `${base}/${loc}${pathSuffix}`;
    }
    languages["x-default"] = `${base}/en${pathSuffix}`;

    for (const loc of LOCALES) {
      entries.push({
        url: `${base}/${loc}${pathSuffix}`,
        lastModified: now,
        priority,
        alternates: { languages },
      });
    }
  }

  addLocalized("", 1.0);
  addLocalized("/rates", 0.9);
  addLocalized("/schemes", 0.9);
  addLocalized("/documents", 0.9);

  for (const slug of [
    "/about",
    "/editorial-policy",
    "/corrections",
    "/privacy",
    "/disclaimer",
    "/contact",
  ]) {
    addLocalized(slug, 0.4);
  }

  const [cities, schemes, templates] = await Promise.all([
    getAllCities(),
    getActiveSchemesWithRules(),
    getDocumentTemplates(),
  ]);

  for (const city of cities) {
    for (const t of URL_RATE_TYPES) {
      addLocalized(`/rates/${t}/${city.slug}`, 0.8);
    }
  }

  for (const s of schemes) {
    addLocalized(`/schemes/${s.state}/${s.slug}`, 0.8);
  }

  for (const d of templates) {
    addLocalized(`/documents/${d.type}`, 0.8);
  }

  return entries;
}
